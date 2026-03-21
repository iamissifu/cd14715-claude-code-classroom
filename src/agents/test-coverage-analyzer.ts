import type { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { testCoverageAnalyzerPrompt } from '../prompts/index.js';

/**
 * Test Coverage Analyzer Agent
 *
 * Evaluates test completeness by comparing source files with test files,
 * identifies untested code paths, and suggests specific actionable test cases.
 */
export const testCoverageAnalyzer: AgentDefinition = {
  model: 'inherit',
  description: `Evaluates test coverage completeness by analyzing source files and their
  corresponding test files. Identifies untested functions, classes, branches, and edge cases.
  Provides actionable, specific test case suggestions with priority levels.`,

  prompt: testCoverageAnalyzerPrompt,
  
 

  mcp_servers: {
    filesystem: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-filesystem', process.cwd()]
    },
    github: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-github']
    }
  },

  tools: [
    'grep',        // Search for test patterns
    'mcp',         // Access GitHub MCP for file metadata
    'skill'        // Invoke Claude Skills for test analysis
  ]
};