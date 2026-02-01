// tests/schemas.test.ts

import { describe, it, expect } from 'vitest';
import { ZodError } from 'zod';
import { ReviewReportSchema } from '../src/orchestrator.js';
import {
  CodeQualityResultSchema,
  TestCoverageResultSchema,
  RefactoringSuggestionSchema
} from '../src/types/analysis-results.js';

describe('Zod Schemas', () => {
  describe('Valid Data', () => {
    it('should parse a valid ReviewReport', () => {
      const validReport = {
        pullRequest: {
          owner: 'octocat',
          repo: 'Hello-World',
          number: 1
        },
        fileReviews: [
          {
            file: 'src/index.ts',
            codeQuality: {
              file: 'src/index.ts',
              issues: [
                {
                  line: 10,
                  severity: 'high' as const,
                  category: 'security' as const,
                  description: 'Potential XSS vulnerability',
                  suggestion: 'Sanitize user input before rendering'
                }
              ],
              overallScore: 75,
              summary: 'Good code quality with one security issue'
            },
            testCoverage: {
              file: 'src/index.ts',
              hasTests: true,
              testFiles: ['src/index.test.ts'],
              untestedPaths: [
                {
                  type: 'function' as const,
                  location: 'handleError:42-50',
                  priority: 'high' as const,
                  reasoning: 'Error handling is critical',
                  suggestedTest: 'describe("handleError", () => { it("should handle errors", ...) })'
                }
              ],
              coverageEstimate: 80,
              summary: 'Good test coverage, missing error path tests'
            },
            refactorings: {
              file: 'src/index.ts',
              suggestions: [
                {
                  type: 'extract-function' as const,
                  location: 'lines 20-35',
                  impact: 'medium' as const,
                  description: 'Extract validation logic',
                  before: 'if (x && y) { ... }',
                  after: 'function validate() { ... }',
                  benefits: 'Improves readability and reusability'
                }
              ],
              summary: 'Some refactoring opportunities exist'
            }
          }
        ],
        summary: {
          totalFiles: 1,
          overallScore: 75,
          criticalIssues: 1,
          highPriorityTests: 1,
          refactoringOpportunities: 0
        },
        recommendations: [
          {
            priority: 'high' as const,
            category: 'Security',
            description: 'Fix XSS vulnerability in src/index.ts',
            files: ['src/index.ts']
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

      expect(() => ReviewReportSchema.parse(validReport)).not.toThrow();
    });
  });

  describe('Invalid Data', () => {
    it('should throw when required fields are missing', () => {
      const invalidReport = {
        pullRequest: {
          owner: 'octocat',
          repo: 'Hello-World'
          // missing number
        },
        fileReviews: [],
        summary: {
          totalFiles: 0,
          overallScore: 0,
          criticalIssues: 0,
          highPriorityTests: 0,
          refactoringOpportunities: 0
        },
        recommendations: [],
        metadata: {
          analyzedAt: '2026-01-25T10:00:00Z',
          duration: 5000,
          agentVersions: {}
        }
      };

      expect(() => ReviewReportSchema.parse(invalidReport)).toThrow(ZodError);
    });

    it('should throw on invalid enum values', () => {
      const invalidIssue = {
        file: 'test.ts',
        issues: [
          {
            line: 1,
            severity: 'INVALID' as any, // Invalid enum value
            category: 'security' as const,
            description: 'Test',
            suggestion: 'Fix it'
          }
        ],
        overallScore: 50,
        summary: 'Test'
      };

      expect(() => CodeQualityResultSchema.parse(invalidIssue)).toThrow(ZodError);
    });

    it('should throw on wrong types', () => {
      const invalidCoverage = {
        file: 'test.ts',
        hasTests: 'yes' as any, // Should be boolean
        testFiles: [],
        untestedPaths: [],
        coverageEstimate: 50,
        summary: 'Test'
      };

      expect(() => TestCoverageResultSchema.parse(invalidCoverage)).toThrow(ZodError);
    });
  });

  describe('Edge Cases', () => {
    it('should allow empty arrays', () => {
      const report = {
        pullRequest: {
          owner: 'test',
          repo: 'test',
          number: 1
        },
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
          agentVersions: {
            orchestrator: '1.0.0'
          }
        }
      };

      expect(() => ReviewReportSchema.parse(report)).not.toThrow();
    });

    it('should allow boundary scores (0 and 100)', () => {
      const report = {
        pullRequest: {
          owner: 'test',
          repo: 'test',
          number: 1
        },
        fileReviews: [
          {
            file: 'perfect.ts',
            codeQuality: {
              file: 'perfect.ts',
              issues: [],
              overallScore: 100,
              summary: 'Perfect code'
            },
            testCoverage: {
              file: 'perfect.ts',
              hasTests: false,
              testFiles: [],
              untestedPaths: [],
              coverageEstimate: 0,
              summary: 'No tests'
            },
            refactorings: {
              file: 'perfect.ts',
              suggestions: [],
              summary: 'No refactoring needed'
            }
          }
        ],
        summary: {
          totalFiles: 1,
          overallScore: 100,
          criticalIssues: 0,
          highPriorityTests: 0,
          refactoringOpportunities: 0
        },
        recommendations: [],
        metadata: {
          analyzedAt: '2026-01-25T10:00:00Z',
          duration: 1000,
          agentVersions: {
            orchestrator: '1.0.0'
          }
        }
      };

      expect(() => ReviewReportSchema.parse(report)).not.toThrow();
    });
  });

  describe('JSON Schema Generation', () => {
    it('should generate valid JSON schema', () => {
      const { zodToJsonSchema } = require('zod-to-json-schema');
      const jsonSchema = zodToJsonSchema(ReviewReportSchema, {
        $refStrategy: 'root'
      });

      expect(jsonSchema).toBeDefined();
      expect(jsonSchema).toHaveProperty('type', 'object');
      expect(jsonSchema).toHaveProperty('properties');
      expect(jsonSchema).toHaveProperty('required');
    });

    it('should mark required fields correctly', () => {
      const { zodToJsonSchema } = require('zod-to-json-schema');
      const jsonSchema = zodToJsonSchema(ReviewReportSchema, {
        $refStrategy: 'root'
      });

      expect(jsonSchema.required).toContain('pullRequest');
      expect(jsonSchema.required).toContain('fileReviews');
      expect(jsonSchema.required).toContain('summary');
      expect(jsonSchema.required).toContain('recommendations');
      expect(jsonSchema.required).toContain('metadata');
    });
  });
});