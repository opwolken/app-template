---
name: new-entity
description: Scaffold een nieuwe CRUD entity inclusief schema, service, hooks, pages, nav, rules en indexes.
agent: entity-builder
---

Gebruik [../skills/new-entity/SKILL.md](../skills/new-entity/SKILL.md) als workflow.

Input van de gebruiker: ${input:request:Beschrijf de entity, velden en eventuele taxonomieen}

Als informatie ontbreekt, vraag eerst om:
- entity-naam in singular lowercase Engels
- belangrijkste velden
- gekoppelde taxonomieen
- eventuele owner/per-document permissies