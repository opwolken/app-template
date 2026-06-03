# Interface Design for Testability

Goede interfaces maken testen natuurlijk:

1. **Accepteer dependencies, maak ze niet intern aan**

   ```typescript
   // Testable
   function processOrder(order, paymentGateway) {}

   // Hard to test
   function processOrder(order) {
     const gateway = new StripeGateway();
   }
   ```

2. **Return resultaten, produceer niet alleen side effects**

   ```typescript
   // Testable
   function calculateDiscount(cart): Discount {}

   // Hard to test
   function applyDiscount(cart): void {
     cart.total -= discount;
   }
   ```

3. **Houd de surface area klein**

   - Minder methods = minder tests nodig
   - Minder params = simpelere testsetup