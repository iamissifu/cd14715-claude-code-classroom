// src/agents/index.ts

import { zodToJsonSchema } from 'zod-to-json-schema';
import {
  CodeQualityResultSchema,
  TestCoverageResultSchema,
  RefactoringSuggestionSchema
} from '../types/analysis-results.js';
import {
  codeQualityAnalyzerPrompt,
  testCoverageAnalyzerPrompt,
  refactoringSuggesterPrompt
} from '../prompts/index.js';

// Convert schemas to JSON Schema
const CodeQualityJSONSchema = zodToJsonSchema(CodeQualityResultSchema, {
  $refStrategy: 'root'
});

const TestCoverageJSONSchema = zodToJsonSchema(TestCoverageResultSchema, {
  $refStrategy: 'root'
});

const RefactoringJSONSchema = zodToJsonSchema(RefactoringSuggestionSchema, {
  $refStrategy: 'root'
});

// ✅ CRITICAL: Agent definitions must have 'prompt' field (not 'instructions')
export const codeQualityAnalyzer = {
  prompt: codeQualityAnalyzerPrompt,
  outputFormat: {
    type: 'json_schema' as const,
    schema: CodeQualityJSONSchema as Record<string, unknown>
  }
};

export const testCoverageAnalyzer = {
  prompt: testCoverageAnalyzerPrompt,
  outputFormat: {
    type: 'json_schema' as const,
    schema: TestCoverageJSONSchema as Record<string, unknown>
  }
};

export const refactoringSuggester = {
  prompt: refactoringSuggesterPrompt,
  outputFormat: {
    type: 'json_schema' as const,
    schema: RefactoringJSONSchema as Record<string, unknown>
  }
};