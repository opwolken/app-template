# Good and Bad Tests

## Good Tests

**Integration-style**: test via echte interfaces, niet via mocks van interne delen.

```typescript
// GOOD: test observable behavior
test("user can checkout with valid cart", async () => {
  const cart = createCart();
  cart.add(product);
  const result = await checkout(cart, paymentMethod);
  expect(result.status).toBe("confirmed");
});
```

Kenmerken:

- Test gedrag waar users of callers om geven
- Gebruikt alleen de public API
- Overleeft interne refactors
- Beschrijft WHAT, niet HOW
- Eén logische assertion per test

## Bad Tests

**Implementation-detail tests**: gekoppeld aan interne structuur.

```typescript
// BAD: test implementatiedetails
test("checkout calls paymentService.process", async () => {
  const mockPayment = jest.mock(paymentService);
  await checkout(cart, payment);
  expect(mockPayment.process).toHaveBeenCalledWith(cart.total);
});
```

Rode vlaggen:

- Interne collaborators mocken
- Private methods testen
- Asserties op call counts of call order
- Test breekt bij refactor zonder gedragsverandering
- Testnaam beschrijft HOW in plaats van WHAT
- Verifiëren via externe achterdeuren in plaats van via de interface

```typescript
// BAD: omzeilt interface voor verificatie
test("createUser saves to database", async () => {
  await createUser({ name: "Alice" });
  const row = await db.query("SELECT * FROM users WHERE name = ?", ["Alice"]);
  expect(row).toBeDefined();
});

// GOOD: verifieert via de interface
test("createUser makes user retrievable", async () => {
  const user = await createUser({ name: "Alice" });
  const retrieved = await getUser(user.id);
  expect(retrieved.name).toBe("Alice");
});
```