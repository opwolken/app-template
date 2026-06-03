# When to Mock

Mock alleen op **system boundaries**:

- Externe API's (payment, email, etc.)
- Databases (soms - test DB heeft vaak de voorkeur)
- Tijd of randomness
- Filesystem (soms)

Mock niet:

- Je eigen classes of modules
- Interne collaborators
- Dingen die je zelf controleert

## Designing for Mockability

Ontwerp aan system boundaries interfaces die makkelijk te mocken zijn.

**1. Gebruik dependency injection**

Geef externe dependencies door in plaats van ze intern aan te maken:

```typescript
// Easy to mock
function processPayment(order, paymentClient) {
  return paymentClient.charge(order.total);
}

// Hard to mock
function processPayment(order) {
  const client = new StripeClient(process.env.STRIPE_KEY);
  return client.charge(order.total);
}
```

**2. Geef de voorkeur aan SDK-style interfaces boven generieke fetchers**

Maak specifieke functies voor externe operaties in plaats van één generieke functie met conditionele logica:

```typescript
// GOOD: elke functie is apart mockbaar
const api = {
  getUser: (id) => fetch(`/users/${id}`),
  getOrders: (userId) => fetch(`/users/${userId}/orders`),
  createOrder: (data) => fetch('/orders', { method: 'POST', body: data }),
};

// BAD: mocking vereist conditionele logica in de mock
const api = {
  fetch: (endpoint, options) => fetch(endpoint, options),
};
```

De SDK-aanpak betekent:

- Elke mock retourneert één specifieke shape
- Geen conditionele logica in testsetup
- Makkelijker te zien welke endpoints een test raakt
- Type safety per endpoint