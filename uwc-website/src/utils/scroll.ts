/** Walk the full shadow DOM tree to find an element by id, then scroll to it. */
export function scrollToSection(id: string): void {
  const find = (root: Document | ShadowRoot): Element | null => {
    const direct = root.querySelector(`[id="${id}"]`);
    if (direct) return direct;
    for (const el of root.querySelectorAll('*')) {
      if (el.shadowRoot) {
        const found = find(el.shadowRoot);
        if (found) return found;
      }
    }
    return null;
  };
  find(document)?.scrollIntoView({ behavior: 'smooth' });
}
