export enum InvoiceStatus {
  PENDING = "PENDING",
  PARTIAL = "PARTIAL",
  PAID = "PAID",
  OVERPAID = "OVERPAID",
}

export enum PaymentMethod {
  CASH = "CASH",
  BANK_TRANSFER = "BANK_TRANSFER",
}

export enum PaymentStatus {
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
}

export enum ErrorMessage {
  ID_EMPTY = "id must not be empty",
  DESCRIPTION_EMPTY = "description must not be empty",
  QUANTITY_NUMBER = "quantity must be a number",
  QUANTITY_NEGATIVE = "quantity must not be negative",
  UNIT_PRICE_NUMBER = "unitPrice must be a number",
  UNIT_PRICE_NEGATIVE = "unitPrice must not be negative",

  ITEMS_ARRAY = "items must be an array",
  ITEMS_EMPTY = "items must not be empty",

  TAX_RATE_NUMBER = "taxRate must be a number",
  TAX_RATE_NEGATIVE = "taxRate must not be negative",
  TAX_RATE_MAX = "taxRate must not be greater than 1 (100%)",

  PAYMENT_AMOUNT_NUMBER = "paymentAmount must be a number",
  PAYMENT_AMOUNT_POSITIVE = "paymentAmount must be greater than 0",

  PAYMENT_METHOD_INVALID = "Invalid paymentMethod",

  INVOICE_ALREADY_PAID = "Invoice already fully paid",
  PAYMENT_INVALID_AMOUNT = "Payment amount must be greater than 0",
  PAYMENT_NOT_BELONG = "Payment does not belong to this invoice",
}
