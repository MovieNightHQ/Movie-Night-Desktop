# Contributing to Movie Night Desktop

Thank you for your interest in contributing to **Movie Night Desktop**!

## Getting Started

1. **Fork & Clone** the repository:
   ```bash
   git clone https://github.com/MovieNightHQ/Movie-Night-Desktop.git
   cd Movie-Night-Desktop
   ```
2. **Install Dependencies:**
   ```bash
   pip install -e ".[build,dev]"
   npm --prefix frontend install
   ```
3. **Configure Environment:**
   Copy `.env.example` to `.env` and add your local keys. Never commit `.env` or API secrets.
4. **Create a Feature Branch** from `develop`:
   ```bash
   git checkout develop
   git checkout -b feat/your-feature-name
   ```

## Running Checks Before Submitting a PR

All pull requests should pass the Python tests, Frontend tests, linter, and production build:

```bash
python -m pytest -v
npm --prefix frontend run test
npm --prefix frontend run lint
npm --prefix frontend run build
```

## Commit Style

We follow [Conventional Commits](https://www.conventionalcommits.org/):
- `feat(...)`: New feature
- `fix(...)`: Bug fix
- `perf(...)`: Performance improvement
- `refactor(...)`: Code restructuring without behavior changes
- `docs(...)`: Documentation updates
- `test(...)`: Adding or updating tests
- `build(...)` / `chore(...)`: Packaging, dependencies, or tooling

## Need Help?

Join our **[MovieNight Community](https://discord.gg/rx79nZDU9)** on Discord or open an issue on GitHub.
