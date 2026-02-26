import { Type } from "class-transformer";
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Max,
  Min,
  ValidateNested,
} from "class-validator";
import "reflect-metadata";
import { ErrorMessage, PaymentMethod } from "./enum";

export class InvoiceItemDTO {
  @IsString()
  @IsNotEmpty({ message: ErrorMessage.ID_EMPTY })
  id!: string;

  @IsString()
  @IsNotEmpty({ message: ErrorMessage.DESCRIPTION_EMPTY })
  description!: string;

  @IsNumber({}, { message: ErrorMessage.QUANTITY_NUMBER })
  @Min(0, { message: ErrorMessage.QUANTITY_NEGATIVE })
  quantity!: number;

  @IsNumber({}, { message: ErrorMessage.UNIT_PRICE_NUMBER })
  @Min(0, { message: ErrorMessage.UNIT_PRICE_NEGATIVE })
  unitPrice!: number;
}

export class CalculateInvoiceTotalDTO {
  @IsArray({ message: ErrorMessage.ITEMS_ARRAY })
  @ArrayMinSize(1, { message: ErrorMessage.ITEMS_EMPTY })
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemDTO)
  items!: InvoiceItemDTO[];

  @IsNumber({}, { message: ErrorMessage.TAX_RATE_NUMBER })
  @Min(0, { message: ErrorMessage.TAX_RATE_NEGATIVE })
  @Max(1, { message: ErrorMessage.TAX_RATE_MAX })
  taxRate!: number;
}

export class ProcessPaymentDTO {
  @IsNumber({}, { message: ErrorMessage.PAYMENT_AMOUNT_NUMBER })
  @IsPositive({ message: ErrorMessage.PAYMENT_AMOUNT_POSITIVE })
  paymentAmount!: number;

  @IsEnum(PaymentMethod, {
    message: ErrorMessage.PAYMENT_METHOD_INVALID,
  })
  paymentMethod!: PaymentMethod;
}
