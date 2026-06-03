---
name: new-cloud-function
description: Scaffold een nieuwe Cloud Function in Node.js of Python met het juiste trigger-type.
---

Gebruik [../skills/new-cloud-function/SKILL.md](../skills/new-cloud-function/SKILL.md) als workflow.

Input van de gebruiker: ${input:request:Beschrijf de function, trigger-type, codebase en secrets}

Bepaal of bevestig:
- trigger-type
- functienaam
- codebase nodejs of python
- region, standaard `europe-west4`
- secrets of externe dependencies