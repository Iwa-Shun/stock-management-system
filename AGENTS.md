<!-- SPECKIT START -->

For additional context about technologies to be used, project structure,
shell commands, and other important information, read the current plan
at specs/001-inventory-mvp/plan.md

<!-- SPECKIT END -->

## Package Management

- Use pnpm as the only package manager for this project.
- Do not use `npm install`, `npm run`, or `npx` for project dependency management or script execution.
- Do not create or commit `package-lock.json`.
- Use and commit `pnpm-lock.yaml`.
- Commit `.npmrc` as the project package-management policy.
- `.npmrc` must contain:
  - `save-exact=true`
  - `minimum-release-age=1440`
  - `engine-strict=true`

## Formatting

- Use Prettier as the project formatter.
- Tailwind CSS class ordering is handled by `prettier-plugin-tailwindcss`.
- Use `pnpm format` to apply formatting.
- Use `pnpm format:check` to verify formatting in CI or before review.
