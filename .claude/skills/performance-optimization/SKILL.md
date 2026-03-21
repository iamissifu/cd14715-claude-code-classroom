---
description: Identifies performance bottlenecks, memory leaks, and optimization opportunities in code
---

# Performance Optimization Skill

Expert in application performance, profiling, and optimization techniques.

## Algorithmic Complexity

- **Time Complexity**: Identify O(n²), O(n³) algorithms, suggest O(n) or O(log n) alternatives
- **Space Complexity**: Detect unnecessary memory usage, suggest in-place algorithms
- **Nested Loops**: Look for opportunities to flatten or optimize
- **Redundant Computations**: Memoization, caching, precomputation
- **Early Exit**: Add break/return conditions to avoid unnecessary iterations

## Data Structures

- **Wrong Data Structure**: Map vs Array, Set vs Array for lookups
- **Array Operations**: Use appropriate methods (map, filter, reduce vs for loops)
- **Object Property Access**: Destructure once instead of multiple accesses
- **Linked Lists vs Arrays**: Choose based on access patterns
- **Hash Maps for Lookups**: O(1) lookups vs O(n) array searches

## Memory Management

- **Memory Leaks**: Unreleased event listeners, timers, closures
- **Large Object Retention**: Unnecessary references preventing garbage collection
- **String Concatenation**: Use arrays or template literals for large strings
- **Object Pooling**: Reuse objects instead of creating new ones
- **Weak References**: WeakMap, WeakSet for cache implementations

## Async Operations

- **Parallel vs Sequential**: Use Promise.all() for independent operations
- **Unnecessary awaits**: Don't await when result isn't immediately needed
- **Blocking Operations**: Move CPU-intensive tasks to workers
- **Debouncing/Throttling**: Limit frequency of expensive operations
- **Batch Operations**: Group multiple small operations into one

## Database & I/O

- **N+1 Queries**: Use joins or batch loading instead of loops
- **Missing Indexes**: Identify slow queries needing indexes
- **Over-fetching**: Select only needed columns
- **Connection Pooling**: Reuse database connections
- **Lazy Loading**: Load data only when needed
- **Pagination**: Don't load all records at once

## Caching

- **Memoization**: Cache expensive function results
- **HTTP Caching**: Proper cache headers, ETags
- **In-Memory Caching**: Redis, Memcached for frequently accessed data
- **CDN Usage**: Static assets served from edge locations
- **Stale-While-Revalidate**: Serve cached content while updating

## Frontend Performance

- **Bundle Size**: Code splitting, tree shaking, lazy loading
- **Re-renders**: React.memo, useMemo, useCallback
- **Virtual Scrolling**: For long lists
- **Image Optimization**: Proper formats, lazy loading, responsive images
- **DOM Manipulation**: Batch updates, DocumentFragment
- **Event Delegation**: Single listener instead of multiple

## Network Optimization

- **Request Batching**: Combine multiple API calls
- **Compression**: Enable gzip/brotli
- **HTTP/2 Multiplexing**: Use modern protocols
- **Prefetching/Preloading**: Load resources ahead of time
- **Reduce Payload Size**: Minimize JSON, remove unnecessary fields

## Regular Expressions

- **Catastrophic Backtracking**: Simplify regex, add anchors
- **Non-capturing Groups**: Use (?:) when capture isn't needed
- **Anchors**: Use ^ and $ to limit search space
- **Character Classes**: [0-9] instead of \d when appropriate

## Node.js Specific

- **Blocking Event Loop**: Avoid synchronous I/O, CPU-intensive sync operations
- **Stream Processing**: Use streams for large files instead of loading into memory
- **Worker Threads**: Offload CPU-intensive tasks
- **Cluster Mode**: Utilize multiple CPU cores
- **Buffer Usage**: Reuse buffers, proper encoding

## TypeScript/JavaScript

- **Type Assertions**: Minimize runtime type checking
- **Avoid delete**: Set to undefined or use Map
- **For-of vs forEach**: Use appropriate iteration based on use case
- **Spread Operator**: Careful with large arrays/objects
- **Array Methods**: Avoid chaining when single loop suffices

## Monitoring & Profiling

- **Add Performance Marks**: Use Performance API for key operations
- **Memory Profiling**: Track heap size, identify leaks
- **Flame Graphs**: Identify hot paths in execution
- **Logging Overhead**: Conditional logging, structured logging
- **APM Integration**: Application Performance Monitoring tools

## Output Format

For each performance issue identified, provide:

1. **Issue**: Description of the performance problem
2. **Category**: Algorithm | Memory | Network | Database | Frontend | Backend
3. **Current Complexity**: Time/space complexity (e.g., O(n²))
4. **Impact**: Expected performance degradation (e.g., "10x slower for 1000 items")
5. **Problematic Code**: Code snippet showing the issue
6. **Optimized Code**: Improved version with explanation
7. **Improved Complexity**: New time/space complexity
8. **Benchmark**: Expected improvement (e.g., "5x faster", "50% less memory")
9. **Priority**: Critical | High | Medium | Low
10. **Trade-offs**: Any downsides to the optimization

## Example Analysis

```typescript
// ❌ PERFORMANCE ISSUE: O(n²) complexity
// Impact: 1000x slower for 1000 items
// Category: Algorithm - Nested Loops

function findDuplicates(arr: number[]): number[] {
  const duplicates: number[] = [];
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] === arr[j] && !duplicates.includes(arr[i])) {
        duplicates.push(arr[i]);
      }
    }
  }
  return duplicates;
}
// Time Complexity: O(n²)
// Space Complexity: O(n)

// ✅ OPTIMIZED: O(n) with Set
// Improvement: ~1000x faster for large arrays

function findDuplicates(arr: number[]): number[] {
  const seen = new Set<number>();
  const duplicates = new Set<number>();
  
  for (const num of arr) {
    if (seen.has(num)) {
      duplicates.add(num);
    } else {
      seen.add(num);
    }
  }
  
  return Array.from(duplicates);
}
// Time Complexity: O(n)
// Space Complexity: O(n)
// Trade-off: Slightly more memory for seen Set, but much faster

// Benchmark:
// Array size: 1,000   | Old: ~500ms  | New: ~0.5ms  (1000x faster)
// Array size: 10,000  | Old: ~50s    | New: ~5ms    (10000x faster)
```

## Common Performance Anti-Patterns

1. **Premature Optimization**: Profile first, then optimize
2. **Micro-optimizations**: Focus on algorithmic improvements first
3. **Ignoring Trade-offs**: Balance performance vs readability/maintainability
4. **Over-caching**: Cache invalidation is hard; cache only when beneficial
5. **Not Measuring**: Always benchmark before and after optimization