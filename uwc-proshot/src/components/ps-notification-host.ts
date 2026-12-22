import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import type { NotificationType } from '../core/types.js';

interface ToastEl extends HTMLElement { show(m: { severity: string; summary: string; life?: number }): void; }

/** `<ps-notification-host>` — routes engine notifications to `<uwc-toast>`. */
@customElement('ps-notification-host')
export class PsNotificationHost extends LitElement {
  createRenderRoot(): HTMLElement { return this; }

  push(msg: string, type: NotificationType = 'info'): void {
    const el = this.querySelector('uwc-toast') as ToastEl | null;
    el?.show({ severity: type === 'error' ? 'danger' : type, summary: msg, life: 3500 });
  }

  render() { return html`<uwc-toast position="bottom-right"></uwc-toast>`; }
}

declare global { interface HTMLElementTagNameMap { 'ps-notification-host': PsNotificationHost; } }
