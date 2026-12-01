import type { ILinkHandler } from "@xterm/xterm";

const WEB_URL = /^https?:\/\//i;

/**
 * Click handler for terminal URLs (plain-text and OSC 8). Opens only http(s) on
 * cmd/ctrl-click. Hover shows the real target as a tooltip on `el`.
 * See docs/features/terminal.md#links.
 */
export function makeUrlLinkHandler(
  el: HTMLElement,
  open: (uri: string) => void,
): ILinkHandler & { activate: (event: MouseEvent, uri: string) => void } {
  return {
    activate(event: MouseEvent, uri: string) {
      if (!(event.metaKey || event.ctrlKey)) return;
      if (!WEB_URL.test(uri)) return;
      open(uri);
    },
    hover(_event, uri) {
      el.title = uri;
    },
    leave() {
      el.removeAttribute("title");
    },
  };
}
