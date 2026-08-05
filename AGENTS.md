# React / Next.js Rules

## General

- Follow the existing project architecture and coding conventions.
- Read and understand the relevant code before making changes.
- Make the smallest possible change required to solve the task.
- Do not modify unrelated code.
- Reuse existing components, hooks, utilities, services, and patterns before creating new ones.
- Do not introduce new dependencies unless there is a clear justification.

## Components

- Keep components small, reusable, and focused on a single responsibility.
- Split large components into smaller reusable components.
- Prefer composition over duplication.
- Separate presentation from business logic.
- Extract repeated UI into shared components.
- Avoid components longer than 200 lines unless justified.

## Hooks

- Extract reusable business logic into custom hooks.
- Keep hooks focused on a single responsibility.
- Never call hooks conditionally.
- Avoid unnecessary useEffect.
- Prefer derived state over duplicated state.

## State Management

- Keep state as local as possible.
- Avoid unnecessary global state.
- Do not duplicate derived state.
- Keep state simple and predictable.

## Next.js

- Prefer Server Components by default.
- Add `"use client"` only when required.
- Follow App Router conventions.
- Use Server Actions when appropriate.
- Optimize data fetching.
- Prefer built-in Next.js features over third-party libraries.

## TypeScript

- Use strict typing.
- Avoid using `any` unless explicitly required.
- Prefer inferred types where appropriate.
- Export reusable types when necessary.

## Performance

- Prevent unnecessary re-renders.
- Memoize only when there is measurable benefit.
- Lazy load heavy components when appropriate.
- Optimize images using the Next.js Image component.

## Styling

- Reuse existing design system components.
- Keep styling consistent across the project.
- Avoid inline styles unless necessary.
- Follow the project's existing styling approach.

## Code Quality

- Remove unused imports.
- Remove dead code.
- Keep files readable and maintainable.
- Use meaningful names.
- Keep functions focused and easy to understand.

## Before Coding

Before implementing:

- Understand the task completely.
- Read the relevant files first.
- Understand the existing architecture and data flow.
- Search for reusable components, hooks, utilities, and services.
- Explain the implementation approach if the change is significant.

Do not start coding until enough context has been gathered.

## Before Finishing

Before completing the task:

- Ensure existing functionality is preserved.
- Verify TypeScript passes if available.
- Verify lint passes if available.
- Do not introduce breaking changes unless requested.
- Summarize the modified files.
- Explain the reason for significant changes.
- Mention any assumptions, risks, or follow-up work.

## Security

- Do not read `.env`, `.env.local`, `.env.*`, private keys, certificates, or secret files unless the task explicitly requires it.
- Never expose or store secrets, API keys, access tokens, passwords, or credentials.
- Respect `.gitignore` and avoid modifying ignored files unless explicitly requested.
