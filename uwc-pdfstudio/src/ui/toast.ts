export type ToastType = 'info' | 'success' | 'warning' | 'error';

/** Show a message through the shared `<uwc-toast>` (created on first use). */
export function toast(message: string, type: ToastType = 'info', duration = 4000): void {
  let el = document.querySelector('uwc-toast') as (HTMLElement & { show?: (o: object) => void }) | null;
  if (!el) { el = document.createElement('uwc-toast'); document.body.appendChild(el); }
  const severity = type === 'error' ? 'danger' : type;
  el.show?.({ severity, summary: message, life: duration });
}
