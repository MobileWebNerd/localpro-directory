import { SITE } from '../site.config';

/** Attributes for every <form> on the site, based on SITE.formEndpoint */
export function formAttrs(name: string) {
  const ep = SITE.formEndpoint.trim();
  if (ep === 'netlify') return { method: 'POST', action: '/thanks/', name, 'data-netlify': 'true', 'netlify-honeypot': 'bot-field' };
  if (ep) return { method: 'POST', action: ep, name };
  return { method: 'POST', action: '#', name, 'data-email-form': SITE.email };
}
export const emailMode = () => !SITE.formEndpoint.trim();
