const test = require("node:test");
const assert = require("node:assert/strict");
const { rect, historyStore, projectPoint } = require("../core");
test("reverse drags yield the same rectangle", () => {
  const a = [30, 20],
    b = [7, 12];
  assert.deepEqual(rect(a, b, 100, 100), rect(b, a, 100, 100));
  assert.deepEqual(rect(a, b, 100, 100), { x: 7, y: 12, width: 23, height: 8 });
});
test("round outward to cover boundary pixels", () =>
  assert.deepEqual(rect([1.1, 1.2], [3.2, 7.3], 8, 8), {
    x: 1,
    y: 1,
    width: 3,
    height: 7,
  }));
test("clamp out-of-frame drags", () =>
  assert.deepEqual(rect([-20, -20], [55, 22], 12, 9), {
    x: 0,
    y: 0,
    width: 12,
    height: 9,
  }));
test("reject invalid geometry", () =>
  assert.throws(() => rect([NaN, 2], [3, 4], 7, 8)));
test("ignore empty and exterior rectangles", () => {
  assert.equal(rect([5, 5], [5, 5], 8, 8), null);
  assert.equal(rect([20, 20], [22, 30], 9, 9), null);
});
test("screen to pixel coordinates", () =>
  assert.deepEqual(
    projectPoint(
      30,
      50,
      { left: 10, top: 20, width: 100, height: 150 },
      600,
      300,
    ),
    [120, 60],
  ));
test("zero layout fails predictably", () =>
  assert.throws(() => projectPoint(1, 1, { width: 0, height: 10 }, 100, 100)));
test("history supports redo and discards stale branches", () => {
  const state = historyStore();
  state.add({ x: 1 });
  state.add({ x: 2 });
  state.undo();
  assert.equal(state.canRedo, true);
  state.redo();
  assert.equal(state.items[1].x, 2);
  state.undo();
  state.add({ x: 3 });
  state.redo();
  assert.equal(state.items[1].x, 3);
  assert.equal(state.canRedo, false);
});
test("reset clears both stacks", () => {
  const h = historyStore();
  h.add({ x: 1 });
  h.undo();
  h.reset();
  h.redo();
  assert.equal(h.items.length, 0);
});
test("every cover contains the original fractional drag endpoints", () => {
  for (let i = 1; i < 97; i++) {
    const a = [i + 0.2, i + 0.8],
      b = [i + 1.3, i + 1.7],
      r = rect(a, b, 100, 100);
    assert.ok(
      r.x <= a[0] &&
        r.y <= a[1] &&
        r.x + r.width >= b[0] &&
        r.y + r.height >= b[1],
    );
  }
});
