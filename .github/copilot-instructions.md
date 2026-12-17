# Project Instructions

## Context

Financial products management application for a Senior Angular technical assessment.

## Technology stack

- Angular 22.1.0
- TypeScript
- Standalone Components
- Signals and Signal Forms
- RxJS
- SCSS
- Vitest
- ESLint and Prettier

## Development standards

- Follow official Angular documentation and best practices.
- Apply Clean Code, SOLID, KISS, DRY and YAGNI.
- Organize the application by business features.
- Prefer composition over inheritance.
- Use strict TypeScript and avoid any.
- Prefer computed signals for derived state.
- Use RxJS when appropriate for asynchronous operations.
- Use modern Angular template syntax.
- Avoid unnecessary abstractions and dependencies.

## Technical assessment

- Implement requirements F1 through F6.
- Do not use CSS frameworks or prebuilt UI components.
- Use semantic HTML, SCSS, CSS Grid and Flexbox.
- Follow the provided UI designs.
- Implement responsive layouts and accessible components.
- Handle loading, empty and error states.
- Preserve the documented REST API contract.
- Use a consistent authorId for CRUD requests.
- Handle HTTP 206 validation responses as business errors.

## Unit Testing

- Use Vitest and Angular TestBed.
- Follow the Arrange, Act, Assert (AAA) pattern.
- Use descriptive test names in English.
- Test public behavior instead of private implementation details.
- Use vi.fn, vi.spyOn and typed mocks.
- Use provideHttpClient and provideHttpClientTesting for HTTP tests.
- Use HttpTestingController to verify HTTP contracts.
- Use componentRef.setInput for Signal Inputs.
- Prefer async/await and fixture.whenStable when appropriate.
- Use deterministic dates and restore fake timers after each test.
- Cover success, error, boundary and asynchronous scenarios.
- Never execute real HTTP requests.
- Never use any or weaken TypeScript and ESLint rules.
- Keep spec files next to their source files.
- Do not modify production code solely to increase coverage.
- Target at least 80% coverage, prioritizing meaningful assertions.
- Verify Angular and Vitest API signatures against the installed versions.

## Workflow

- Implement only the requested functionality.
- Ask before introducing new dependencies.
- Verify Angular APIs using official documentation.
- Run lint, tests and build after implementation.
- Communicate in Spanish.
- Use English for source code identifiers.
