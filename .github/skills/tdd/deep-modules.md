# Deep Modules

Uit "A Philosophy of Software Design":

**Deep module** = kleine interface + veel implementatie

```text
┌─────────────────────┐
│   Small Interface   │  <- Weinig methods, simpele params
├─────────────────────┤
│                     │
│                     │
│  Deep Implementation│  <- Complexe logica verborgen
│                     │
│                     │
└─────────────────────┘
```

**Shallow module** = grote interface + weinig implementatie (vermijden)

```text
┌─────────────────────────────────┐
│       Large Interface           │  <- Veel methods, complexe params
├─────────────────────────────────┤
│  Thin Implementation            │  <- Vooral doorgeven
└─────────────────────────────────┘
```

Vraag jezelf bij interface-ontwerp af:

- Kan ik het aantal methods verminderen?
- Kan ik de parameters simpeler maken?
- Kan ik meer complexiteit intern verbergen?