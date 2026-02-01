// src/orchestrator.ts
import { query } from '@anthropic-ai/claude-agent-sdk';
import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { orchestratorPrompt } from './prompts/index.js';
import {
  codeQualityAnalyzer,
  testCoverageAnalyzer,
  refactoringSuggester
} from './agents/index.js';
import {
  CodeQualityResultSchema,
  TestCoverageResultSchema,
  RefactoringSuggestionSchema
} from './types/analysis-results.js';
import { mcpServersConfig } from './config/mcp.config.js';

/**
 * Complete Review Report Schema matching rubric requirements
 * This is the nested structure the orchestrator MUST produce
 */
export const ReviewReportSchema = z.object({
  pullRequest: z.object({
    owner: z.string(),
    repo: z.string(),
    number: z.number()
  }),
  fileReviews: z.array(
    z.object({
      file: z.string(),
      codeQuality: CodeQualityResultSchema,
      testCoverage: TestCoverageResultSchema,
      refactorings: RefactoringSuggestionSchema
    })
  ),
  summary: z.object({
    totalFiles: z.number(),
    overallScore: z.number().min(0).max(100),
    criticalIssues: z.number(),
    highPriorityTests: z.number(),
    refactoringOpportunities: z.number()
  }),
  recommendations: z.array(
    z.object({
      priority: z.enum(['critical', 'high', 'medium', 'low']),
      category: z.string(),
      description: z.string(),
      files: z.array(z.string())
    })
  ),
  metadata: z.object({
    analyzedAt: z.string(),
    duration: z.number(),
    agentVersions: z.record(z.string())
  })
});

export type ReviewReport = z.infer<typeof ReviewReportSchema>;

// ✅ CRITICAL FIX: Convert Zod schema to JSON Schema for SDK
const ReviewReportJSONSchema = zodToJsonSchema(ReviewReportSchema, {
  $refStrategy: 'root'
});

export interface OrchestratorOptions {
  model?: string;
  maxTurns?: number;
}

export class CodeReviewOrchestrator {
  private options: OrchestratorOptions;

  constructor(options: OrchestratorOptions = {}) {
    this.options = {
      model: options.model || process.env.ANTHROPIC_MODEL,
      maxTurns: options.maxTurns || 50
    };

    if (!this.options.model) {
      throw new Error(
        'ANTHROPIC_MODEL environment variable is required. Check your .env file.'
      );
    }
  }

  async reviewPullRequest(
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<ReviewReport> {
    console.log(`Starting review for PR #${prNumber} in ${owner}/${repo}...`);
    const startTime = Date.now();

    // ✅ SIMPLIFIED PROMPT: Let structured output handle validation
    const fullPrompt = `${orchestratorPrompt}

Review pull request #${prNumber} in repository ${owner}/${repo}.

IMPORTANT:
- Use owner="${owner}", repo="${repo}", number=${prNumber} in the pullRequest object
- You are configured with structured output - construct the complete ReviewReport object
- All three subagents are also configured with structured output and will return properly formatted objects
- Simply collect their results and build your final ReviewReport object
`;

    const result = query({
      prompt: fullPrompt,
      options: {
        model: this.options.model,
        agents: {
          'code-quality-analyzer': codeQualityAnalyzer,
          'test-coverage-analyzer': testCoverageAnalyzer,
          'refactoring-suggester': refactoringSuggester
        },
        allowedTools: ['task', 'filesystem', 'grep', 'mcp', 'skill'],
        mcpServers: mcpServersConfig,
        // ✅ CRITICAL FIX: Use JSON Schema, not Zod schema
        outputFormat: {
          type: 'json_schema',
          schema: ReviewReportJSONSchema as Record<string, unknown>
        },
        permissionMode: 'bypassPermissions',
        maxTurns: this.options.maxTurns
      }
    });

    // Extract structured output from the stream
    for await (const message of result) {
      // Log assistant messages for visibility
      if (message.type === 'assistant') {
        message.message.content.forEach(block => {
          if ('text' in block && block.text) {
            console.log(block.text);
          }
        });
      }

      // Check for result with structured output
      if (message.type === 'result') {
        if (message.subtype === 'success' && message.structured_output) {
          console.log('\n✓ Structured output received');
          console.log('✓ Validating against schema...');

          const duration = Date.now() - startTime;

          // Validate with Zod
          const parseResult = ReviewReportSchema.safeParse(
            message.structured_output
          );

          if (!parseResult.success) {
            console.error('✗ Schema validation failed!');
            console.error(
              'Received output keys:',
              Object.keys(message.structured_output as object)
            );
            console.error(
              'Validation errors:',
              JSON.stringify(parseResult.error.errors, null, 2)
            );
            throw new Error(
              `Invalid review report structure: ${parseResult.error.message}`
            );
          }

          console.log('✓ Validation successful!');
          console.log(
            `\n✅ Review complete! Analyzed ${parseResult.data.fileReviews.length} files in ${duration}ms.\n`
          );

          return parseResult.data;
        } else if (message.subtype !== 'success') {
          console.error(
            `\n✗ Agent execution failed with subtype: ${message.subtype}`
          );
          throw new Error(`Agent execution failed: ${message.subtype}`);
        }
      }
    }

    // If we get here, no structured output was received
    throw new Error(
      'No structured output received from orchestrator. ' +
        'The agent may not have completed successfully.'
    );
  }

  static formatSummary(report: ReviewReport): string {
    const { pullRequest, fileReviews, summary, recommendations } = report;

    return `# Code Review: PR #${pullRequest.number}

**Repository:** ${pullRequest.owner}/${pullRequest.repo}
**Files Analyzed:** ${summary.totalFiles}
**Overall Score:** ${summary.overallScore}/100

## Summary Statistics
- 🔴 Critical/High Issues: ${summary.criticalIssues}
- 🧪 High Priority Tests Needed: ${summary.highPriorityTests}
- 🔧 High-Impact Refactoring Opportunities: ${summary.refactoringOpportunities}

## Files Reviewed
${fileReviews
  .map(
    fr =>
      `- **${fr.file}** (Score: ${fr.codeQuality.overallScore}/100, Coverage: ${fr.testCoverage.coverageEstimate}%)`
  )
  .join('\n')}

## Top Recommendations
${recommendations
  .slice(0, 5)
  .map(
    (r, i) =>
      `${i + 1}. [${r.priority.toUpperCase()}] ${r.category}: ${r.description}\n   Affects: ${r.files.join(', ')}`
  )
  .join('\n\n')}

---
*Generated at ${report.metadata.analyzedAt}*
`;
  }

  /**
   * Get detailed file review information
   */
  static getFileReview(report: ReviewReport, filename: string) {
    return report.fileReviews.find(fr => fr.file === filename);
  }

  /**
   * Get all critical issues across all files
   */
  static getCriticalIssues(report: ReviewReport) {
    return report.fileReviews.flatMap(fr =>
      fr.codeQuality.issues
        .filter(
          issue => issue.severity === 'critical' || issue.severity === 'high'
        )
        .map(issue => ({
          file: fr.file,
          ...issue
        }))
    );
  }

  /**
   * Get all high-priority test gaps
   */
  static getHighPriorityTests(report: ReviewReport) {
    return report.fileReviews.flatMap(fr =>
      fr.testCoverage.untestedPaths
        .filter(
          path => path.priority === 'critical' || path.priority === 'high'
        )
        .map(path => ({
          file: fr.file,
          ...path
        }))
    );
  }
}

export { CodeReviewOrchestrator as Orchestrator };