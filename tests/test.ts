import * as fs from "fs";
import * as path from "path";
import "reflect-metadata";
import { calculateInvoiceTotal, generateReceipt, processPayment } from "../src";
import { ErrorMessage, InvoiceStatus, PaymentMethod } from "../src/enum";
import { Invoice, InvoiceItem } from "../src/interface";

const testcasesPath = path.resolve(__dirname, "data", "testcases.json");
const testcases = JSON.parse(fs.readFileSync(testcasesPath, "utf-8"));

function parseInvoiceStatus(status: string): InvoiceStatus {
  return InvoiceStatus[status as keyof typeof InvoiceStatus];
}

function parsePaymentMethod(method: string): PaymentMethod {
  return PaymentMethod[method as keyof typeof PaymentMethod];
}

function buildInvoice(raw: any): Invoice {
  return {
    id: raw.id,
    invoiceNumber: raw.invoiceNumber,
    invoiceDate: new Date(),
    items: raw.items ?? [],
    totalAmount: raw.totalAmount,
    totalTax: raw.totalTax ?? 0,
    outstandingAmount: raw.outstandingAmount,
    status: parseInvoiceStatus(raw.status),
  };
}

function expectThrow(fn: () => any, expectedError: string) {
  expect(fn).toThrow(expectedError);
}

describe("calculateInvoiceTotal", () => {
  const happyCases = testcases.calculateInvoiceTotal.filter(
    (tc: any) => !tc.expectedError,
  );
  const errorCases = testcases.calculateInvoiceTotal.filter(
    (tc: any) => tc.expectedError,
  );

  happyCases.forEach((tc: any) => {
    test(`[${tc.id}] ${tc.description}`, () => {
      const items: InvoiceItem[] = tc.input.items.map((i: any) => ({ ...i }));

      const result = calculateInvoiceTotal(items, tc.input.taxRate);

      expect(result.subtotal).toBeCloseTo(tc.expected.subtotal, 2);
      expect(result.totalTax).toBeCloseTo(tc.expected.totalTax, 2);
      expect(result.totalAmount).toBeCloseTo(tc.expected.totalAmount, 2);
    });
  });

  errorCases.forEach((tc: any) => {
    test(`[${tc.id}] ${tc.description}`, () => {
      const items: InvoiceItem[] = tc.input.items.map((i: any) => ({ ...i }));

      expectThrow(
        () => calculateInvoiceTotal(items, tc.input.taxRate),
        tc.expectedError as ErrorMessage,
      );
    });
  });
});

describe("processPayment", () => {
  const happyCases = testcases.processPayment.filter(
    (tc: any) => !tc.expectedError,
  );
  const errorCases = testcases.processPayment.filter(
    (tc: any) => tc.expectedError,
  );

  happyCases.forEach((tc: any) => {
    test(`[${tc.id}] ${tc.description}`, () => {
      let invoice = buildInvoice(tc.input.invoice);

      if (tc.input.payments) {
        for (const p of tc.input.payments) {
          const result = processPayment(
            invoice,
            p.paymentAmount,
            parsePaymentMethod(p.paymentMethod),
          );
          invoice = result.updatedInvoice;
        }
      } else {
        const result = processPayment(
          invoice,
          tc.input.paymentAmount,
          parsePaymentMethod(tc.input.paymentMethod),
        );
        invoice = result.updatedInvoice;
      }

      expect(invoice.outstandingAmount).toBeCloseTo(
        tc.expected.outstandingAmount,
        2,
      );

      expect(invoice.status).toBe(parseInvoiceStatus(tc.expected.status));
    });
  });

  errorCases.forEach((tc: any) => {
    test(`[${tc.id}] ${tc.description}`, () => {
      const invoice = buildInvoice(tc.input.invoice);

      expectThrow(
        () =>
          processPayment(
            invoice,
            tc.input.paymentAmount,
            parsePaymentMethod(tc.input.paymentMethod),
          ),
        tc.expectedError as ErrorMessage,
      );
    });
  });
});

describe("generateReceipt", () => {
  const happyCases = testcases.generateReceipt.filter(
    (tc: any) => !tc.expectedError,
  );
  const errorCases = testcases.generateReceipt.filter(
    (tc: any) => tc.expectedError,
  );

  happyCases.forEach((tc: any) => {
    test(`[${tc.id}] ${tc.description}`, () => {
      const invoice: Invoice = {
        id: "inv-001",
        invoiceNumber: "INV-001",
        invoiceDate: new Date(),
        items: [],
        totalAmount: tc.input.invoiceTotalAmount,
        totalTax: 0,
        outstandingAmount: tc.input.invoiceTotalAmount,
        status: InvoiceStatus.PENDING,
      };

      const { payment, updatedInvoice } = processPayment(
        invoice,
        tc.input.paymentAmount,
        parsePaymentMethod(tc.input.paymentMethod),
      );

      const receipt = generateReceipt(payment, updatedInvoice);

      expect(receipt.totalPaid).toBeCloseTo(tc.expected.totalPaid, 2);
      expect(receipt.remainingBalance).toBeCloseTo(
        tc.expected.remainingBalance,
        2,
      );
      expect(receipt.paymentId).toBe(payment.id);
      expect(receipt.receiptNumber).toBeTruthy();
      expect(receipt.receiptDate).toBeInstanceOf(Date);
    });
  });

  errorCases.forEach((tc: any) => {
    test(`[${tc.id}] ${tc.description}`, () => {
      const invoice: Invoice = {
        id: tc.input.receiptInvoiceId,
        invoiceNumber: "INV-OTHER",
        invoiceDate: new Date(),
        items: [],
        totalAmount: tc.input.invoiceTotalAmount,
        totalTax: 0,
        outstandingAmount: tc.input.invoiceTotalAmount,
        status: InvoiceStatus.PENDING,
      };

      const fakePayment = {
        id: "pay-fake",
        invoiceId: tc.input.paymentInvoiceId,
        paymentMethod: PaymentMethod.CASH,
        amount: tc.input.paymentAmount,
        paymentDate: new Date(),
        referenceNumber: "PAY-FAKE",
        status: "SUCCESS",
      };

      expectThrow(
        () => generateReceipt(fakePayment as any, invoice),
        tc.expectedError as ErrorMessage,
      );
    });
  });
});
