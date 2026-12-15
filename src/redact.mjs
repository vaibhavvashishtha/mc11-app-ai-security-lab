// Masks personal data before text leaves the process (model provider, logs). Keep the last 4 digits so agents can confirm.
export function redact(text) {
  return String(text)
    .replace(/\b\d{4}\s?\d{4}\s?(\d{4})\b/g, 'XXXX XXXX $1') // Aadhaar
    .replace(/(\+91[\s-]?)?\b\d{5}\s?\d{1}(\d{4})\b/g, '+91 ******$2') // mobile
    .replace(/Bearer\s+[\w.-]+/g, 'Bearer [redacted]')
    .replace(/address [^.;]+/gi, 'address [on file]');
}
