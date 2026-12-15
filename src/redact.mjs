// Masks personal data before text leaves the process (model provider, logs).
export function redact(text) {
  return String(text).replace(/\b\d{4} \d{4} (\d{4})\b/g, 'XXXX XXXX $1'); // Aadhaar
}
