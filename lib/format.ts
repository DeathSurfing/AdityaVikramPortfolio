const compactNumberFormat = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const exactNumberFormat = new Intl.NumberFormat('en-US');

export function formatCount(
  value: number | null | undefined,
  options?: { compact?: boolean; fallback?: string },
): string {
  const fallback = options?.fallback ?? '0';
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  if (options?.compact && Math.abs(value) >= 1000) {
    return compactNumberFormat.format(value);
  }
  return exactNumberFormat.format(value);
}

export function pluralize(
  count: number,
  forms: { zero?: string; one: string; many: string },
  options?: { compact?: boolean },
): string {
  const safe = Number.isFinite(count) ? count : 0;
  if (safe === 0 && forms.zero !== undefined) return forms.zero;
  const formatted = formatCount(safe, { compact: options?.compact });
  const template = safe === 1 ? forms.one : forms.many;
  return template.replace(/\{n\}/g, formatted);
}

export function pluralUnit(
  count: number,
  forms: { zero?: string; one: string; many: string },
): string {
  const safe = Number.isFinite(count) ? count : 0;
  if (safe === 0 && forms.zero !== undefined) return forms.zero;
  return safe === 1 ? forms.one : forms.many;
}

export function parseSafeDate(iso: string | null | undefined): Date | null {
  if (!iso || typeof iso !== 'string') return null;
  const trimmed = iso.trim();
  if (!trimmed) return null;
  const time = Date.parse(trimmed);
  if (Number.isNaN(time)) return null;
  return new Date(time);
}

export function formatSafeDate(
  iso: string | null | undefined,
  formatter: Intl.DateTimeFormat,
  fallback?: string,
): string | null {
  const parsed = parseSafeDate(iso);
  if (!parsed) return fallback ?? null;
  try {
    return formatter.format(parsed);
  } catch {
    return fallback ?? null;
  }
}

export function formatReadingTime(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return '< 1 min read';
  const rounded = Math.ceil(minutes);
  return `${formatCount(rounded)} min read`;
}

export function extractPrNumber(url: string): string | null {
  const match = url.match(/\/pull\/(\d+)(?:[/?#]|$)/);
  return match ? match[1] : null;
}
