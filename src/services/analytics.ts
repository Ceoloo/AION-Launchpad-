export interface AnalyticsEvent {
  event:
    | 'landing_cta_clicked'
    | 'goal_submitted'
    | 'opportunities_generated'
    | 'opportunity_selected'
    | 'lead_captured'
    | 'mission_started'
    | 'mission_step_completed'
    | 'product_generated'
    | 'launch_kit_generated'
    | 'product_marked_published'
    | 'credits_exhausted'
    | 'more_credits_clicked'
    | string;
  properties?: Record<string, any>;
  timestamp: string;
}

const STORAGE_KEY_ANALYTICS = 'aion_analytics_log';

export function trackEvent(event: AnalyticsEvent['event'], properties?: Record<string, any>) {
  const payload: AnalyticsEvent = {
    event,
    properties: {
      ...properties,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
      url: typeof window !== 'undefined' ? window.location.href : '',
    },
    timestamp: new Date().toISOString(),
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY_ANALYTICS);
    const logs: AnalyticsEvent[] = raw ? JSON.parse(raw) : [];
    logs.unshift(payload);
    localStorage.setItem(STORAGE_KEY_ANALYTICS, JSON.stringify(logs.slice(0, 100)));
  } catch {
    // Non-blocking
  }

  // Attempt non-blocking push to backend
  if (typeof fetch !== 'undefined') {
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {
      // Offline or network error; gracefully ignored
    });
  }

  console.info(`[AION Analytics] ${event}`, properties || '');
}
