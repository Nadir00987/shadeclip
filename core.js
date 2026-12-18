"use strict";
function rect(a, b, w, h) {
  const clamp = (n, max) => Math.max(0, Math.min(n, max));
  if (![...a, ...b, w, h].every(Number.isFinite) || w < 1 || h < 1)
    throw Error("Invalid coordinates");
  const x = clamp(Math.floor(Math.min(a[0], b[0])), w),
    y = clamp(Math.floor(Math.min(a[1], b[1])), h);
  const width = clamp(Math.ceil(Math.max(a[0], b[0])), w) - x,
    height = clamp(Math.ceil(Math.max(a[1], b[1])), h) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : null;
}
function historyStore() {
  const items = [],
    future = [];
  return {
    items,
    get canRedo() {
      return future.length > 0;
    },
    add(box) {
      if (!box) return;
      items.push({ ...box });
      future.length = 0;
    },
    undo() {
      if (items.length) future.push(items.pop());
    },
    redo() {
      if (future.length) items.push(future.pop());
    },
    reset() {
      items.length = 0;
      future.length = 0;
    },
  };
}
function projectPoint(x, y, bounds, w, h) {
  if (bounds.width <= 0 || bounds.height <= 0) throw Error("Invalid display size");
  return [((x - bounds.left) * w) / bounds.width, ((y - bounds.top) * h) / bounds.height];
}
if (typeof module !== "undefined") module.exports = { rect, historyStore, projectPoint };
