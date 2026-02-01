import type { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { refactoringSuggesterPrompt } from '../prompts/index.js';
import { RefactoringSuggestionJSONSchema } from '../types/analysis-results.js';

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

  output: {
    type: 'json_schema',
    json_schema: RefactoringSuggestionJSONSchema as Record<string, unknown>
  },
  
  mcp_servers: {
    filesystem: { /* ... */ }
  },
  
  tools: [
    // 'filesystem',  // Read source files
    'grep',        // Search for refactoring patterns
    'skill'        // Invoke design pattern skills
  ]
};