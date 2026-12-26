# Contributing to CanteenOS v5.0 (Atelier Edition)

Thank you for contributing to **CanteenOS** under **Runtime Slayers**!

## Development Workflow
1. Fork or branch from `main`.
2. Keep all core kernel modules under `src/core/` pure, deterministic, and zero-dependency.
3. Run the full test suite and syntax checks before opening a PR:
   ```bash
   node --test tests/*.test.mjs
   node scripts/run_benchmarks.mjs
   ```
4. Ensure any new UI colors adhere to our verified **WCAG 2.1 AAA** tokens in `styles/palette-tokens.css`.
5. Update `api/openapi.yaml` and `api/postman_collection.json` when adding or modifying `/api/v1/*` endpoints.

## Pull Request Checklist
- [ ] All `node --test tests/*.test.mjs` tests pass (`17/17+`)
- [ ] No hardcoded secrets, API keys, or `.db` runtime files committed
- [ ] Documentation and Mermaid diagrams remain valid on GitHub
