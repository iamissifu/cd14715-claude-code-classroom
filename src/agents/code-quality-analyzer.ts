import type { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { codeQualityAnalyzerPrompt } from '../prompts/index.js';
import { CodeQualityResultJSONSchema } from '../types/analysis-results.js';

/**
 * Code Quality Analyzer Agent
 * 
 * Analyzes code for security vulnerabilities, performance issues,
 * and maintainability concerns using ESLint MCP and Claude Skills.
 */
export const codeQualityAnalyzer: AgentDefinition = {
  model: 'inherit',
  description: `Analyzes code quality, identifying security vulnerabilities, performance issues, 
  maintainability concerns, and best practice violations. Uses ESLint for static analysis 
  and Claude Skills for specialized security and performance reviews.`,
  
  prompt: codeQualityAnalyzerPrompt,

  output: {
    type: 'json_schema',
    json_schema: CodeQualityResultJSONSchema
  },
  
  mcp_servers: {
    eslint: { /* ... */ },
    filesystem: { /* ... */ }
  },

  
  tools: [
    // 'filesystem',  // Read source files
    'grep',        // Search for patterns
    'mcp',         // Access ESLint MCP server
    'skill'        // Invoke Claude Skills
  ]
};