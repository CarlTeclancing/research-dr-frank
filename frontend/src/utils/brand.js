// Normalize legacy CMS copy without changing scientific terminology or URLs.
export function normalizeBrand(value) {
  if (typeof value === 'string') {
    return value
      .replace(/\bContinuum Research Cent(?:er|re)\b/gi, 'Continua Research Center')
      .replace(/CONTINUUM\s*\/\s*RESEARCH\s*\/\s*CENT(?:ER|RE)/g, 'CONTINUA / RESEARCH / CENTER');
  }
  if (Array.isArray(value)) return value.map(normalizeBrand);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, normalizeBrand(entry)]));
  }
  return value;
}
