import type { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { refactoringSuggesterPrompt } from '../prompts/index.js';

/**
 * Refactoring Suggester Agent
 *
 * Identifies opportunities to improve code structure, modernize patterns,
 * and enhance code clarity through targeted refactoring suggestions.
 */
export const refactoringSuggester: AgentDefinition = {
  model: 'inherit',
  description: `Identifies refactoring opportunities to improve code structure and readability.
  Suggests pattern improvements, modernization (e.g., ES6+ features), function extraction,
  naming improvements, and simplification. Focuses on structural improvements rather than bugs.`,

  prompt: refactoringSuggesterPrompt,


  
  mcp_servers: {
    filesystem: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-filesystem', process.cwd()]
    }
  },
  
  tools: [
    'grep',        // Search for refactoring patterns
    'skill'        // Invoke design pattern skills
  ]
};