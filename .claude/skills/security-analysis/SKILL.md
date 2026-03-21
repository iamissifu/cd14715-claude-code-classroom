---
description: Identifies security vulnerabilities, attack vectors, and security best practices in code
---

# Security Analysis Skill

Expert in application security, OWASP Top 10, and secure coding practices.

## Input Validation & Sanitization

- **SQL Injection**: Parameterized queries, ORM usage, input validation
- **XSS (Cross-Site Scripting)**: Output encoding, Content Security Policy, sanitization
- **Command Injection**: Avoid shell execution, whitelist validation
- **Path Traversal**: Sanitize file paths, use path.join(), validate against whitelist
- **LDAP/XML/JSON Injection**: Proper escaping and validation

## Authentication & Authorization

- **Weak Passwords**: Enforce strong password policies, use bcrypt/argon2
- **Broken Authentication**: Multi-factor auth, secure session management
- **Session Fixation**: Regenerate session IDs after login
- **JWT Security**: Proper signature verification, token expiration, secure storage
- **OAuth/OIDC**: Validate state parameter, proper redirect URI validation

## Sensitive Data Exposure

- **Hardcoded Secrets**: Use environment variables, secret managers
- **Weak Encryption**: Use modern algorithms (AES-256, RSA-2048+)
- **Insecure Storage**: Encrypt data at rest, secure key management
- **Logging Sensitive Data**: Redact PII, credentials, tokens from logs
- **Exposure in Error Messages**: Generic error messages, no stack traces in production

## Cryptography

- **Weak Algorithms**: Avoid MD5, SHA1, DES, RC4
- **Insecure Random**: Use crypto.randomBytes(), not Math.random()
- **IV Reuse**: Generate unique IVs for each encryption
- **ECB Mode**: Use CBC, GCM, or other secure modes
- **Key Management**: Proper key rotation, secure storage

## API Security

- **Missing Rate Limiting**: Implement throttling, CAPTCHA for sensitive endpoints
- **CORS Misconfiguration**: Restrict origins, avoid `Access-Control-Allow-Origin: *`
- **Missing CSRF Protection**: Use CSRF tokens for state-changing operations
- **Mass Assignment**: Whitelist allowed fields, use DTOs
- **Insecure Direct Object References**: Implement authorization checks

## Code Execution & Deserialization

- **eval() Usage**: Never use eval() with user input
- **Unsafe Deserialization**: Validate serialized data, use safe parsers
- **Server-Side Template Injection**: Sanitize template inputs
- **Remote Code Execution**: Sandbox untrusted code, input validation
- **Prototype Pollution**: Validate object keys, use Object.create(null)

## Dependency Security

- **Known Vulnerable Dependencies**: Regular npm audit, use Snyk/Dependabot
- **Dependency Confusion**: Use private registries, lock files
- **Supply Chain Attacks**: Verify package integrity, minimize dependencies
- **Outdated Libraries**: Keep dependencies updated, monitor CVEs

## Network Security

- **Unencrypted Communication**: Enforce HTTPS/TLS 1.2+
- **SSL/TLS Misconfigurations**: Proper certificate validation, no self-signed certs in prod
- **Server-Side Request Forgery (SSRF)**: Validate URLs, whitelist domains
- **DNS Rebinding**: Validate Host headers
- **HTTP Security Headers**: CSP, HSTS, X-Frame-Options, X-Content-Type-Options

## Access Control

- **Broken Access Control**: Implement principle of least privilege
- **Missing Function-Level Access Control**: Verify permissions at every endpoint
- **Insecure File Uploads**: Validate file types, size limits, scan for malware
- **Directory Listing**: Disable autoindex in production

## Error Handling & Logging

- **Information Disclosure**: Generic error messages, proper error handling
- **Insufficient Logging**: Log security events, authentication failures
- **Log Injection**: Sanitize log inputs, use structured logging
- **Missing Monitoring**: Implement security event monitoring, alerts

## Race Conditions & Concurrency

- **TOCTOU (Time of Check, Time of Use)**: Atomic operations
- **Race Conditions**: Proper locking mechanisms, transaction isolation
- **Deadlocks**: Careful lock ordering, timeouts

## Regex Security

- **ReDoS (Regex Denial of Service)**: Avoid catastrophic backtracking
- **Input Length Limits**: Set maximum input size for regex operations

## Node.js/JavaScript Specific

- **Prototype Pollution**: Avoid Object.assign() with untrusted data
- **npm Script Injection**: Validate package.json scripts
- **Path Traversal in require()**: Validate module paths
- **Unsafe Regular Expressions**: Use safe-regex or recheck
- **Memory Leaks**: Proper cleanup of listeners, timers, connections

## Output Format

For each vulnerability identified, provide:

1. **Vulnerability Type**: Name and category (e.g., "SQL Injection - A03:2021")
2. **Location**: File path, line number, function/method name
3. **Severity**: Critical | High | Medium | Low (based on CVSS or OWASP)
4. **Attack Vector**: How an attacker could exploit this
5. **Impact**: What could happen if exploited
6. **Vulnerable Code**: Code snippet showing the issue
7. **Secure Code**: Fixed version with explanation
8. **Remediation**: Step-by-step fix instructions
9. **References**: CWE ID, OWASP reference, CVE if applicable

## Example Analysis

```typescript
// ❌ CRITICAL: SQL Injection Vulnerability
// Location: src/users/repository.ts:45
// CWE-89: Improper Neutralization of Special Elements in SQL Command

async function getUserByEmail(email: string) {
  const query = `SELECT * FROM users WHERE email = '${email}'`;
  return db.query(query);
}

// Attack Vector: email = "' OR '1'='1' --"
// Impact: Authentication bypass, data exfiltration

// ✅ SECURE: Parameterized Query
async function getUserByEmail(email: string) {
  const query = 'SELECT * FROM users WHERE email = ?';
  return db.query(query, [email]);
}

// ✅ BETTER: Using ORM with validation
async function getUserByEmail(email: string) {
  // Validate email format first
  if (!isValidEmail(email)) {
    throw new Error('Invalid email format');
  }
  
  return db.users.findUnique({
    where: { email }
  });
}
```

## OWASP Top 10 2021 Coverage

- A01:2021 – Broken Access Control
- A02:2021 – Cryptographic Failures
- A03:2021 – Injection
- A04:2021 – Insecure Design
- A05:2021 – Security Misconfiguration
- A06:2021 – Vulnerable and Outdated Components
- A07:2021 – Identification and Authentication Failures
- A08:2021 – Software and Data Integrity Failures
- A09:2021 – Security Logging and Monitoring Failures
- A10:2021 – Server-Side Request Forgery (SSRF)