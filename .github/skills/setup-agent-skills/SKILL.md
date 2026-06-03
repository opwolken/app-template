---
name: setup-agent-skills
description: Zet repo-configuratie op voor de geimporteerde engineering skills via `docs/agents/` en een `## Agent skills` samenvatting in `AGENTS.md` of `.github/copilot-instructions.md`. Use when `to-issues`, `to-prd`, `triage`, `diagnose`, `tdd`, `improve-codebase-architecture` of `zoom-out` context missen over issue tracker, triage labels of domain docs.
disable-model-invocation: true
---

# Setup Agent Skills

Scaffold de repo-configuratie die de geimporteerde engineering skills verwachten:

- **Issue tracker** — waar issues en PRD's leven
- **Triage labels** — welke labelstrings bij de vijf canonieke triage-rollen horen
- **Domain docs** — waar `CONTEXT.md`, ADR's en andere projectcontext gelezen moeten worden

Dit is een prompt-gedreven skill, geen deterministisch script. Verken eerst wat er al bestaat, leg bevindingen voor, bevestig keuzes met de gebruiker en schrijf pas daarna weg.

## Proces

### 1. Verkennen

Breng de huidige repo in kaart. Lees wat er al bestaat en neem niets aan:

- `git remote -v` en `.git/config` — is dit een GitHub- of GitLab-repo, of nog niet gekoppeld?
- `AGENTS.md` en `.github/copilot-instructions.md` — bestaat er al een `## Agent skills`-sectie?
- `CONTEXT.md` en `CONTEXT-MAP.md` in de repo-root
- `docs/adr/` en eventuele `src/*/docs/adr/`-mappen
- `docs/agents/` — bestaat output van een eerdere setup al?
- `.scratch/` — teken dat een lokale markdown issue-tracker conventie al bestaat

### 2. Bevindingen tonen en keuzes ophalen

Vat samen wat aanwezig is en wat ontbreekt. Loop daarna de drie beslissingen **een voor een** langs. Presenteer steeds eerst een korte uitleg, vraag om antwoord en ga dan pas naar de volgende sectie.

Ga ervan uit dat de gebruiker de termen niet automatisch kent. Leg kort uit wat het is, waarom de skills dit nodig hebben en wat er verandert per keuze.

**Sectie A — Issue tracker.**

> Uitleg: de issue tracker is de plek waar deze repo werkitems bewaart. Skills als `to-issues`, `triage` en `to-prd` lezen en schrijven daar. Ze moeten weten of ze `gh issue create`, `glab issue create`, een markdown-bestand onder `.scratch/`, of een andere workflow moeten gebruiken.

Default-houding:

- Als een `git remote` naar GitHub wijst, stel GitHub voor.
- Als een `git remote` naar GitLab wijst, stel GitLab voor.
- Als er geen bruikbare remote is, stel local markdown voor.

Keuzes:

- **GitHub** — issues leven in GitHub Issues en de skill gebruikt `gh`
- **GitLab** — issues leven in GitLab Issues en de skill gebruikt `glab`
- **Local markdown** — issues leven als markdownbestanden onder `.scratch/<feature>/`
- **Other** — laat de gebruiker de workflow in een korte paragraaf beschrijven en leg die letterlijk vast

**Sectie B — Triage label vocabulary.**

> Uitleg: de `triage`-skill beweegt issues door een kleine state machine. Daarvoor moet hij labels gebruiken die echt in deze repo of tracker bestaan. Als hier al andere labelnamen worden gebruikt, map die dan zodat de skill geen duplicaten verzint.

De vijf canonieke rollen:

- `needs-triage` — maintainer moet evalueren
- `needs-info` — wacht op extra info van reporter
- `ready-for-agent` — volledig gespecificeerd en AFK-ready
- `ready-for-human` — vereist menselijke implementatie of beoordeling
- `wontfix` — wordt niet uitgevoerd

Default: de labelstring is gelijk aan de canonieke rolnaam.

**Sectie C — Domain docs.**

> Uitleg: skills als `diagnose`, `tdd` en `improve-codebase-architecture` gebruiken domain docs om consistente taal en eerdere besluiten te volgen. Ze moeten weten of deze repo een globale context heeft of meerdere contexten.

Bevestig de layout:

- **Single-context** — een `CONTEXT.md` en optioneel `docs/adr/` op rootniveau
- **Multi-context** — een `CONTEXT-MAP.md` op rootniveau dat naar context-specifieke `CONTEXT.md`-bestanden verwijst

### 3. Bevestigen en redigeren

Laat een concept zien van:

- de `## Agent skills`-samenvatting voor `AGENTS.md`
- eventueel een korte spiegeling voor `.github/copilot-instructions.md`
- de inhoud van `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md` en `docs/agents/domain.md`

Laat de gebruiker bijsturen voordat je schrijft.

### 4. Wegschrijven

**Kies de te bewerken bestanden zo:**

- Als `AGENTS.md` bestaat, werk die bij.
- Als `.github/copilot-instructions.md` bestaat, werk daar ook een korte samenvatting bij zodat Copilot de context sneller ziet.
- Werk `CLAUDE.md` alleen bij als de gebruiker expliciet compatibiliteit wil spiegelen.
- Bestaat geen van beide canonieke Copilot-bestanden, vraag dan welke locatie de gebruiker wil aanmaken.

Als er al een `## Agent skills`-blok bestaat, werk het in-place bij in plaats van een duplicaat toe te voegen.

Gebruik dit blok als basis voor `AGENTS.md`:

```markdown
## Agent skills

### Issue tracker

[eenregelige samenvatting]. Zie `docs/agents/issue-tracker.md`.

### Triage labels

[eenregelige samenvatting]. Zie `docs/agents/triage-labels.md`.

### Domain docs

[eenregelige samenvatting]. Zie `docs/agents/domain.md`.
```

Schrijf daarna de docs onder `docs/agents/` met behulp van de seed templates in deze skillmap:

- [issue-tracker-github.md](./issue-tracker-github.md)
- [issue-tracker-gitlab.md](./issue-tracker-gitlab.md)
- [issue-tracker-local.md](./issue-tracker-local.md)
- [triage-labels.md](./triage-labels.md)
- [domain.md](./domain.md)

Voor `Other` schrijf je `docs/agents/issue-tracker.md` op basis van de beschrijving van de gebruiker in plaats van een template te kopieren.

### 5. Klaar

Meld welke engineering skills nu uit `docs/agents/*.md` lezen. Noem ook dat deze docs later direct bewerkt mogen worden en dat opnieuw draaien van deze skill alleen nodig is bij een trackerwissel of een volledige reset van de setup.