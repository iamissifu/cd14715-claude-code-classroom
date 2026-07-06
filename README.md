# Enterprise Multi-Agent Code Review Orchestrator

A production-oriented, multi-agent AI code review system built on the **Claude Agent SDK**, using the **Model Context Protocol (MCP)** for tool integration and **Zod**-validated structured outputs for reliable, machine-checkable agent results.

The system dispatches specialized subagents to independently analyze a pull request for security/quality issues, test coverage gaps, and refactoring opportunities, then aggregates their findings into a single validated report (JSON, Markdown, and HTML).

---

## Why This Project

Automated code review is a useful applied problem, but it is also a compact testbed for a set of questions that matter more broadly in agentic AI security:

- **Tool-use safety**: how do you scope an agent's permissions (file access, network calls, MCP tool exposure) to the minimum required for its role?
- **Output reliability**: how do you guarantee that free-form LLM output can be safely consumed by downstream systems, without silent schema drift or hallucinated fields?
- **Failure isolation**: in a multi-agent pipeline, how does one subagent's failure or malformed output get contained instead of propagating into the final report?
- **Orchestration trust boundaries**: when an orchestrator delegates to subagents via `Task`, what is the effective attack/failure surface introduced by that delegation?

This project treats those questions as first-class design constraints, not afterthoughts, see [Design Notes on Reliability & Safety](#design-notes-on-reliability--safety) below.

---

## Architecture

```
                    MAIN ORCHESTRATOR
         (Coordinates analysis, aggregates results)

        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│ Code Quality  │   │ Test Coverage │   │  Refactoring  │
│   Analyzer    │   │   Analyzer    │   │   Suggester   │
│               │   │               │   │               │
│ • Security    │   │ • Coverage    │   │ • Patterns    │
│ • Performance │   │ • Test gaps   │   │ • Modernize   │
│ • Best practs │   │ • Assertions  │   │ • Clean code  │
└───────────────┘   └───────────────┘   └───────────────┘
        │                   │                   │
        └───────────────────┼───────────────────┘
                            ▼
              ┌─────────────────────────┐
              │   ReviewReport (JSON)   │
              │   ─────────────────     │
              │   • File-by-file        │
              │   • Aggregated scores   │
              │   • Recommendations     │
              └─────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
   report.md          report.html          report.json
```

Each subagent runs with `model: 'inherit'`, a narrowly scoped toolset, and access to the `Skill` tool for domain-specific expertise (e.g. `javascript-best-practices`, `security-analysis`). The orchestrator never trusts raw subagent text — every result is validated against a Zod schema before aggregation.

---

## Key Technologies

| Component | Purpose |
|---|---|
| **Claude Agent SDK** | Agent orchestration, subagent dispatch, structured `outputFormat` |
| **MCP (Model Context Protocol)** | Standardized integration with GitHub API and ESLint |
| **Zod** | Runtime schema validation for all agent outputs |
| **zod-to-json-schema** | Generates JSON Schemas for SDK structured outputs |
| **TypeScript** | End-to-end type safety across agents, prompts, and orchestration |
| **Claude Skills** | Reusable, versioned domain expertise injected into subagent context |

---

## Repository Structure

```
src/
├── config/
│   └── mcp.config.ts              # GitHub + ESLint MCP server configuration
├── agents/
│   ├── code-quality-analyzer.ts   # Security, performance, maintainability
│   ├── test-coverage-analyzer.ts  # Coverage gaps + suggested test cases
│   └── refactoring-suggester.ts   # Design patterns, dead code, modernization
├── prompts/
│   ├── orchestrator.prompt.ts
│   ├── code-quality-analyzer.prompt.ts
│   ├── test-coverage-analyzer.prompt.ts
│   └── refactoring-suggester.prompt.ts
├── orchestrator.ts                 # Main orchestration + aggregation logic
├── utils/
│   ├── error-handler.ts            # withRetry (exponential backoff + jitter), withTimeout
│   └── rate-limiter.ts             # Token-bucket, sliding-window rate limiting
└── main.ts                         # CLI entry point

tests/                              # Schema, edge-case, and integration tests
reports/                            # Generated JSON / MD / HTML reports per PR
```

---

## Features

**Multi-agent analysis**
- Three independently specialized subagents (code quality, test coverage, refactoring), each scoped to a minimal toolset and a dedicated prompt.

**MCP-based tool integration**
- GitHub MCP server for PR/repo data retrieval.
- ESLint MCP server for static linting and style analysis.

**Validated structured outputs**
- All agent outputs are defined via Zod schemas and exported as JSON Schema for SDK-level structured output enforcement — no free-text parsing of critical fields.

**Resilience utilities**
- `withRetry`: exponential backoff with jitter for transient failures.
- `withTimeout`: `Promise.race`-based hard timeout enforcement per operation.
- Token-bucket rate limiter with sliding-window request/token tracking and `maxConcurrent` enforcement, to respect API limits under concurrent subagent execution.

**Multi-format reporting**
- Every review is emitted as JSON (machine-readable), Markdown (human-readable), and HTML (styled, shareable).

---

## Getting Started

### Prerequisites
- Node.js ≥ 18
- A GitHub personal access token (for the GitHub MCP server)
- Anthropic API key

### Installation

```bash
git clone https://github.com/iamissifu/Enterprise-Multi-Agent-Code-Review-Orchestrator.git
cd Enterprise-Multi-Agent-Code-Review-Orchestrator
npm install
cp .env.example .env   # populate ANTHROPIC_API_KEY, GITHUB_TOKEN, etc.
```

### Running a Review

```bash
npm run build
npm start -- --owner <repo-owner> --repo <repo-name> --pr <pr-number>
```

Reports are written to `reports/` in JSON, Markdown, and HTML.

### Running Tests

```bash
npm test
```

Test suite covers Zod schema validation (accept/reject), boundary and edge cases, JSON Schema export correctness, and an end-to-end integration test against a live PR.

---

## Sample Output

Analysis was run end-to-end against three pull requests in [`airaamane/simple-todo-app`](https://github.com/airaamane/simple-todo-app), producing full JSON/MD/HTML report sets:

| PR | Description | Status |
|---|---|---|
| #1 | Clean code fixture | Merged |
| #2 | Search functionality for todos | Open |
| #3 | Premium subscription features | Open |

Sample reports are available under [`reports/`](./reports).

---

## Design Notes on Reliability & Safety

A few decisions worth calling out explicitly, since they were made deliberately rather than defaulted into:

1. **Least-privilege subagents.** Each subagent's tool list is scoped to only what its role requires (e.g. the Test Coverage Analyzer does not need write access or lint execution). This mirrors the principle of minimizing an agent's effective capability surface, independent of whether the model itself is well-behaved.
2. **Schema-first trust boundary.** Subagent output is never consumed as raw text by the orchestrator. It is validated against a Zod schema first; malformed or incomplete output is treated as a failure to be retried or reported, not silently coerced into the final aggregate.
3. **Failure containment.** A single subagent failure (timeout, malformed output, rate limit) does not crash the orchestration run — it is caught, logged, and reflected in the final report's confidence/coverage rather than propagating an exception up the stack.
4. **Rate/concurrency discipline.** The token-bucket limiter with `maxConcurrent` exists specifically because multi-agent fan-out multiplies API load; without it, three concurrent subagents can silently violate provider rate limits in ways that are easy to miss in a single-agent design.

These are small-scale instances of larger open questions in agentic AI safety — permission scoping, output verification, and blast-radius containment — that I'm interested in exploring more formally in a research setting.

