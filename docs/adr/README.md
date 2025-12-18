# Architecture Decision Records (ADR)

This directory contains Architecture Decision Records (ADRs) for the opensig project.

## What is an ADR?

An ADR documents a significant architectural decision along with its context, rationale, and consequences. ADRs help maintain institutional knowledge and explain **why** certain choices were made.

## When to Write an ADR

Create an ADR when:
- A decision affects the RAW → MAP → VIEW architecture
- A choice impacts multiple packages or layers
- Alternatives were seriously considered
- The decision has long-term implications
- Future contributors would benefit from understanding the reasoning

## Template

Use [`TEMPLATE.md`](./TEMPLATE.md) for all new ADRs.

## Naming Convention

```
ADR-NNN-short-title.md
```

Examples:
- `ADR-001-separate-raw-map-view.md`
- `ADR-002-use-postgis-for-storage.md`
- `ADR-003-zod-for-validation.md`

## Status Workflow

```
Proposed → Accepted → [Deprecated | Superseded]
```

- **Proposed:** Under discussion
- **Accepted:** Decision is final and implemented
- **Deprecated:** No longer recommended but not replaced
- **Superseded:** Replaced by a newer ADR

## Index of ADRs

<!-- Keep this list updated -->

| ADR | Title | Status | Date |
|-----|-------|--------|------|
| [000](TEMPLATE.md) | Template | - | - |

---

## Guiding Principle

> If a decision affects architectural invariants (RAW → MAP → VIEW),
> it **requires** an ADR before implementation.
