---
name: diagnose
description: Gedisciplineerde diagnose-loop voor lastige bugs en performance regressions. Reproduce -> minimise -> hypothesise -> instrument -> fix -> regression-test. Use when user says "diagnose this", "debug this", meldt een bug, zegt dat iets kapot is of een performance regression beschrijft.
---

# Diagnose

Een discipline voor lastige bugs. Sla fases alleen over als daar een expliciete reden voor is.

Gebruik tijdens codebase-exploratie de domain glossary van het project om een scherp model van de relevante modules te vormen, en check ADR's in het gebied dat je aanraakt.

## Phase 1 — Bouw een feedback loop

**Dit is de skill.** Alles daarna is grotendeels mechanisch. Als je een snelle, deterministische, agent-runnable pass/fail-signal voor de bug hebt, vind je de oorzaak. Bisection, hypothese-testen en instrumentatie consumeren alleen maar dat signaal. Zonder loop helpt staren naar code nauwelijks.

Steek hier disproportioneel veel energie in. **Wees agressief. Wees creatief. Geef niet op.**

### Manieren om zo'n loop te bouwen — probeer grofweg in deze volgorde

1. **Failing test** op het seam dat de bug raakt — unit, integration of e2e.
2. **Curl / HTTP-script** tegen een draaiende dev server.
3. **CLI-invocation** met fixture input en diff tegen known-good output.
4. **Headless browser-script** (Playwright / Puppeteer) dat UI, DOM, console of network checkt.
5. **Replay a captured trace.** Sla een echte request, payload of eventlog op en speel die in isolatie af.
6. **Throwaway harness.** Start een minimale subset van het systeem op om precies het bugpad te raken.
7. **Property / fuzz loop.** Bij "soms verkeerde output": draai heel veel random inputs.
8. **Bisection harness.** Als de bug tussen twee bekende states ontstond, automatiseer de check zodat `git bisect run` mogelijk wordt.
9. **Differential loop.** Laat dezelfde input door oud versus nieuw, of config A versus config B lopen, en diff de outputs.
10. **HITL bash-script.** Laatste redmiddel. Als een mens moet klikken, structureer dat met een script zodat de uitkomst terug de loop in kan.

De juiste feedback loop bouwen is al 90% van de bug oplossen.

### Itereer op de loop zelf

Behandel de loop als een product. Vraag zodra je er een hebt:

- Kan hij sneller? (Cache setup, skip irrelevante init, maak de scope smaller.)
- Kan het signaal scherper? (Assert op het concrete symptoom, niet alleen op "crashte niet".)
- Kan hij deterministischer? (Pin tijd, seed RNG, isoleer filesystem, freeze network.)

Een flakey loop van 30 seconden is amper beter dan niets. Een deterministische loop van 2 seconden is een debugging-superkracht.

### Non-deterministic bugs

Het doel is niet direct een perfecte repro, maar een **hogere reproduction rate**. Loop de trigger honderd keer, paralleliseer, voeg stress toe, versmal timing windows, injecteer sleeps. Een bug die 50% reprot is debugbaar; 1% niet.

### Als je echt geen loop kunt bouwen

Stop en zeg dat expliciet. Noem wat je hebt geprobeerd. Vraag de gebruiker dan om: (a) toegang tot de omgeving waar het reproduceert, (b) een artifact zoals HAR, logdump, core dump of screen recording, of (c) toestemming voor tijdelijke production-instrumentation. **Ga niet hypotheseren zonder loop.**

Ga niet naar Phase 2 voordat je een loop hebt waar je in gelooft.

## Phase 2 — Reproduce

Draai de loop. Kijk de bug opduiken.

Bevestig:

- [ ] De loop produceert precies het failure mode dat de **user** beschreef, niet een buurprobleem
- [ ] De failure is reproduceerbaar over meerdere runs, of vaak genoeg voor debugging
- [ ] Het exacte symptoom is vastgelegd voor latere verificatie

Ga niet verder tot de bug reproduceert.

## Phase 3 — Hypothesise

Genereer **3-5 gerankte hypotheses** voordat je er één test. Eén enkele hypothese is meestal anchoring op de eerste plausibele gedachte.

Elke hypothese moet **falsifiable** zijn: noem de voorspelling die eruit volgt.

> Format: "If <X> de oorzaak is, dan zal <Y veranderen> de bug laten verdwijnen / <Z veranderen> de bug verergeren."

Kun je die voorspelling niet formuleren, dan is het geen hypothese maar een vibe.

**Laat de gerankte lijst aan de gebruiker zien voordat je gaat testen.** Domeinkennis her-rangt hypotheses vaak meteen. Blokkeer er niet op als de gebruiker AFK is.

## Phase 4 — Instrument

Elke probe moet naar een specifieke voorspelling uit Phase 3 wijzen. **Verander één variabele tegelijk.**

Tool-voorkeur:

1. **Debugger / REPL-inspectie** als de omgeving dat ondersteunt
2. **Targeted logs** op de grenzen die hypotheses uit elkaar trekken
3. Nooit "log alles en grep later"

**Tag elke debuglog** met een unieke prefix, bijvoorbeeld `[DEBUG-a4f2]`. Cleanup aan het eind wordt dan één grep.

**Perf branch.** Bij performance regressions zijn logs meestal de verkeerde tool. Meet eerst een baseline, profile of check query plans. Eerst meten, dan fixen.

## Phase 5 — Fix + regression test

Schrijf de regression test **voor de fix** - maar alleen als er een **correct seam** voor bestaat.

Een correct seam is een seam waar de test het echte bugpatroon via de call site raakt. Als het enige seam te oppervlakkig is, geeft die regression test valse zekerheid.

**Bestaat er geen correct seam, dan is dat zelf een finding.** Noteer het. De codebase-architectuur verhindert dan dat de bug goed wordt vastgezet.

Als een correct seam bestaat:

1. Zet de geminimaliseerde repro om in een failing test op dat seam.
2. Kijk hem falen.
3. Pas de fix toe.
4. Kijk hem slagen.
5. Draai de Phase 1 loop opnieuw op het oorspronkelijke scenario.

## Phase 6 — Cleanup + post-mortem

Vereist voordat je klaar bent:

- [ ] De oorspronkelijke repro reproduceert niet meer
- [ ] De regression test slaagt, of het ontbreken van een seam is gedocumenteerd
- [ ] Alle `[DEBUG-...]`-instrumentatie is verwijderd
- [ ] Throwaway prototypes zijn verwijderd of duidelijk gemarkeerd
- [ ] De juiste hypothese staat in commit- of PR-tekst zodat de volgende debugger leert

Vraag daarna: wat had deze bug kunnen voorkomen? Als het antwoord een architectuurverbetering is, draag dan pas **na** de fix over naar `/improve-codebase-architecture`.