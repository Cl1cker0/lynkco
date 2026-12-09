// Celular o fijo boliviano: 8 dígitos (empieza en 2-7), con o sin +591.
export function isBolivianPhone(raw: string) {
  const d = raw.replace(/[\s()-]/g, "").replace(/^\+?591/, "");
  return /^[2-7]\d{7}$/.test(d);
}
