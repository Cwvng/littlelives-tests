import { plainToInstance } from "class-transformer";
import "reflect-metadata";
import { CalculateInvoiceTotalDTO, ProcessPaymentDTO } from "./dto";
import {
  ErrorMessage,
  InvoiceStatus,
  PaymentMethod,
  PaymentStatus,
} from "./enum";
import { Invoice, InvoiceItem, Payment, ReceiptItem } from "./interface";
import { generateId, generateReference, roundMoney, validate } from "./utils";

export const calculateInvoiceTotal = (
  items: InvoiceItem[],
  taxRate: number,
) => {
  const dto = plainToInstance(CalculateInvoiceTotalDTO, { items, taxRate });
  validate(dto);

  let subtotal = 0;
  let totalTax = 0;

  for (const item of items) {
    item.lineTotal = roundMoney(item.quantity * item.unitPrice);
    item.taxRate = taxRate;
    item.taxAmount = roundMoney(item.lineTotal * taxRate);

    subtotal += item.lineTotal;
    totalTax += item.taxAmount;
  }

  return {
    subtotal: roundMoney(subtotal),
    totalTax: roundMoney(totalTax),
    totalAmount: roundMoney(subtotal + totalTax),
  };
};

export const processPayment = (
  invoice: Invoice,
  paymentAmount: number,
  paymentMethod: PaymentMethod,
) => {
  const dto = plainToInstance(ProcessPaymentDTO, {
    paymentAmount,
    paymentMethod,
  });
  validate(dto);

  if (invoice.status === InvoiceStatus.PAID) {
    throw new Error(ErrorMessage.INVOICE_ALREADY_PAID);
  }

  if (paymentAmount <= 0) {
    throw new Error(ErrorMessage.PAYMENT_INVALID_AMOUNT);
  }

  const payment: Payment = {
    id: generateId(),
    invoiceId: invoice.id,
    paymentMethod,
    amount: roundMoney(paymentAmount),
    paymentDate: new Date(),
    referenceNumber: generateReference("PAY"),
    status: PaymentStatus.SUCCESS,
  };

  const newOutstanding = roundMoney(invoice.outstandingAmount - payment.amount);

  const newStatus: InvoiceStatus =
    newOutstanding > 0
      ? InvoiceStatus.PARTIAL
      : newOutstanding === 0
        ? InvoiceStatus.PAID
        : InvoiceStatus.OVERPAID;

  const updatedInvoice: Invoice = {
    ...invoice,
    outstandingAmount: newOutstanding,
    status: newStatus,
  };

  const message =
    newStatus === InvoiceStatus.PARTIAL
      ? `Payment successful. Remaining balance: ${newOutstanding.toFixed(2)}`
      : newStatus === InvoiceStatus.PAID
        ? "Invoice has been fully paid"
        : `Payment successful. Overpaid amount: ${Math.abs(
            newOutstanding,
          ).toFixed(2)}`;

  return { success: true, payment, updatedInvoice, message };
};

export const generateReceipt = (payment: Payment, invoice: Invoice) => {
  if (payment.invoiceId !== invoice.id) {
    throw new Error(ErrorMessage.PAYMENT_NOT_BELONG);
  }

  if (payment.amount <= 0) {
    throw new Error(ErrorMessage.PAYMENT_INVALID_AMOUNT);
  }

  let allocatedSoFar = 0;

  const receiptItems: ReceiptItem[] = invoice.items.map((item, index) => {
    const itemTotal = roundMoney(item.lineTotal + item.taxAmount);
    const isLastItem = index === invoice.items.length - 1;

    let allocated: number;

    if (isLastItem) {
      allocated = roundMoney(payment.amount - allocatedSoFar);
    } else if (invoice.totalAmount === 0) {
      allocated = 0;
    } else {
      allocated = roundMoney(
        (itemTotal / invoice.totalAmount) * payment.amount,
      );
    }

    allocatedSoFar = roundMoney(allocatedSoFar + allocated);

    return {
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
      taxAmount: item.taxAmount,
      allocatedPayment: allocated,
    };
  });

  return {
    id: generateId(),
    paymentId: payment.id,
    receiptNumber: generateReference("REC"),
    receiptDate: new Date(),
    totalPaid: payment.amount,
    remainingBalance: invoice.outstandingAmount,
    items: receiptItems,
  };
};
