# Contributing to opensig

## Branch Strategy

### Main Branches
- **`main`** — Production-ready code. All commits must pass CI.
- **`develop`** (optional) — Integration branch for features (if team grows).

### Feature Branches
- **Naming:** `feature/<short-description>` or `feat/<issue-id>-<description>`
- **Examples:**
  - `feature/raw-dataset-upload`
  - `feat/F-2.1-postgis-setup`

### Fix Branches
- **Naming:** `fix/<short-description>` or `bugfix/<issue-id>`
- **Examples:**
  - `fix/tile-cache-invalidation`
  - `bugfix/F-3.2-dsl-parser`

### Chore/Refactor Branches
- **Naming:** `chore/<description>` or `refactor/<description>`
- **Examples:**
  - `chore/update-dependencies`
  - `refactor/map-engine-types`

---

## Commit Message Convention

We follow **Conventional Commits** with a strict focus on the RAW/MAP/VIEW layers.

### Format
```
<type>(<scope>): <subject>

[optional body]

[optional footer]
```

### Types
- **feat:** New feature
- **fix:** Bug fix
- **refactor:** Code restructuring (no behavior change)
- **chore:** Maintenance (deps, config)
- **docs:** Documentation only
- **test:** Adding/updating tests
- **perf:** Performance improvements
- **style:** Code style (formatting, not visual UI)

### Scopes (Layer-Specific)
- **raw:** RAW layer (data ingestion, storage)
- **map:** MAP layer (cartography logic, definitions)
- **view:** VIEW layer (visualization, styles)
- **core:** Shared domain types (@opensig/core)
- **infra:** Infrastructure, CI/CD
- **ui:** User interface (admin, editors)

### Examples
```
feat(raw): add GeoJSON upload endpoint
fix(map): prevent style fields in MapDefinition
refactor(view): extract legend rendering logic
chore(infra): update PostgreSQL to 16
docs(core): clarify RawDataset versioning rules
test(map): add deterministic output validation
```

### Commit Rules
1. **One logical change per commit**
2. **Subject line:** Imperative mood, no period, max 72 chars
3. **Body:** Explain **why**, not **what** (code shows what)
4. **Footer:** Reference issues with `Closes #123` or `Refs #456`

---

## Pull Request Guidelines

### Before Opening a PR
- [ ] Code passes `npm run lint`
- [ ] Code passes `npm run format`
- [ ] Tests pass (`npm run test`)
- [ ] No RAW/MAP/VIEW boundary violations
- [ ] Update relevant documentation

### PR Title
Follow the same convention as commits:
```
feat(map): add SQL-based map definition engine
```

### PR Description Template
```markdown
## What
Brief description of the change.

## Why
Explain the motivation (feature request, bug, refactor).

## How
High-level implementation approach.

## Checklist
- [ ] Follows RAW/MAP/VIEW separation
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No breaking changes (or documented)

## Related Issues
Closes #123
```

### Review Process
- At least **1 approval** required (for now)
- CI must pass
- No unresolved conversations

---

## Code Style

### TypeScript
- Use **strict mode** (`tsconfig.json`)
- Prefer **explicit types** over `any`
- Use **functional patterns** where appropriate
- Avoid side effects in domain logic

### Formatting
- Prettier handles all formatting
- Run `npm run format` before committing
- Configure your editor to format on save

### Naming Conventions
- **Variables/Functions:** camelCase
- **Types/Interfaces:** PascalCase
- **Constants:** UPPER_SNAKE_CASE
- **Files:** kebab-case (e.g., `map-definition.ts`)

---

## Architecture Guardrails

### Critical Rule
> **RAW → MAP → VIEW**
> 
> Data flows unidirectionally. Never mutate upstream layers.

### Enforcement
- Use TypeScript types to prevent cross-layer contamination
- Runtime validators (Zod) enforce schema boundaries
- Code reviews must check for violations

### Examples of Violations
❌ **Bad:** Including `style` in `MapDefinition`
❌ **Bad:** VIEW agent directly accessing RAW tables
❌ **Bad:** MAP definition depending on another MAP's style

✅ **Good:** MAP reads from RAW, VIEW reads from MAP
✅ **Good:** Explicit dependency declarations
✅ **Good:** Immutable RAW datasets

---

## Testing Strategy

### Unit Tests
- Domain logic (types, validators)
- Pure functions
- Run: `npm run test`

### Integration Tests
- MAP determinism (same input → same output)
- RAW immutability enforcement
- Permission boundaries

### Regression Tests
- Use versioned test datasets
- Store in `tests/fixtures/`

---

## Release Process

### Versioning
- Follow **SemVer** (Semantic Versioning)
- `0.x.y` — Pre-release (breaking changes allowed)
- `1.x.y` — Stable (breaking changes only on major bump)

### Changelog
- Maintain `CHANGELOG.md`
- Auto-generate from Conventional Commits

---

## Questions?

If unsure about any convention:
1. Check existing code for patterns
2. Open a discussion issue
3. Refer to `specs.md` for architecture clarity

**Welcome to opensig! 🌍**
