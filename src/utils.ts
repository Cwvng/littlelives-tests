import { validateSync, ValidationError } from "class-validator";

export const roundMoney = (value: number) => {
  return parseFloat(value.toFixed(2));
};

export const generateId = () => {
  return "id_" + Math.random().toString(36).substring(2, 11) + Date.now();
};

export const generateReference = (prefix: string) => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
};

export const extractErrors = (errors: ValidationError[]) => {
  const result: string[] = [];

  for (const error of errors) {
    if (error.constraints) {
      result.push(...Object.values(error.constraints));
    }

    if (error.children && error.children.length > 0) {
      result.push(...extractErrors(error.children));
    }
  }

  return result;
};

export const validate = (dto: object) => {
  const errors = validateSync(dto, { whitelist: true });

  if (errors.length > 0) {
    const messages = extractErrors(errors).join(" | ");
    throw new Error(messages);
  }
};
