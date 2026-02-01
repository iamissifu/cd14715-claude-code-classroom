// src/main.ts

import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { Orchestrator } from './orchestrator.js';
import { ReportGenerator } from './utils/report-generator.js';

// Load environment variables
dotenv.config();

/**
 * Main entry point for the Claude Multi-Agent Code Review System
 * Usage: npm run dev <owner> <repo> <pr-number>
 */
async function main() {
  const [owner, repo, prStr] = process.argv.slice(2);

  /* -------------------------------------------------
   * 1. Validate command-line arguments
   * ------------------------------------------------- */
  if (!owner || !repo || !prStr) {
    console.error(
      '❌ Missing arguments.\n\nUsage:\n  npm run dev -- <owner> <repo> <pr-number>\nExample:\n  npm run dev -- octocat Hello-World 1'
    );
    process.exit(1);
  }

  const prNumber = Number(prStr);

  if (!Number.isInteger(prNumber) || prNumber <= 0) {
    console.error('❌ pr-number must be a positive integer.');
    process.exit(1);
  }

  /* -------------------------------------------------
   * 2. Validate authentication
   * ------------------------------------------------- */
  const hasAnthropicKey = !!process.env.ANTHROPIC_API_KEY;
  const hasAwsKeys =
    !!process.env.AWS_ACCESS_KEY_ID &&
    !!process.env.AWS_SECRET_ACCESS_KEY;

  if (hasAnthropicKey) {
    console.log('🔐 Using Anthropic API authentication');
  } else if (hasAwsKeys) {
    if (!process.env.AWS_REGION) {
      console.error(
        '❌ AWS_REGION must be set when using AWS Bedrock authentication.'
      );
      process.exit(1);
    }
    console.log('🔐 Using AWS Bedrock authentication');
  } else {
    console.error(`
❌ No authentication configured.

Configure ONE of the following:

Anthropic API:
  export ANTHROPIC_API_KEY=your_api_key

AWS Bedrock:
  export AWS_ACCESS_KEY_ID=your_key
  export AWS_SECRET_ACCESS_KEY=your_secret
  export AWS_REGION=us-east-1
`);
    process.exit(1);
  }

  /* -------------------------------------------------
   * 3. Validate ANTHROPIC_MODEL
   * ------------------------------------------------- */
  const model = process.env.ANTHROPIC_MODEL;

  if (!model) {
    console.error(`
❌ ANTHROPIC_MODEL is not set.

Examples:
  Anthropic API:
    export ANTHROPIC_MODEL=claude-sonnet-4-5-20250929

  AWS Bedrock:
    export ANTHROPIC_MODEL=us.anthropic.claude-sonnet-4-5-20250929-v1:0
`);
    process.exit(1);
  }

  console.log(`🤖 Using model: ${model}`);
  console.log(`🚀 Starting review for PR #${prNumber} in ${owner}/${repo}...`);

  /* -------------------------------------------------
   * 4. Run review + generate reports
   * ------------------------------------------------- */
  try {
    const orchestrator = new Orchestrator();

    const reviewResult = await orchestrator.reviewPullRequest(
      owner,
      repo,
      prNumber
    );

    console.log('\n📝 Generating reports...');

    // Ensure reports directory exists
    const reportsDir = path.join(process.cwd(), 'reports');
    fs.mkdirSync(reportsDir, { recursive: true });

    const baseName = `${owner}_${repo}_pr${prNumber}`;

    // // ✅ FIX: use instance-based ReportGenerator
    // const generator = new ReportGenerator();

    // const markdown = generator.toMarkdown(reviewResult);
    // const html = generator.toHTML(reviewResult);
    // const json = generator.toJSON(reviewResult);

    // // Write reports to files
    // const mdPath = path.join(reportsDir, `${baseName}.md`);
    // const htmlPath = path.join(reportsDir, `${baseName}.html`);
    // const jsonPath = path.join(reportsDir, `${baseName}.json`);

    // fs.writeFileSync(mdPath, markdown, 'utf-8');
    // fs.writeFileSync(htmlPath, html, 'utf-8');
    // fs.writeFileSync(jsonPath, JSON.stringify(json, null, 2), 'utf-8');

    // Create ReportGenerator instance and generate all reports
const reportGenerator = new ReportGenerator();

const mdPath = path.join(reportsDir, `${baseName}.md`);
const htmlPath = path.join(reportsDir, `${baseName}.html`);
const jsonPath = path.join(reportsDir, `${baseName}.json`);

reportGenerator.generateMarkdown(reviewResult, mdPath);
reportGenerator.generateHTML(reviewResult, htmlPath);
reportGenerator.generateJSON(reviewResult, jsonPath);

    console.log('✅ Review complete!');
    console.log('\n📄 Reports generated:');
    console.log(`   ✓ Markdown: reports/${baseName}.md`);
    console.log(`   ✓ HTML: reports/${baseName}.html`);
    console.log(`   ✓ JSON: reports/${baseName}.json`);

    console.log('\n📊 Summary:');
    console.log(`   Files Analyzed: ${reviewResult.summary.totalFiles}`);
    console.log(`   Overall Score: ${reviewResult.summary.overallScore}/100`);
    console.log(`   Critical Issues: ${reviewResult.summary.criticalIssues}`);
    console.log(
      `   High Priority Tests: ${reviewResult.summary.highPriorityTests}`
    );
    console.log(
      `   Refactoring Opportunities: ${reviewResult.summary.refactoringOpportunities}`
    );

    console.log('\n✨ Done!\n');
  } catch (error: any) {
    console.error('\n❌ Review failed.');
    console.error(error?.message ?? error);

    if (process.env.DEBUG === 'true') {
      console.error('\nStack trace:');
      console.error(error?.stack);
    }

    process.exit(1);
  }
}

main();
