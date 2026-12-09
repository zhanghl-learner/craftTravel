const STABLE_ASCII_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function isStableAsciiId(value: string): boolean {
  return STABLE_ASCII_ID.test(value)
}
