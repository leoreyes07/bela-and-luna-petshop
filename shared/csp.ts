export const PROD_CSP_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "style-src-attr 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' https://fonts.gstatic.com",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
] as const;

export const PROD_CSP = `${PROD_CSP_DIRECTIVES.join('; ')};`;
export const PREVIEW_CSP_HEADER = `${PROD_CSP} frame-ancestors 'self';`;
