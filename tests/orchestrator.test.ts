// tests/orchestrator.test.ts

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { CodeReviewOrchestrator } from '../src/orchestrator.js';
import { ReviewReportSchema } from '../src/orchestrator.js';
import * as dotenv from 'dotenv';

// Load environment before tests
beforeAll(() => {
  dotenv.config();
  // Set default if not in .env
  if (!process.env.ANTHROPIC_MODEL) {
    process.env.ANTHROPIC_MODEL = 'claude-sonnet-4-20250514';
  }
  if (!process.env.ANTHROPIC_API_KEY && !process.env.AWS_ACCESS_KEY_ID) {
    process.env.ANTHROPIC_API_KEY = 'test-api-key';
  }
});

describe('CodeReviewOrchestrator', () => {
  describe('Configuration', () => {
    it('should initialize with default options', () => {
      const orchestrator = new CodeReviewOrchestrator();
      expect(orchestrator).toBeDefined();
      expect(orchestrator).toBeInstanceOf(CodeReviewOrchestrator);
    });

    it('should accept custom model configuration', () => {
      const orchestrator = new CodeReviewOrchestrator({
        model: 'claude-opus-4-20250514',
        maxTurns: 75
      });
      expect(orchestrator).toBeDefined();
    });

    it('should throw if ANTHROPIC_MODEL is not set', () => {
      const originalModel = process.env.ANTHROPIC_MODEL;
      delete process.env.ANTHROPIC_MODEL;

      expect(() => new CodeReviewOrchestrator()).toThrow(
        'ANTHROPIC_MODEL environment variable is required'
      );

      // Restore
      process.env.ANTHROPIC_MODEL = originalModel;
    });
  });

  describe('Static Methods', () => {
    const mockReport = {
      pullRequest: {
        owner: 'test',
        repo: 'test-repo',
        number: 1
      },
      fileReviews: [
        {
          file: 'src/test.ts',
          codeQuality: {
            file: 'src/test.ts',
            issues: [
              {
                line: 10,
                severity: 'critical' as const,
                category: 'security' as const,
                description: 'SQL injection risk',
                suggestion: 'Use parameterized queries'
              },
              {
                line: 20,
                severity: 'high' as const,
                category: 'performance' as const,
                description: 'Inefficient loop',
                suggestion: 'Use map instead'
              }
            ],
            overallScore: 65,
            summary: 'Security and performance issues found'
          },
          testCoverage: {
            file: 'src/test.ts',
            hasTests: true,
            testFiles: ['src/test.test.ts'],
            untestedPaths: [
              {
                type: 'function' as const,
                location: 'validateInput:15-25',
                priority: 'critical' as const,
                reasoning: 'Input validation is critical for security',
                suggestedTest: 'Test with malicious input'
              },
              {
                type: 'branch' as const,
                location: 'processData:30-35',
                priority: 'high' as const,
                reasoning: 'Edge case not covered',
                suggestedTest: 'Test with empty array'
              }
            ],
            coverageEstimate: 70,
            summary: 'Missing critical path tests'
          },
          refactorings: {
            file: 'src/test.ts',
            suggestions: [
              {
                type: 'extract-function' as const,
                location: 'lines 40-60',
                impact: 'high' as const,
                description: 'Extract complex logic',
                before: 'Complex nested code',
                after: 'Clean extracted function',
                benefits: 'Improves readability'
              }
            ],
            summary: 'Extraction opportunities exist'
          }
        }
      ],
      summary: {
        totalFiles: 1,
        overallScore: 65,
        criticalIssues: 2,
        highPriorityTests: 2,
        refactoringOpportunities: 1
      },
      recommendations: [
        {
          priority: 'critical' as const,
          category: 'Security',
          description: 'Fix SQL injection',
          files: ['src/test.ts']
        }
      ],
      metadata: {
        analyzedAt: '2026-01-25T10:00:00Z',
        duration: 5000,
        agentVersions: {
          orchestrator: '1.0.0',
          'code-quality-analyzer': '1.0.0',
          'test-coverage-analyzer': '1.0.0',
          'refactoring-suggester': '1.0.0'
        }
      }
    };

    it('should format summary correctly', () => {
      const summary = CodeReviewOrchestrator.formatSummary(mockReport);
      
      expect(summary).toContain('PR #1');
      expect(summary).toContain('test/test-repo');
      // ✅ FIX: Match the actual output format with "**Files Analyzed:**"
      expect(summary).toContain('**Files Analyzed:** 1');
      expect(summary).toContain('**Overall Score:** 65/100');
    });

    it('should get file review by filename', () => {
      const fileReview = CodeReviewOrchestrator.getFileReview(mockReport, 'src/test.ts');
      
      expect(fileReview).toBeDefined();
      expect(fileReview?.file).toBe('src/test.ts');
      expect(fileReview?.codeQuality.overallScore).toBe(65);
    });

    it('should return undefined for non-existent file', () => {
      const fileReview = CodeReviewOrchestrator.getFileReview(mockReport, 'nonexistent.ts');
      expect(fileReview).toBeUndefined();
    });

    it('should get all critical issues', () => {
      const criticalIssues = CodeReviewOrchestrator.getCriticalIssues(mockReport);
      
      expect(criticalIssues).toHaveLength(2);
      expect(criticalIssues[0].severity).toBe('critical');
      expect(criticalIssues[1].severity).toBe('high');
    });

    it('should get all high-priority test gaps', () => {
      const testGaps = CodeReviewOrchestrator.getHighPriorityTests(mockReport);
      
      expect(testGaps).toHaveLength(2);
      expect(testGaps[0].priority).toBe('critical');
      expect(testGaps[1].priority).toBe('high');
    });
  });

  describe('Schema Validation', () => {
    it('should validate complete report structure', () => {
      const validReport = {
        pullRequest: { owner: 'test', repo: 'test', number: 1 },
        fileReviews: [],
        summary: {
          totalFiles: 0,
          overallScore: 100,
          criticalIssues: 0,
          highPriorityTests: 0,
          refactoringOpportunities: 0
        },
        recommendations: [],
        metadata: {
          analyzedAt: '2026-01-25T10:00:00Z',
          duration: 1000,
          agentVersions: { orchestrator: '1.0.0' }
        }
      };

      expect(() => ReviewReportSchema.parse(validReport)).not.toThrow();
    });
  });
});