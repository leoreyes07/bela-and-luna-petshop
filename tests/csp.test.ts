import { describe, it, expect } from 'vitest';
import { PROD_CSP, PREVIEW_CSP_HEADER } from '../shared/csp';

function parseDirectives(csp: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const part of csp.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const spaceIdx = trimmed.indexOf(' ');
    if (spaceIdx === -1) {
      map.set(trimmed, '');
    } else {
      map.set(trimmed.slice(0, spaceIdx), trimmed.slice(spaceIdx + 1));
    }
  }
  return map;
}

describe('production CSP policy', () => {
  const directives = parseDirectives(PROD_CSP);

  it('locks script-src strictly to self without unsafe directives or unused CDNs', () => {
    expect(directives.get('script-src')).toBe("'self'");
    expect(PROD_CSP).not.toContain('unsafe-eval');
    expect(PROD_CSP).not.toContain('cdn.jsdelivr.net');
  });

  it('restricts style-src and scopes unsafe-inline strictly to style-src-attr', () => {
    expect(directives.get('style-src')).toBe("'self' https://fonts.googleapis.com");
    expect(directives.get('style-src-attr')).toBe("'unsafe-inline'");
  });

  it('includes baseline hardening directives', () => {
    expect(directives.get('default-src')).toBe("'self'");
    expect(directives.get('img-src')).toBe("'self' data:");
    expect(directives.get('font-src')).toBe("'self' https://fonts.gstatic.com");
    expect(directives.get('connect-src')).toBe("'self'");
    expect(directives.get('object-src')).toBe("'none'");
    expect(directives.get('base-uri')).toBe("'self'");
    expect(directives.get('form-action')).toBe("'self'");
  });

  it('omits meta-incompatible and localhost-breaking directives from PROD_CSP', () => {
    expect(directives.has('frame-ancestors')).toBe(false);
    expect(directives.has('upgrade-insecure-requests')).toBe(false);
  });

  it('appends frame-ancestors only in PREVIEW_CSP_HEADER', () => {
    expect(PREVIEW_CSP_HEADER.startsWith(PROD_CSP)).toBe(true);
    expect(PREVIEW_CSP_HEADER).toBe(`${PROD_CSP} frame-ancestors 'self';`);
  });
});
