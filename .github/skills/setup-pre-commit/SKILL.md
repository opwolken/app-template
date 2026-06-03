---
name: setup-pre-commit
description: Zet Husky pre-commit hooks op met lint-staged (Prettier), type checking en tests in de huidige repo. Use when user wants to add pre-commit hooks, Husky wil instellen, lint-staged wil configureren, of commit-time formatting/typechecking/testing wil toevoegen.
---

# Setup Pre-Commit Hooks

## What This Sets Up

- **Husky** pre-commit hook
- **lint-staged** dat Prettier draait op alle staged files
- **Prettier** config, als die ontbreekt
- `typecheck` en `test` in de pre-commit hook, als deze scripts bestaan

## Steps

### 1. Detect package manager

Check op `package-lock.json` (npm), `pnpm-lock.yaml` (pnpm), `yarn.lock` (yarn) of `bun.lockb` (bun). Gebruik wat aanwezig is. Val terug op npm als het onduidelijk is.

### 2. Install dependencies

Installeer als devDependencies:

```text
husky lint-staged prettier
```

### 3. Initialize Husky

```bash
npx husky init
```

Dit maakt `.husky/` aan en voegt `prepare: "husky"` toe aan `package.json`.

### 4. Create `.husky/pre-commit`

Schrijf dit bestand, zonder shebang voor Husky v9+:

```text
npx lint-staged
npm run typecheck
npm run test
```

**Adaptatie:** vervang `npm` door de gedetecteerde package manager. Bestaan `typecheck` of `test` niet in `package.json`, laat die regels dan weg en noem dat expliciet.

### 5. Create `.lintstagedrc`

```json
{
  "*": "prettier --ignore-unknown --write"
}
```

### 6. Create `.prettierrc` (if missing)

Maak alleen aan als er nog geen Prettier-config bestaat. Gebruik deze defaults:

```json
{
  "useTabs": false,
  "tabWidth": 2,
  "printWidth": 80,
  "singleQuote": false,
  "trailingComma": "es5",
  "semi": true,
  "arrowParens": "always"
}
```

### 7. Verify

- [ ] `.husky/pre-commit` bestaat en is executable
- [ ] `.lintstagedrc` bestaat
- [ ] `prepare` script in `package.json` is `"husky"`
- [ ] Een Prettier-config bestaat
- [ ] `npx lint-staged` draait zonder setupfouten

### 8. Afronden

Vat samen welke bestanden zijn aangemaakt of aangepast. Stel een commit voor als logische volgende stap, maar commit alleen als de gebruiker daar expliciet om vraagt.

## Notes

- Husky v9+ heeft geen shebangs nodig in hookfiles
- `prettier --ignore-unknown` slaat onbekende bestandstypen over
- De hook draait eerst lint-staged en daarna de bredere `typecheck` en `test`