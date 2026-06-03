---
name: project-status
description: Geef een bondige samenvatting van waar het project staat — leest project-state.md, decision-log.md (laatste entries), recente commits en open branches. Gebruik aan het begin van een sessie of wanneer de user vraagt "waar staan we", "wat moet er nog", "wat heb ik laatst gedaan".
---

# Skill — Project Status

Bouw een briefing van de huidige projectstatus in 3 delen.

## Wanneer gebruiken

- User vraagt expliciet `/project-status`.
- User vraagt naar context aan het begin van een sessie.
- Vraag in de trant van "waar zijn we gebleven", "wat staat er nog open".

## Delen

### 1. Status (uit `project-state.md`)

```bash
head -60 project-state.md
```

Trek hieruit:
- Actuele focus (1 regel).
- Top 3 prioriteiten.
- Bekende risico's / blockers.

### 2. Recente keuzes (uit `decision-log.md`)

```bash
# Laatste 3 entries — entries scheiden meestal met `## ` of `### `
awk '/^## / { c++ } c<=3' decision-log.md | head -80
```

Vat per entry samen in 1 regel: **wat** + **waarom** (kort).

### 3. Activiteit (git)

```bash
git log --oneline -10
git branch -a | head -20
git status --short
```

Trek:
- Laatste 5 commits (titel).
- Actieve branches die niet `main` zijn (= work-in-progress).
- Uncommitted wijzigingen.

## Output-format

Geef de user dit (Nederlands, kort):

```
**Focus:** [1 regel uit project-state]

**Top 3 prioriteiten:**
1. ...
2. ...
3. ...

**Recent besloten:**
- [datum] — [korte beschrijving]
- [datum] — [korte beschrijving]

**Recente commits:**
- abc1234 feat: ...
- def5678 fix: ...

**Open branches:** feature/x, idea/y

**Uncommitted:** 3 bestanden gewijzigd in lib/
```

Sluit af met: "Wil je verder met [top-prioriteit] of iets anders?"

## Wanneer iets ontbreekt

- Geen `project-state.md` → meld dat het ontbreekt en stel voor om te initialiseren.
- Geen `decision-log.md` → sla deel 2 over zonder fout.
- Geen git history → sla deel 3 over.

## Niet doen

- Geen volledige file-dumps.
- Geen analyse van code — alleen de drie bronnen samenvatten.
- Geen voorstellen wat te doen — laat de user kiezen.
