// Optional contributor utility. Run from the project root after installing Playwright.
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  try {
    const page = await browser.newPage({ acceptDownloads: true });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    page.setDefaultTimeout(20000);
    for (const [width, height] of [
      [1360, 940],
      [390, 844],
      [320, 720],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(pathToFileURL("index.html").href);
      const el = (id) => page.locator("#" + id);
      async function save(id) {
        const pending = page.waitForEvent("download");
        await el(id).click();
        const download = await pending;
        return readFileSync(await download.path());
      }
      assert.deepEqual(errors, []);
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        "Unexpected page overflow at " + width,
      );
      await page.waitForFunction(() => document.body.dataset.ready === "yes");
      if (width > 320)
        await page.screenshot({
          path: "docs/" + (width === 1360 ? "desktop" : "mobile") + ".png",
          fullPage: true,
        });
      assert.match(await el("count").innerText(), /2 applied/);
      await el("undo").click();
      await el("redo").click();
      await el("review").click();
      const png = await save("save");
      await el("close").click();
      assert.equal(png.toString("ascii", 1, 4), "PNG");
      const pixel = await page.evaluate(async (bytes) => {
        const b = await createImageBitmap(
          new Blob([Uint8Array.from(atob(bytes), (x) => x.charCodeAt(0))]),
        );
        const c = document.createElement("canvas");
        c.width = b.width;
        c.height = b.height;
        const g = c.getContext("2d");
        g.drawImage(b, 0, 0);
        return [...g.getImageData(96, 453, 1, 1).data];
      }, png.toString("base64"));
      assert.deepEqual(pixel, [17, 24, 39, 255]);
      await el("file").setInputFiles({ name: "sample.png", mimeType: "image/png", buffer: png });
      await page.getByText("Local image").waitFor();
      assert.ok(await el("review").isDisabled());
      await el("sheet").scrollIntoViewIfNeeded();
      const box = await el("sheet").boundingBox();
      await page.mouse.move(box.x + 20, box.y + 24);
      await page.mouse.down();
      await page.mouse.move(box.x + 80, box.y + 64);
      await page.mouse.up();
      assert.match(await el("count").innerText(), /1 applied/);
      await el("undo").click();
      assert.ok(await el("review").isDisabled());
      await el("precise").locator("summary").click();
      await el("add").locator("button").click();
      assert.match(await el("count").innerText(), /1 applied/);
      await el("file").setInputFiles({
        name: "bad.png",
        mimeType: "image/png",
        buffer: Buffer.from("bad"),
      });
      await el("notice").waitFor();

      assert.deepEqual(errors, []);
      console.log("Browser checks passed at width", width);
    }
  } finally {
    await browser.close();
  }
}
main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
