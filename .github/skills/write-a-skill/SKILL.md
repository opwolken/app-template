---
name: write-a-skill
description: Maak nieuwe agent skills met goede structuur, progressive disclosure en gebundelde resources. Use when user wants to create, write, or build a new skill for this repo.
---

# Writing Skills

## Process

1. **Gather requirements** — vraag de gebruiker naar:
   - Welke taak of welk domein de skill afdekt
   - Welke use cases ondersteund moeten worden
   - Of er executable scripts nodig zijn of alleen instructies
   - Welke referentiematerialen moeten worden meegeleverd

2. **Draft the skill** — maak:
   - `SKILL.md` met beknopte instructies
   - Extra reference files als de inhoud te groot of te specialistisch wordt
   - Utility scripts alleen als deterministische operaties nodig zijn

3. **Review with user** — laat het concept zien en vraag:
   - Dekt dit de use cases?
   - Mist er iets of is iets onduidelijk?
   - Moet een sectie meer of juist minder detail krijgen?

## Skill Structure

```text
skill-name/
|- SKILL.md
|- REFERENCE.md
|- EXAMPLES.md
`- scripts/
   `- helper.js
```

## SKILL.md Template

```md
---
name: skill-name
description: Brief description of capability. Use when [specific triggers].
---

# Skill Name

## Quick start

[Minimal working example]

## Workflows

[Step-by-step processes with checklists for complex tasks]

## Advanced features

[Link to separate files: See [REFERENCE.md](REFERENCE.md)]
```

## Description Requirements

De description is **de discovery surface** voor de agent. Daaruit moet duidelijk worden:

1. Welke capability de skill biedt
2. Wanneer of waarom de skill moet triggeren

Format:

- Max 1024 tekens
- Schrijf in derde persoon of neutrale imperatieve stijl
- Eerste zin: wat de skill doet
- Tweede zin: "Use when ..." met concrete triggers

**Good example:**

```text
Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when user mentions PDFs, forms, or document extraction.
```

**Bad example:**

```text
Helps with documents.
```

## When to Add Scripts

Voeg scripts toe wanneer:

- De operatie deterministisch is
- Dezelfde code anders steeds opnieuw gegenereerd zou worden
- Foutafhandeling expliciet moet zijn

Scripts besparen tokens en verhogen betrouwbaarheid.

## When to Split Files

Splits op als:

- `SKILL.md` boven de 100 regels uitkomt
- De inhoud duidelijk verschillende domeinen heeft
- Geavanceerde features zelden nodig zijn

## Review Checklist

Controleer na het opstellen:

- [ ] Description bevat concrete triggers via `Use when...`
- [ ] `SKILL.md` blijft compact
- [ ] Geen tijdsgevoelige informatie
- [ ] Terminologie is consistent
- [ ] Concrete voorbeelden aanwezig waar nuttig
- [ ] Referenties blijven één niveau diep