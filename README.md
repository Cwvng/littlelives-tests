## Installation

```bash
npm install
```

---

## Running Tests

```bash
npm test
```

---

## Design Decisions

- `processPayment` returns a new `updatedInvoice` instead of mutating the original invoice, safely tracking payment history

- All monetary values are rounded to 2 decimal places using `parseFloat(value.toFixed(2))` to reduce floating-point precision issues.

- Overpayments are allowed. If the payment exceeds the outstanding amount: `outstandingAmount` becomes negative and status changes to `OVERPAID`

- Input validation is handled via `class-validator` in DTOs, separate from business logic. Business rule violations are handled explicitly with clear error messages.

- Payments are distributed proportionally using: `(itemTotal / invoiceTotal) × paymentAmount`. The last item absorbs any rounding difference to ensure the allocated total always matches the payment amount.

## Known Limitations

- No persistence — all state is in-memory
- No refund or payment reversal support
- `generateId()` uses `Math.random()` — replace with a UUID library in production
- No concurrency handling, can use mutex in real production
- Only two payment methods supported: `cash` and `bank_transfer`
