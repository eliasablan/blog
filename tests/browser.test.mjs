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

test("the header home link only scrambles in wide mode and keeps its width", async () => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 375, height: 900 },
    reducedMotion: "no-preference",
  });
  try {
    assert.equal((await page.goto("/es/")).status(), 200);
    await page.evaluate(() => document.fonts.ready);
    const home = page.locator("[data-brand-link]");
    const name = home.locator("[data-brand-scramble]");
    const monogram = home.locator("[data-brand-monogram]");

    assert(await monogram.isVisible());
    assert.equal((await monogram.textContent()).trim(), "EA");
    assert(
      await monogram.evaluate((element) =>
        getComputedStyle(element).fontFamily.toLowerCase().includes("pixelify"),
      ),
    );
    assert(!(await name.isVisible()));
    assert.equal(await home.getAttribute("href"), "/es/");
    assert(
      await home.evaluate(async (link) => {
        const label = link.querySelector("[data-brand-scramble]");
        const original = label.textContent.trim();
        link.dispatchEvent(new MouseEvent("mouseenter"));
        await new Promise((resolve) => setTimeout(resolve, 100));
        return label.textContent.trim() === original;
      }),
    );

    await page.setViewportSize({ width: 1280, height: 900 });
    assert(await name.isVisible());
    assert(!(await monogram.isVisible()));

    const result = await home.evaluate((link) => {
      const label = link.querySelector("[data-brand-scramble]");
      const original = label.textContent.trim();
      const width = link.getBoundingClientRect().width;
      const frames = [];
      return new Promise((resolve, reject) => {
        const deadline = setTimeout(() => {
          observer.disconnect();
          reject(new Error("The scramble did not finish"));
        }, 3000);
        const observer = new MutationObserver(() => {
          const text = label.textContent.trim();
          if (text !== original)
            frames.push(link.getBoundingClientRect().width);
          if (text === original && frames.length) {
            clearTimeout(deadline);
            observer.disconnect();
            resolve({
              width,
              frames,
              finalWidth: link.getBoundingClientRect().width,
            });
          }
        });
        observer.observe(label, { childList: true });
        link.dispatchEvent(new MouseEvent("mouseenter"));
      });
    });
    assert(result.frames.length > 1);
    assert(result.frames.every((width) => width === result.width));
    assert.equal(result.finalWidth, result.width);
  } finally {
    await page.close();
  }
});

test("the mobile header follows scroll distance and keeps navigation visible", async () => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 375, height: 900 },
    reducedMotion: "no-preference",
  });
  try {
    assert.equal((await page.goto("/es/")).status(), 200);
    const header = page.locator("[data-site-header]");
    const scrollHeader = (top) =>
      header.evaluate(async (element, top) => {
        window.scrollTo({ top, behavior: "instant" });
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
        return {
          upper: element
            .querySelector("[data-brand-link]")
            .getBoundingClientRect().bottom,
          nav: element.querySelector("nav").getBoundingClientRect().top,
        };
      }, top);

    const start = await scrollHeader(0);
    assert.equal((await scrollHeader(8)).nav, start.nav - 8);
    assert.equal((await scrollHeader(5)).nav, start.nav - 5);

    const down = await scrollHeader(480);
    assert(down.upper <= 0);
    assert(down.nav >= 0);
    assert(down.nav < 24);
    assert.equal((await scrollHeader(475)).nav, down.nav + 5);
    assert.equal((await scrollHeader(480)).nav, down.nav);
    assert.deepEqual(await scrollHeader(0), start);

    await scrollHeader(480);
    const brand = header.locator("[data-brand-link]");
    await page.keyboard.press("Tab");
    await brand.focus();
    assert(
      await brand.evaluate((element) => element.matches(":focus-visible")),
    );
    assert.equal((await scrollHeader(480)).nav, start.nav);

    await brand.blur();
    await page.emulateMedia({ reducedMotion: "reduce" });
    assert.deepEqual(await scrollHeader(600), start);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 1280, height: 900 });
    assert((await scrollHeader(480)).upper > 0);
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
      await project.click();
      const destination = new URL(href, baseURL);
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

test("contact validation stays localized and sends only valid submissions", async () => {
  const page = await browser.newPage({ baseURL });
  const submissions = [];

  try {
    await page.route("**/api/contact", async (route) => {
      submissions.push(route.request().postDataJSON());
      await route.fulfill({ json: { ok: true } });
    });

    assert.equal((await page.goto("/en/")).status(), 200);
    const form = page.locator("#contact-form");
    const name = form.locator('[name="name"]');
    const email = form.locator('[name="email"]');
    const subject = form.locator('[name="subject"]');
    const message = form.locator('[name="message"]');
    const submit = form.locator('button[type="submit"]');

    await submit.click();
    assert.equal(await name.getAttribute("aria-invalid"), "true");
    assert.equal(
      await form.locator("#contact-name-error").textContent(),
      "This field is required.",
    );
    assert.equal(
      await page.evaluate(() => document.activeElement?.id),
      "contact-name",
    );

    await name.fill(" Reader ");
    await email.fill("reader..name@example.com");
    await subject.fill("x".repeat(161));
    await message.fill("A valid message.");
    await submit.click();
    assert.equal(
      await form.locator("#contact-email-error").textContent(),
      "Invalid email address.",
    );
    assert.equal(
      await form.locator("#contact-subject-error").textContent(),
      "Use at most 160 characters.",
    );
    assert.equal(submissions.length, 0);

    await email.fill("reader@example.com");
    await subject.fill(" A subject ");
    assert.equal(await subject.getAttribute("aria-invalid"), "false");
    await submit.click();
    await form.locator('[data-status][data-state="success"]').waitFor();
    assert.equal(await name.inputValue(), "");
    assert.deepEqual(submissions, [
      {
        name: "Reader",
        email: "reader@example.com",
        subject: "A subject",
        message: "A valid message.",
        lang: "en",
        website: "",
      },
    ]);

    await page.getByRole("link", { name: "Cambiar a español" }).click();
    await page.waitForURL("**/es/");
    await submit.click();
    assert.equal(
      await form.locator("#contact-name-error").textContent(),
      "Este campo es obligatorio.",
    );
    assert.equal(submissions.length, 1);
  } finally {
    await page.close();
  }
});
