# Paradisio — The Cascading Mechanistic Seed Engine

Project: Paradisio
Status: Approved

## Purpose

Define how Paradisio generates its world, its people and its ambience
deterministically — and how it adapts that generation to any device without
changing the layout.

Every module should read seeds from here rather than calling
`Math.random()` directly.

---

## 1. Why Seeds

A seeded world has three properties that matter:

1. **Reproducible** — the same seed produces the same Paradisio, every time,
   on every device.
2. **Shareable** — a root seed is a tiny code that lets another player visit
   "your island".
3. **Debuggable** — a bug report can include the seed, and the exact world
   can be rebuilt.

This is already used in smaller ways: `mulberry32(20261226)` in `createNeon`
and `createCruiseShips`, and the deterministic shuffle in `createBuildings`.

The Seed Engine formalises it.

---

## 2. The Four Layers

### Layer 1 — Root Seed

One number in `cockpit.js`:

```js
seeds: {
  root: 20261226,
  ...
}