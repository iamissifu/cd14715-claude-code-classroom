// src/utils/report-generator.ts

import { writeFileSync } from 'fs';
import type { ReviewReport } from '../types/report-types.js';

/**
 * Report Generator
 * Converts ReviewReport to various output formats (Markdown, HTML, JSON)
 */
export class ReportGenerator {
  /**
   * Generate a Markdown report
   */
  static toMarkdown(report: ReviewReport): string {
    const { summary, recommendations, fileReviews, pullRequest, metadata } = report;

    const formattedRecs = recommendations.slice(0, 5).map((rec, idx) => {
      const emoji = {
        critical: '🚨',
        high: '⚠️',
        medium: '📝',
        low: '💡'
      }[rec.priority];

      return `${idx + 1}. ${emoji} **${rec.category}**: ${rec.description}
   - Files: ${rec.files.join(', ')}`;
    }).join('\n\n');

    const formattedFiles = fileReviews.map(review => {
      const { file, codeQuality, testCoverage, refactorings } = review;

      const issueList = codeQuality.issues.slice(0, 3)
        .map(i => `  - Line ${i.line}: \`${i.severity}\` ${i.description}`)
        .join('\n');

      const testList = testCoverage.untestedPaths.slice(0, 2)
        .map(p => `  - \`${p.location}\` (${p.priority} priority)`)
        .join('\n');

      const refactorList = refactorings.suggestions.slice(0, 2)
        .map(s => `  - **${s.type}**: ${s.description}`)
        .join('\n');

      return `### 📄 \`${file}\`

**Quality Score:** ${codeQuality.overallScore}/100 | **Coverage:** ~${testCoverage.coverageEstimate}%

#### Issues (${codeQuality.issues.length})
${issueList || '  None found'}

#### Test Gaps (${testCoverage.untestedPaths.length})
${testList || '  None found'}

#### Refactoring Opportunities (${refactorings.suggestions.length})
${refactorList || '  None found'}`;
    }).join('\n\n---\n\n');

    return `# 🔍 Code Review Report

**Repository:** ${pullRequest.owner}/${pullRequest.repo}  
**Pull Request:** #${pullRequest.number}  
**Analyzed:** ${metadata.analyzedAt}

## Summary

| Metric | Value |
|--------|-------|
| **Overall Score** | ${summary.overallScore}/100 |
| **Files Reviewed** | ${summary.totalFiles} |
| **Critical Issues** | ${summary.criticalIssues} |
| **High Priority Tests** | ${summary.highPriorityTests} |
| **Refactoring Opportunities** | ${summary.refactoringOpportunities} |

## 🎯 Top Recommendations

${formattedRecs || 'No recommendations at this time.'}

## 📁 File Details

${formattedFiles}

---

*Generated at ${metadata.analyzedAt} • Duration: ${metadata.duration}ms*
`;
  }

  /**
   * Generate an HTML report
   */
  static toHTML(report: ReviewReport): string {
    const { summary, recommendations, metadata, pullRequest, fileReviews } = report;

    const recList = recommendations.slice(0, 5).map(r => `
      <li class="rec-${r.priority}">
        <strong>[${r.priority.toUpperCase()}]</strong>
        ${r.category}: ${r.description}
        <br><small>Files: ${r.files.join(', ')}</small>
      </li>
    `).join('');

    const filesList = fileReviews.map(fr => `
      <div class="file-review">
        <h3>📄 ${fr.file}</h3>
        <p><strong>Quality Score:</strong> ${fr.codeQuality.overallScore}/100 | 
           <strong>Coverage:</strong> ~${fr.testCoverage.coverageEstimate}%</p>
        <p><strong>Issues:</strong> ${fr.codeQuality.issues.length} | 
           <strong>Test Gaps:</strong> ${fr.testCoverage.untestedPaths.length} | 
           <strong>Refactorings:</strong> ${fr.refactorings.suggestions.length}</p>
      </div>
    `).join('');

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Code Review Report - PR #${pullRequest.number}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      background: #f5f5f5;
    }
    .header {
      background: white;
      padding: 30px;
      border-radius: 8px;
      margin-bottom: 20px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h1 { margin: 0 0 10px 0; color: #333; }
    .meta { color: #666; font-size: 14px; }
    .summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
      margin-bottom: 20px;
    }
    .metric {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .metric-label { font-size: 12px; color: #666; text-transform: uppercase; }
    .metric-value { font-size: 32px; font-weight: bold; color: #333; }
    .section {
      background: white;
      padding: 30px;
      border-radius: 8px;
      margin-bottom: 20px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    ul { list-style: none; padding: 0; }
    li { padding: 15px; margin: 10px 0; background: #f9f9f9; border-radius: 4px; }
    .rec-critical { border-left: 4px solid #dc3545; }
    .rec-high { border-left: 4px solid #fd7e14; }
    .rec-medium { border-left: 4px solid #ffc107; }
    .rec-low { border-left: 4px solid #28a745; }
    .file-review {
      padding: 15px;
      margin: 15px 0;
      background: #f9f9f9;
      border-radius: 4px;
      border-left: 4px solid #007bff;
    }
    footer {
      text-align: center;
      color: #666;
      margin-top: 40px;
      padding: 20px;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🔍 Code Review Report</h1>
    <div class="meta">
      <strong>Repository:</strong> ${pullRequest.owner}/${pullRequest.repo} |
      <strong>PR:</strong> #${pullRequest.number}
    </div>
  </div>

  <div class="summary">
    <div class="metric">
      <div class="metric-label">Overall Score</div>
      <div class="metric-value">${summary.overallScore}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Files Reviewed</div>
      <div class="metric-value">${summary.totalFiles}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Critical Issues</div>
      <div class="metric-value">${summary.criticalIssues}</div>
    </div>
    <div class="metric">
      <div class="metric-label">High Priority Tests</div>
      <div class="metric-value">${summary.highPriorityTests}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Refactoring Opportunities</div>
      <div class="metric-value">${summary.refactoringOpportunities}</div>
    </div>
  </div>

  <div class="section">
    <h2>🎯 Top Recommendations</h2>
    <ul>${recList || '<li>No recommendations</li>'}</ul>
  </div>

  <div class="section">
    <h2>📁 Files Reviewed</h2>
    ${filesList || '<p>No files reviewed</p>'}
  </div>

  <footer>
    Generated at ${metadata.analyzedAt} • Duration ${metadata.duration}ms
  </footer>
</body>
</html>`;
  }

  /**
   * Generate JSON report
   */
  static toJSON(report: ReviewReport): ReviewReport {
    return report;
  }

  /**
   * Instance method: Generate and save JSON report to file
   */
  generateJSON(report: ReviewReport, filepath: string): void {
    const json = JSON.stringify(ReportGenerator.toJSON(report), null, 2);
    writeFileSync(filepath, json, 'utf-8');
  }

  /**
   * Instance method: Generate and save Markdown report to file
   */
  generateMarkdown(report: ReviewReport, filepath: string): void {
    const markdown = ReportGenerator.toMarkdown(report);
    writeFileSync(filepath, markdown, 'utf-8');
  }

  /**
   * Instance method: Generate and save HTML report to file
   */
  generateHTML(report: ReviewReport, filepath: string): void {
    const html = ReportGenerator.toHTML(report);
    writeFileSync(filepath, html, 'utf-8');
  }
}