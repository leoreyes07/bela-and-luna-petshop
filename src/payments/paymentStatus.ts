import { useEffect, useState } from 'react';

export type PaymentStatus = 'confirming' | 'authorized' | 'failed' | 'expired' | 'unknown';

type DemoScenario = 'confirmando' | 'autorizado' | 'fallido' | 'expirado';

const POLL_INTERVAL_MS = 3000;
const MAX_ATTEMPTS = 20; // about 60 seconds of waiting
const ORDER_REF_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

const isDemoScenario = (value: string | null): value is DemoScenario =>
  value === 'confirmando' || value === 'autorizado' || value === 'fallido' || value === 'expirado';

/** Returns the order reference only if it has a safe shape, otherwise null. */
export const sanitizeOrderRef = (value: string | null): string | null =>
  value !== null && ORDER_REF_PATTERN.test(value) ? value : null;

/**
 * Placeholder for the real backend call.
 * When the Supabase Edge Function `payment-status` exists, replace the body
 * with a request to it. The backend must answer from Poket's GET /paylinks/{id},
 * never from the redirect alone (the redirect is not proof of payment).
 */
async function fetchPaymentStatus(
  orderRef: string | null,
  attempt: number,
  demo: DemoScenario | null
): Promise<PaymentStatus> {
  if (demo !== null) {
    switch (demo) {
      case 'confirmando':
        return 'confirming';
      case 'autorizado':
        return attempt >= 1 ? 'authorized' : 'confirming';
      case 'fallido':
        return attempt >= 1 ? 'failed' : 'confirming';
      case 'expirado':
        return attempt >= 1 ? 'expired' : 'confirming';
    }
  }
  if (orderRef === null) return 'unknown';
  // No backend yet: a real order reference cannot be verified.
  return 'unknown';
}

export function usePaymentStatus(orderRef: string | null, demoParam: string | null) {
  // Simulated scenarios exist only in development, never in production builds.
  const demo = import.meta.env.DEV && isDemoScenario(demoParam) ? demoParam : null;
  const [status, setStatus] = useState<PaymentStatus>('confirming');
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let attempt = 0;
    let timer: number | undefined;

    setStatus('confirming');
    setTimedOut(false);

    const poll = async () => {
      let next: PaymentStatus;
      try {
        next = await fetchPaymentStatus(orderRef, attempt, demo);
      } catch {
        next = 'confirming';
      }
      if (cancelled) return;
      setStatus(next);
      if (next !== 'confirming') return;

      attempt += 1;
      if (attempt >= MAX_ATTEMPTS) {
        setTimedOut(true);
        return;
      }
      timer = window.setTimeout(poll, POLL_INTERVAL_MS);
    };

    void poll();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [orderRef, demo]);

  return { status, timedOut };
}
