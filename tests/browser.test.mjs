import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { after, before, test } from "node:test";
import { chromium } from "playwright";

const baseURL = process.env.BROWSER_TEST_URL ?? "http://127.0.0.1:4518";
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
let browser;

before(async () => {
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
});

test("mobile About pages fit the viewport and name the language switcher", async () => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 375, height: 900 },
  });
  try {
    for (const [path, target, label] of [
      ["/es/sobre-mi/", "en", "Switch to English"],
      ["/en/about/", "es", "Cambiar a español"],
    ]) {
      assert.equal((await page.goto(path)).status(), 200);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      assert(overflow <= 1, `${path} overflows by ${overflow}px`);
      const switcher = page.getByRole("link", { name: label, exact: true });
      assert.equal(await switcher.getAttribute("lang"), target);
      assert.equal(await switcher.getAttribute("hreflang"), target);
      assert(await switcher.locator('svg[aria-hidden="true"]').isVisible());
      assert.equal((await switcher.textContent()).trim(), "");
      await page.addScriptTag({ path: axePath });
      const violations = await page.evaluate(async () => {
        const result = await window.axe.run({
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
          },
        });
        return result.violations.map(({ id, nodes }) => ({
          id,
          targets: nodes.map(({ target }) => target),
        }));
      });
      assert.deepEqual(violations, [], path);
    }
  } finally {
    await page.close();
  }
});

test("a keyboard-focused Topic keeps a visible outline under the pointer", async () => {
  const page = await browser.newPage({
    baseURL,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  try {
    assert.equal((await page.goto("/es/blog/")).status(), 200);
    const topic = page.locator('#topics a[href*="/tags/"]').first();
    for (let i = 0; i < 24; i++) {
      await page.keyboard.press("Tab");
      if (await topic.evaluate((element) => element === document.activeElement))
        break;
    }
    assert(
      await topic.evaluate((element) => element.matches(":focus-visible")),
    );
    await topic.hover();
    const outline = await topic.evaluate(async (element) => {
      await Promise.all(
        element.getAnimations().map((animation) => animation.finished),
      );
      const style = getComputedStyle(element);
      return {
        focusedAndHovered: element.matches(":hover:focus-visible"),
        width: parseFloat(style.outlineWidth),
        style: style.outlineStyle,
        color: style.outlineColor,
        background: style.backgroundColor,
      };
    });
    assert(outline.focusedAndHovered);
    assert(outline.width >= 2);
    assert.notEqual(outline.style, "none");
    assert.notEqual(outline.color, outline.background);
  } finally {
    await page.close();
  }
});

test("project covers load when opening a project from either language's listing", async () => {
  const page = await browser.newPage({ baseURL });
  try {
    for (const path of ["/en/projects", "/es/proyectos"]) {
      assert.equal((await page.goto(path)).status(), 200);
      const project = page.locator(`main a[href^="${path}/"]`).first();
      const href = await project.getAttribute("href");
      const destination = new URL(href, baseURL);
      await project.click();
      await page.waitForURL(
        (url) =>
          url.origin === destination.origin &&
          url.pathname.replace(/\/$/, "") ===
            destination.pathname.replace(/\/$/, ""),
      );

      const cover = page.locator("article figure img").first();
      await cover.scrollIntoViewIfNeeded();
      await cover.evaluate((image) => image.decode());
      assert(await cover.evaluate((image) => image.naturalWidth > 0), href);
    }
  } finally {
    await page.close();
  }
});

test("missing pages return a localized HTTP 404", async () => {
  const page = await browser.newPage({ baseURL });
  try {
    for (const [lang, heading] of [
      ["es", /esta página no está disponible/i],
      ["en", /this page is not available/i],
    ]) {
      assert.equal(
        (await page.goto(`/${lang}/missing-browser-test-page`)).status(),
        404,
      );
      assert.equal(await page.locator("html").getAttribute("lang"), lang);
      assert(
        await page
          .getByRole("heading", { name: heading, level: 1 })
          .isVisible(),
      );
    }
  } finally {
    await page.close();
  }
});
