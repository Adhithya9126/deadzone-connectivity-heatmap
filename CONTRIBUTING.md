# Contributing to DeadZone

Thank you for your interest in contributing to **DeadZone**!

## Development Workflow

1. Fork the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Install dependencies inside `deadzone/`:
   ```bash
   cd deadzone
   npm install
   cp .env.example .env
   ```
3. Make your changes following the existing TypeScript, Tailwind CSS v4, and Cyberpunk HUD conventions documented in [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md).
4. Verify all checks pass before opening a pull request:
   ```bash
   npm run lint
   npm test
   npm run build
   ```

## Guidelines

- **No Secrets**: Never commit `.env` files or API tokens. Use `.env.example` for documentation.
- **Strict TypeScript**: Avoid `any`; place shared types in `deadzone/src/types/index.ts`.
- **Tests**: Add or update Vitest tests in `deadzone/src/test/` for new service logic or UI behavior.
- **Commit Messages**: Use clear, descriptive commit messages (e.g. `feat: add carrier filter toggle`, `fix: handle offline queue parse error`).
