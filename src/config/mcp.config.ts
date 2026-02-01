/**
 * Model Context Protocol (MCP) server configurations
 *
 * Required MCP Servers:
 * 1. GitHub - For PR/repo operations
 * 2. ESLint - For code linting and style analysis
 *
 * Documentation:
 * - MCP Protocol: https://modelcontextprotocol.io
 * - GitHub MCP: https://github.com/github/github-mcp-server
 * - ESLint MCP: https://eslint.org/docs/latest/use/mcp
 */

export const mcpServersConfig = {
  /**
   * GitHub MCP Server
   * Provides tools for GitHub API operations
   *
   * Configuration:
   * - type: 'stdio' - Uses standard input/output for process communication
   * - command: 'npx' - Runs npm packages without installing globally
   * - args: Specifies the GitHub MCP server package
   * - env: Maps GITHUB_TOKEN to the expected GITHUB_PERSONAL_ACCESS_TOKEN
   */
  github: {
    type: 'stdio' as const,
    command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-github'],
    env: { 
      GITHUB_PERSONAL_ACCESS_TOKEN: process.env.GITHUB_TOKEN || '' 
    }
  },

  /**
   * ESLint MCP Server
   * Provides tools for linting and code quality analysis
   *
   * Configuration:
   * - type: 'stdio' - Uses standard input/output for process communication
   * - command: 'npx' - Runs npm packages without installing globally
   * - args: Specifies the ESLint MCP server package
   * - env: Empty object (no authentication required)
   */
  eslint: {
    type: 'stdio' as const,
    command: 'npx',
    args: ['-y', '@eslint/mcp@latest'],
    env: {}
  }
};