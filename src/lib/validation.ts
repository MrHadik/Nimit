// Lightweight request-body validation helpers. They sanitize and coerce
// incoming values and throw ValidationError (-> HTTP 400) on bad input,
// preventing crashes such as calling .toUpperCase() on undefined.

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

interface StringOptions {
  required?: boolean;
  uppercase?: boolean;
}

export function str(value: unknown, field: string, options: StringOptions = {}): string {
  const { required = true, uppercase = false } = options;
  if (value === undefined || value === null || value === "") {
    if (required) {
      throw new ValidationError(`${field} is required`);
    }
    return "";
  }
  if (typeof value !== "string") {
    throw new ValidationError(`${field} must be a string`);
  }
  const trimmed = value.trim();
  return uppercase ? trimmed.toUpperCase() : trimmed;
}

export function bool(value: unknown, field: string, fallback?: boolean): boolean {
  if (value === undefined || value === null) {
    if (fallback !== undefined) {
      return fallback;
    }
    throw new ValidationError(`${field} is required`);
  }
  if (typeof value !== "boolean") {
    throw new ValidationError(`${field} must be a boolean`);
  }
  return value;
}

export function num(value: unknown, field: string, options: { required?: boolean } = {}): number {
  const { required = true } = options;
  if (value === undefined || value === null || value === "") {
    if (required) {
      throw new ValidationError(`${field} is required`);
    }
    return 0;
  }
  const parsed = Number(value);
  if (Number.isNaN(parsed)) {
    throw new ValidationError(`${field} must be a number`);
  }
  return parsed;
}
