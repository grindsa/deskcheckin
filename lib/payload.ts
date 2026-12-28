export const FIXED_PREFIX = "sp=";
export const FIXED_D = "D";
export const SIDE_OPTIONS = ["A", "B"] as const;
export type SideOption = (typeof SIDE_OPTIONS)[number];

export const DEFAULT_PREFIX = "EU_DCB";
export const DEFAULT_SIDE: SideOption = "A";
export const PLACEHOLDER_SLOT_A = "05";
export const PLACEHOLDER_SLOT_B = "01";
export const PLACEHOLDER_SLOT_C = "01";

export const PREFIX_MAX_LENGTH = 64;
const PREFIX_PATTERN = /^[A-Za-z0-9_-]+$/;
const TWO_DIGITS = /^\d{2}$/;

export type PayloadFields = {
  prefix: string;
  side: SideOption;
  slotA: string;
  slotB: string;
  slotC: string;
};

/** Identifier as typed in the form, without a trailing underscore. */
export function identifierCore(value: string): string {
  return value.replace(/_+$/, "");
}

export function isValidPrefix(value: string): boolean {
  const core = identifierCore(value);
  return (
    core.length > 0 &&
    core.length <= PREFIX_MAX_LENGTH &&
    PREFIX_PATTERN.test(core)
  );
}

export function isTwoDigits(value: string): boolean {
  return TWO_DIGITS.test(value);
}

export function isSideOption(value: string): value is SideOption {
  return (SIDE_OPTIONS as readonly string[]).includes(value);
}

export function isPayloadReady(fields: PayloadFields): boolean {
  return (
    isValidPrefix(fields.prefix) &&
    isSideOption(fields.side) &&
    isTwoDigits(fields.slotA) &&
    isTwoDigits(fields.slotB) &&
    isTwoDigits(fields.slotC)
  );
}

/** Builds `sp=EU_DCB_A.05.01.D01` from the form fields. */
export function buildPayload(fields: PayloadFields): string | null {
  if (!isPayloadReady(fields)) return null;
  const identifier = identifierCore(fields.prefix);
  return `${FIXED_PREFIX}${identifier}_${fields.side}.${fields.slotA}.${fields.slotB}.${FIXED_D}${fields.slotC}`;
}

export function sanitizeTwoDigits(value: string): string {
  return value.replace(/\D/g, "").slice(0, 2);
}
