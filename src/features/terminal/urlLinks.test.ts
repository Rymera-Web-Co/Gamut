import { describe, expect, it, vi } from "vitest";

import { makeUrlLinkHandler } from "./urlLinks";

const range = { start: { x: 1, y: 1 }, end: { x: 1, y: 1 } };
const click = (mods: Partial<MouseEventInit> = {}) => new MouseEvent("mouseup", mods);

function setup() {
  const el = document.createElement("div");
  const open = vi.fn();
  return { el, open, handler: makeUrlLinkHandler(el, open) };
}

describe("makeUrlLinkHandler", () => {
  it("ignores a plain click", () => {
    const { open, handler } = setup();
    handler.activate(click(), "https://example.com", range);
    expect(open).not.toHaveBeenCalled();
  });

  it.each([{ metaKey: true }, { ctrlKey: true }])("opens on %o click", (mods) => {
    const { open, handler } = setup();
    handler.activate(click(mods), "https://example.com/a", range);
    expect(open).toHaveBeenCalledWith("https://example.com/a");
  });

  it.each(["file:///etc/passwd", "javascript:alert(1)", "ftp://x"])("rejects %s", (uri) => {
    const { open, handler } = setup();
    handler.activate(click({ metaKey: true }), uri, range);
    expect(open).not.toHaveBeenCalled();
  });

  it("shows the real target on hover and clears it on leave", () => {
    const { el, handler } = setup();
    handler.hover?.(click(), "https://real.example/x", range);
    expect(el.title).toBe("https://real.example/x");
    handler.leave?.(click(), "https://real.example/x", range);
    expect(el.hasAttribute("title")).toBe(false);
  });
});
