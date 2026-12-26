import { Dialect } from './cron/types';
import { DIALECTS } from './cron/dialects';
import { ExportFormat } from './cron/exporter';
import { isValidTz } from './timezone';

const VALID_FORMATS: ExportFormat[] = [
  'expression',
  'kubernetes',
  'github',
  'vercel',
  'eventbridge',
  'cloudflare-toml',
  'cloudflare-jsonc',
  'explanation',
];

const CONTROL_CHARS_RE = /[\u0000-\u001f\u007f]/;
const MAX_EXPR_LENGTH = 200;
const MAX_NOW_LENGTH = 64;
const MAX_TZ_LENGTH = 64;

export interface ShareState {
  expr?: string;
  dialect?: Dialect;
  tz?: string;
  now?: string;
  format?: ExportFormat;
  loaded: boolean;
}

export function isValidNowOverride(value: string): boolean {
  if (!value || value.length > MAX_NOW_LENGTH || CONTROL_CHARS_RE.test(value)) {
    return false;
  }
  const ts = Date.parse(value);
  return Number.isFinite(ts);
}

export function parseShareParams(search: string): ShareState {
  try {
    const query = search.startsWith('?') ? search.slice(1) : search;
    const params = new URLSearchParams(query);

    let expr: string | undefined = undefined;
    let loaded = false;

    const rawExpr = params.get('expr');
    if (
      rawExpr &&
      rawExpr.trim().length > 0 &&
      rawExpr.length <= MAX_EXPR_LENGTH &&
      !CONTROL_CHARS_RE.test(rawExpr)
    ) {
      expr = rawExpr;
      loaded = true;
    }

    let dialect: Dialect | undefined = undefined;
    const rawDialect = params.get('dialect');
    if (rawDialect && Object.prototype.hasOwnProperty.call(DIALECTS, rawDialect)) {
      dialect = rawDialect as Dialect;
    }

    let tz: string | undefined = undefined;
    const rawTz = params.get('tz');
    if (
      rawTz &&
      rawTz.length <= MAX_TZ_LENGTH &&
      !CONTROL_CHARS_RE.test(rawTz) &&
      isValidTz(rawTz)
    ) {
      tz = rawTz;
    }

    let now: string | undefined = undefined;
    const rawNow = params.get('now');
    if (rawNow) {
      const trimmedNow = rawNow.trim();
      if (isValidNowOverride(trimmedNow)) {
        now = trimmedNow;
      }
    }

    let format: ExportFormat | undefined = undefined;
    const rawFormat = params.get('format');
    if (rawFormat && (VALID_FORMATS as string[]).includes(rawFormat)) {
      format = rawFormat as ExportFormat;
    }

    return {
      expr,
      dialect,
      tz,
      now,
      format,
      loaded,
    };
  } catch {
    return { loaded: false };
  }
}

export function toShareQuery(s: {
  expr: string;
  dialect: Dialect;
  tz: string;
  format: ExportFormat;
  now?: string | null;
}): string {
  const params = new URLSearchParams();
  if (s.expr) params.set('expr', s.expr);
  if (s.dialect) params.set('dialect', s.dialect);
  if (s.tz && isValidTz(s.tz)) params.set('tz', s.tz);
  if (s.now && isValidNowOverride(s.now.trim())) params.set('now', s.now.trim());
  if (s.format && (VALID_FORMATS as string[]).includes(s.format)) {
    params.set('format', s.format);
  }

  return `?${params.toString()}`;
}
