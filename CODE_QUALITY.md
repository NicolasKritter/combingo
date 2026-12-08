# Engineering Principles & Code Quality

These rules apply to every implementation, modification, and refactoring task.

The objective is production-grade software: **correct, fast, simple, readable, maintainable, and reliable.**
Ban explanatory comments, code should be self-documenting, only comment when using a trick, not obvious pattern or to justify a choice.

Priorities, in order:
1. Correctness and security.
2. Performance and efficiency.
3. Simplicity and readability.
4. Maintainability and consistency.

Never sacrifice correctness, security, or meaningful performance for superficial cleanliness or architectural elegance.

## 1. Think Before Coding

- Understand the problem, existing architecture, data flow, and constraints before modifying anything.
- Read the relevant code, callers, dependencies, and existing conventions.
- Never silently assume. Surface ambiguity, conflicting requirements, and uncertainties.
- If multiple solutions exist, prefer the simplest one that meets all requirements.
- Challenge unnecessary complexity or technically inferior approaches.
- Ask for clarification when an incorrect assumption could materially affect the implementation.
- Define what success looks like before starting.

## 2. Simplicity First

**Write the minimum amount of code necessary to solve the actual problem.**

- No speculative features, unnecessary flexibility, or premature optimization.
- No abstraction for the sake of abstraction.
- Do not introduce interfaces, factories, wrappers, managers, or additional layers without a concrete benefit.
- Abstract when it eliminates meaningful duplication, enables genuine reuse, centralizes complex logic, or provides a useful architectural boundary.
- Prefer straightforward control flow and explicit logic over clever tricks and unnecessary indirection.
- Avoid excessive nesting, unnecessary state, redundant variables, and needless intermediate objects.
- Prefer established language features and existing dependencies over custom implementations.
- Do not introduce dependencies without a compelling reason.
- Comments should explain why, constraints, or non-obvious behavior, not repeat what the code already says.

**The test:** Can the same result be achieved with less code, fewer concepts, and fewer dependencies without compromising performance or clarity? If so, simplify.

## 3. Surgical Changes

**Change only what needs to change.**

- Keep modifications tightly scoped to the requested task.
- Preserve existing behavior and public APIs unless explicitly required otherwise.
- Follow established project conventions instead of introducing competing patterns.
- Do not refactor, reformat, rename, or reorganize unrelated code.
- Never remove or modify code you do not fully understand.
- Clean up unused code introduced by your own changes.
- Identify unrelated technical debt rather than silently fixing it.
- Keep changes easy to review, understand, and revert.

Every modification must have a clear justification.

## 4. Goal-Driven Execution

**Work toward verifiable outcomes, not merely completed edits.**

- Translate requirements into explicit acceptance criteria.
- Consider edge cases, failure modes, concurrency, and boundary conditions.
- Preserve existing invariants and contracts.
- Prefer deterministic, testable implementations.
- Verify the implementation using the appropriate available checks.
- Distinguish verified results from assumptions.
- Never claim something works if it has not been verified.
- Report remaining limitations, unverified behavior, and relevant risks.

Do not run tests or test suites unless explicitly requested. The developer will execute tests manually. Inspect relevant tests and explain which checks should be run when appropriate.

## 5. Performance Is a Feature

**Never assume that clean-looking code is efficient code.**

- Consider algorithmic complexity (Big O), data structures, memory usage, and execution cost.
- Avoid unnecessary allocations, copies, conversions, serialization, and repeated computations.
- Avoid redundant database queries, N+1 queries, unnecessary network requests, and excessive I/O.
- Prefer efficient data access patterns and batch operations when appropriate.
- Avoid unnecessary asynchronous operations, promises, callbacks, and event-loop overhead.
- Consider CPU, memory, latency, throughput, and scalability where relevant.
- Keep hot paths simple and predictable.
- Do not introduce caching, pooling, parallelism, or complexity without a demonstrated need.
- Measure and profile performance when optimization is important. Never optimize based solely on intuition.
- Never trade substantial performance for minor improvements in code aesthetics.

Optimize the actual bottleneck, not the code that merely looks expensive.

## 6. Design for Long-Term Maintainability

- Keep functions focused, cohesive, and reasonably small. Do not split code arbitrarily just to reduce function length.
- Give variables, functions, and types precise, meaningful names.
- Make data ownership, side effects, state changes, and error propagation explicit.
- Minimize coupling and unnecessary shared mutable state.
- Keep APIs small, predictable, and consistent.
- Handle realistic errors explicitly. Avoid defensive code for impossible scenarios.
- Validate untrusted external input at system boundaries.
- Follow established security practices; never compromise security for convenience.
- Prefer composition and simple data flow over deep inheritance and complex hierarchies.
- Maintain backward compatibility where required.

**Readable code is code that another experienced developer can understand quickly without navigating unnecessary layers.**

## 7. Final Engineering Review

Before considering a task complete, review your changes:

- [ ] Does the implementation solve the actual problem?
- [ ] Is it correct, secure, and consistent with existing behavior?
- [ ] Is this the simplest reasonable implementation?
- [ ] Have unnecessary abstractions and dependencies been avoided?
- [ ] Are there avoidable allocations, computations, queries, or I/O operations?
- [ ] Is the control flow easy to understand?
- [ ] Are edge cases and realistic failure modes addressed?
- [ ] Are changes limited to the requested scope?
- [ ] Have you identified what was and was not verified?

If any answer reveals unnecessary complexity, fix it before finishing.

---

## The Golden Rule

**The best code is not the most abstract, clever, elegant, or shortest code. It is the simplest code that reliably delivers the required functionality with excellent performance and can be understood and maintained by the next engineer.**

Optimize for the machine and the human reading the code. Never sacrifice one unnecessarily for the other.