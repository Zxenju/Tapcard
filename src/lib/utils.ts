const RESERVED_SLUGS = new Set([
  "api",
  "auth",
  "dashboard",
  "login",
  "signup",
  "logout",
  "nfc-guide",
  "_next",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

/**
 * Sanitizes user input into a URL-safe lowercase slug (alphanumeric + hyphens).
 */
export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-\s]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validateSlug(slug: string): string | null {
  if (!slug) return "Slug is required.";
  if (slug.length < 2) return "Slug must be at least 2 characters.";
  if (slug.length > 48) return "Slug must be 48 characters or fewer.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return "Slug may only contain lowercase letters, numbers, and single hyphens.";
  }
  if (RESERVED_SLUGS.has(slug)) {
    return `"${slug}" is reserved. Please choose another slug.`;
  }
  return null;
}

/**
 * Ensures external URLs include a safe protocol before rendering or saving.
 */
export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function isValidHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

/**
 * Returns '#ffffff' or '#111827' depending on WCAG relative luminance of a hex color.
 */
export function getContrastTextColor(hexColor: string): "#ffffff" | "#111827" {
  const clean = hexColor.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return "#ffffff";
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

  return luminance > 0.42 ? "#111827" : "#ffffff";
}

export function isColorLight(hexColor: string): boolean {
  return getContrastTextColor(hexColor) === "#111827";
}

export function parseScanSource(srcParam: string | string[] | undefined): "qr" | "nfc" | "direct" {
  const raw = Array.isArray(srcParam) ? srcParam[0] : srcParam;
  const normalized = raw?.toLowerCase().trim();
  if (normalized === "qr" || normalized === "nfc") {
    return normalized;
  }
  return "direct";
}
