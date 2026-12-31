import { dev } from '$app/environment';
import { injectAnalytics } from '@vercel/analytics/sveltekit';

export const prerender = true;

// Vercel Web Analytics: page views, referrers, countries, devices (no cookies)
injectAnalytics({ mode: dev ? 'development' : 'production' });
