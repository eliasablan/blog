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

async function assertAccessible(page, path) {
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
      await assertAccessible(page, path);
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

test("English Home and Blog lead to a published Post and back", async () => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 320, height: 800 },
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  try {
    const title = "Building Autosfront for used-car consignment in Caracas";
    const main = page.getByRole("main");
    const writing = main.getByRole("region", { name: "Writing" });
    const posts = main.getByRole("region", { name: "Posts" });
    const postTitles = (region) => region.getByRole("heading", { level: 3 });

    assert.equal((await page.goto("/en/")).status(), 200);
    const featured = await postTitles(writing).allTextContents();
    assert.equal(featured.length, 3);
    assert.equal(featured[0].trim(), title);
    await writing.getByRole("link", { name: "See all posts" }).click();
    await page.waitForURL(/\/en\/blog\/?$/);
    const published = await postTitles(posts).allTextContents();
    assert(published.length > featured.length);
    assert.deepEqual(published.slice(0, 3), featured);

    const postPath = "/en/blog/building-autosfront";
    assert.equal((await page.goto(postPath)).status(), 200);
    assert(
      await main.getByRole("heading", { name: title, level: 1 }).isVisible(),
    );
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.match(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
      /^https:\/\/eablan\.dev\/en\/blog\/building-autosfront\/?$/,
    );
    assert.equal(
      await page.locator('link[rel="alternate"][hreflang="es"]').count(),
      0,
    );
    await assertAccessible(page, postPath);

    await main.getByRole("link", { name: "Back to blog" }).click();
    await page.waitForURL(/\/en\/blog\/?$/);
    await posts.getByRole("link", { name: title, exact: true }).click();
    await page.waitForURL(/\/en\/blog\/building-autosfront\/?$/);
    const rss = await page.request.get("/en/rss.xml");
    assert.equal(rss.status(), 200);
    assert.match(await rss.text(), /<item>[\s\S]*building-autosfront/);
  } finally {
    await page.close();
  }
});

test("Spanish Blog stays empty and Topics show the locally published content", async () => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 375, height: 900 },
    colorScheme: "light",
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    const main = page.getByRole("main");
    assert.equal((await page.goto("/es/")).status(), 200);
    assert.equal(
      await main.getByRole("heading", { name: "Escritos" }).count(),
      0,
    );

    const blogPath = "/es/blog/";
    assert.equal((await page.goto(blogPath)).status(), 200);
    assert(
      await main.getByText("Todavía no hay posts publicados.").isVisible(),
    );
    await assertAccessible(page, blogPath);

    const topics = main.getByRole("region", { name: "Temas" });
    const web = topics.getByRole("link", { name: /^Desarrollo web \d+$/ });
    const count = Number((await web.textContent()).trim().match(/\d+$/)[0]);
    await web.tap();
    await page.waitForURL(/\/es\/tags\/web-development\/?$/);
    const projects = main.getByRole("region", { name: "Proyectos" });
    assert(
      await projects
        .getByRole("link", { name: "Autosfront", exact: true })
        .isVisible(),
    );
    assert.equal(
      await projects.locator('a[href^="/es/proyectos/"]').count(),
      count,
    );
    assert.equal(await main.getByRole("heading", { name: "Posts" }).count(), 0);
    await main.getByRole("link", { name: "Volver al blog" }).tap();
    await page.waitForURL(/\/es\/blog\/?#topics$/);

    await topics.getByRole("link", { name: "Hardware 0" }).tap();
    await page.waitForURL(/\/es\/tags\/hardware\/?$/);
    assert(
      await main.getByText("Aún no hay contenido bajo este tema.").isVisible(),
    );

    assert.equal((await page.goto("/en/tags/networks")).status(), 200);
    const posts = main.getByRole("region", { name: "Posts" });
    assert(
      await posts
        .getByRole("link", { name: /What carried over from Linux/ })
        .isVisible(),
    );
    assert.equal(
      await main.getByRole("heading", { name: "Projects" }).count(),
      0,
    );
  } finally {
    await page.close();
  }
});

test("interior pages align with the header and Estatesfront fits on mobile", async () => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const main = page.getByRole("main");
  const brand = page.getByRole("banner").getByRole("link", { name: /ea\./ });
  const projectPath = "/en/projects/estatesfront";
  try {
    for (const path of [
      "/en/projects",
      projectPath,
      "/en/services",
      "/en/blog",
      "/en/blog/building-autosfront",
      "/en/about",
    ]) {
      assert.equal((await page.goto(path)).status(), 200);
      const heading = await main
        .getByRole("heading", { level: 1 })
        .boundingBox();
      const logo = await brand.boundingBox();
      assert(Math.abs(heading.x - logo.x) < 1, path);
    }
    await page.goto(projectPath);
    const cover = main.getByRole("img").first();
    const desktop = await cover.boundingBox();
    assert(desktop.width > 1200);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  } finally {
    await page.close();
  }
});

test("project covers load on both listings, on detail pages, and after returning", async () => {
  const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  try {
    for (const [path, backLabel] of [
      ["/en/projects", "← Back to projects"],
      ["/es/proyectos", "← Volver a proyectos"],
    ]) {
      assert.equal((await page.goto(path)).status(), 200);
      const project = page.locator(`main a[href^="${path}/"]`).first();
      const href = await project.getAttribute("href");
      const listingCover = page.getByRole("main").getByRole("img").first();
      await listingCover.scrollIntoViewIfNeeded({ timeout: 5000 });
      await listingCover.evaluate((image) => image.decode());
      const alt = await listingCover.getAttribute("alt");
      assert(alt, href);

      await project.click();
      const detailPath = new URL(href, baseURL).pathname.replace(/\/$/, "");
      await page.waitForURL(
        (url) => url.pathname.replace(/\/$/, "") === detailPath,
      const destination = new URL(href, baseURL);
      await project.click();
      await page.waitForURL(
        (url) =>
          url.origin === destination.origin &&
          url.pathname.replace(/\/$/, "") ===
            destination.pathname.replace(/\/$/, ""),
      );

      const cover = page
        .getByRole("article")
        .getByRole("img", { name: alt, exact: true });
      await cover.scrollIntoViewIfNeeded();
      await cover.evaluate((image) => image.decode());
      assert(await cover.evaluate((image) => image.naturalWidth > 0), href);

      await page
        .getByRole("main")
        .getByRole("link", { name: backLabel })
        .first()
        .click();
      await page.waitForURL((url) => url.pathname.replace(/\/$/, "") === path);
      await listingCover.scrollIntoViewIfNeeded();
      await listingCover.evaluate((image) => image.decode());
      assert.equal(await listingCover.getAttribute("alt"), alt);
      await project.waitFor();
    }
  } finally {
    await page.close();
  }
});

for (const colorScheme of ["dark", "light"]) {
  test(`localized 404 recovery works at 320px in ${colorScheme} mode`, async () => {
    const page = await browser.newPage({
      baseURL,
      colorScheme,
      viewport: { width: 320, height: 740 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    try {
      for (const [lang, heading, home, blog] of [
        [
          "es",
          "Esta página no está disponible",
          "Volver al inicio",
          "Ver el blog",
        ],
        ["en", "This page is not available", "Back home", "Read the blog"],
      ]) {
        const path = `/${lang}/missing-browser-test-page`;
        assert.equal((await page.goto(path)).status(), 404);
        assert.equal(await page.locator("html").getAttribute("lang"), lang);
        assert(
          await page
            .getByRole("heading", { name: heading, level: 1 })
            .isVisible(),
        );
        await page.evaluate(() => document.fonts.ready);
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        await assertAccessible(page, path);
        for (const [name, destination] of [
          [home, `/${lang}/`],
          [blog, `/${lang}/blog`],
        ]) {
          const recovery = page.getByRole("main").getByRole("link", { name });
          await recovery.click();
          await page.waitForURL(
            (url) =>
              url.pathname.replace(/\/$/, "") ===
              destination.replace(/\/$/, ""),
          );
          await page.goBack();
          await recovery.waitFor();
        }
      }
    } finally {
      await page.close();
    }
  });
}

test("header controls follow the visible tab order on desktop and mobile", async () => {
  const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  try {
    const banner = page.getByRole("banner");
    const brand = banner.getByRole("link", { name: /ea\./ });
    const settings = [
      banner.getByRole("link", { name: "Cambiar a español" }),
      banner.getByRole("button", { name: "Toggle theme" }),
    ];
    const links = ["Services", "Projects", "Blog", "About", "Contact"].map(
      (name) => banner.getByRole("link", { name, exact: true }),
    );
    for (const [width, order] of [
      [1280, [...links, ...settings]],
      [375, [...settings, ...links]],
    ]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/en/");
      await brand.focus();
      for (const item of order) {
        await page.keyboard.press("Tab");
        assert(
          await item.evaluate((element) => element === document.activeElement),
        );
      }
      const contact = await links.at(-1).boundingBox();
      const language = await settings[0].boundingBox();
      assert(width === 1280 ? contact.x < language.x : language.y < contact.y);
    }
  } finally {
    await page.close();
  }
});

test("the header marks only the current section across navigation and language changes", async () => {
  const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  const banner = page.getByRole("banner");
  const nav = banner.getByRole("navigation");
  const currentLinkLabels = () =>
    nav.locator("a[aria-current]").allInnerTexts();
  try {
    for (const width of [1280, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/en/");
      assert.deepEqual(await currentLinkLabels(), []);

      await nav.getByRole("link", { name: "About", exact: true }).click();
      await page.waitForURL(/\/en\/about\/?$/);
      assert.deepEqual(await currentLinkLabels(), ["About"]);
      await banner.getByRole("link", { name: "Cambiar a español" }).click();
      await page.waitForURL(/\/es\/sobre-mi\/?$/);
      assert.deepEqual(await currentLinkLabels(), ["Sobre mí"]);

      await nav.getByRole("link", { name: "Contacto", exact: true }).click();
      await page.waitForURL(/\/es\/contacto\/?$/);
      assert.deepEqual(await currentLinkLabels(), ["Contacto"]);
      await banner.getByRole("link", { name: "Switch to English" }).click();
      await page.waitForURL(/\/en\/contact\/?$/);
      assert.deepEqual(await currentLinkLabels(), ["Contact"]);

      await page.goto("/en/projects/autosfront/");
      assert.deepEqual(await currentLinkLabels(), ["Projects"]);
      await banner.getByRole("link", { name: "Cambiar a español" }).click();
      await page.waitForURL(/\/es\/proyectos\/autosfront\/?$/);
      assert.deepEqual(await currentLinkLabels(), ["Proyectos"]);

      await page.goto("/en/blog/building-autosfront/");
      assert.deepEqual(await currentLinkLabels(), ["Blog"]);
    }
  } finally {
    await page.close();
  }
});

test("theme follows the system until a choice persists through recovery and reload", async () => {
  const page = await browser.newPage({
    baseURL,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  try {
    await page.goto("/en/missing-browser-test-page");
    const scheme = () =>
      page.locator("html").evaluate((el) => getComputedStyle(el).colorScheme);
    assert.equal(await scheme(), "dark");
    await page.emulateMedia({ colorScheme: "light" });
    await page.waitForFunction(
      () => getComputedStyle(document.documentElement).colorScheme === "light",
    );
    const toggle = page.getByRole("button", { name: /theme/i });
    await toggle.focus();
    await page.keyboard.press("Enter");
    assert.equal(await scheme(), "dark");
    await page.getByRole("link", { name: "Read the blog" }).click();
    await page.waitForURL(/\/en\/blog\/?$/);
    assert.equal(await scheme(), "dark");
    await page.reload();
    assert.equal(await scheme(), "dark");
  } finally {
    await page.close();
  }
});

test("contact form validates, prevents duplicates, and supports retry in both languages", async () => {
  for (const lang of ["es", "en"]) {
    const page = await browser.newPage({
      baseURL,
      viewport: { width: 375, height: 900 },
      reducedMotion: "reduce",
    });
    try {
      let requests = 0;
      let release;
      const gate = new Promise((resolve) => {
        release = resolve;
      });
      let intercepted;
      const interception = new Promise((resolve) => {
        intercepted = resolve;
      });
      await page.route("**/api/contact", async (route) => {
        requests++;
        if (requests === 1) {
          intercepted();
          await gate;
          await route.fulfill({ status: 500, json: { ok: false } });
        } else {
          await route.fulfill({ status: 200, json: { ok: true } });
        }
      });
      await page.goto(lang === "es" ? "/es/contacto/" : "/en/contact/");
      const form = page.locator("#contact-form");
      await form.locator('button[type="submit"]').click();
      assert.equal(
        await page.locator("#contact-name").getAttribute("aria-invalid"),
        "true",
      );
      assert.equal(
        await page
          .locator("#contact-name")
          .evaluate((el) => el === document.activeElement),
        true,
      );
      await form.locator('[name="name"]').fill("Test Client");
      await form.locator('[name="email"]').fill("client@example.com");
      await form.locator('[name="message"]').fill("A message about a project.");
      await form.locator('button[type="submit"]').click();
      await page.waitForFunction(
        () => document.querySelector("#contact-form fieldset").disabled,
      );
      await interception;
      assert.equal(
        await form.locator("fieldset").getAttribute("aria-busy"),
        "true",
      );
      assert.equal(
        await form
          .locator("[data-status]")
          .evaluate((el) => !!el.closest("[aria-busy=true]")),
        false,
      );
      assert.equal(requests, 1);
      assert.equal(
        await form.locator('button[type="submit"]').isDisabled(),
        true,
      );
      release();
      await page.waitForFunction(
        () => document.querySelector("[data-status]").dataset.state === "error",
      );
      assert.equal(
        await form.locator('[name="message"]').inputValue(),
        "A message about a project.",
      );
      await form.locator('button[type="submit"]').click();
      await page.waitForFunction(
        () =>
          document.querySelector("[data-status]").dataset.state === "success",
      );
      assert.equal(await form.locator('[name="message"]').inputValue(), "");
      assert.equal(requests, 2);
    } finally {
      await page.close();
    }
  }
});

test("Service illustrations respond to pointer hover and respect reduced motion", async () => {
  const page = await browser.newPage({
    baseURL,
    reducedMotion: "no-preference",
  });
  try {
    for (const [path, selector] of [
      ["/es/", "#services a"],
      ["/en/services/", "main article"],
    ]) {
      await page.goto(path);
      const entries = page
        .locator(selector)
        .filter({ has: page.locator("svg") });
      assert.equal(await entries.count(), 5);
      for (const entry of await entries.all()) {
        const art = entry.locator("svg");
        assert.equal(await art.getAttribute("aria-hidden"), "true");
        await art.scrollIntoViewIfNeeded();
        await page.mouse.move(0, 0);
        const resting = await art.screenshot({ animations: "disabled" });
        await art.hover();
        assert.notDeepEqual(
          await art.screenshot({ animations: "disabled" }),
          resting,
        );
        await page.emulateMedia({ reducedMotion: "reduce" });
        assert.deepEqual(
          await art.screenshot({ animations: "disabled" }),
          resting,
        );
        await page.emulateMedia({ reducedMotion: "no-preference" });
      }
    }
  } finally {
    await page.close();
  }
});

test("Service entries fit at 320px with enlarged text in both languages", async () => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 320, height: 900 },
    reducedMotion: "reduce",
  });
  try {
    for (const [path, selector] of [
      ["/es/", "#services"],
      ["/en/", "#services"],
      ["/es/servicios/", "main"],
      ["/en/services/", "main"],
    ]) {
      await page.goto(path);
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
        return document.fonts.ready;
      });
      assert(
        await page.locator(selector).evaluate((element) => {
          return element.scrollWidth <= element.clientWidth + 1;
        }),
        path,
      );
    }
  } finally {
    await page.close();
  }
});

test("the localized footer returns to the top after direct and client navigation", async () => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 320, height: 740 },
    reducedMotion: "reduce",
  });
  const banner = page.getByRole("banner");
  try {
    for (const [home, about, aboutPath, name] of [
      ["/es/", "Sobre mí", "/es/sobre-mi", "Volver arriba"],
      ["/en/", "About", "/en/about", "Back to top"],
    ]) {
      await page.goto(home);
      await page.evaluate(() => {
        window.footerNavigationMarker = true;
      });

      const topLink = page.getByRole("contentinfo").getByRole("link", { name });
      await topLink.click();
      await page.waitForFunction(() => scrollY === 0);
      assert.equal(new URL(page.url()).pathname, home);

      await banner.getByRole("link", { name: about, exact: true }).click();
      await page.waitForURL(
        (url) => url.pathname.replace(/\/$/, "") === aboutPath,
      );
      const interior = new URL(page.url()).pathname;
      assert.notEqual(interior, home);
      assert.equal(
        await page.evaluate(() => window.footerNavigationMarker),
        true,
      );

      await topLink.focus({ timeout: 2000 });
      assert(await page.evaluate(() => scrollY > 0));
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => scrollY === 0);
      assert.equal(new URL(page.url()).pathname, interior);
      await page.keyboard.press("Tab");
      assert(
        await banner
          .getByRole("link", { name: /ea\./ })
          .evaluate((element) => element.matches(":focus-visible")),
      );
    }
  } finally {
    await page.close();
  }
});

test("the keyboard can reach the localized contact form below the sticky header", async () => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 320, height: 740 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const banner = page.getByRole("banner");
  try {
    for (const [path, about, contact, name, switchLabel, counterpart] of [
      [
        "/es/contacto/",
        "/es/sobre-mi/",
        "Contacto",
        "Nombre",
        "Switch to English",
        "/en/contact",
      ],
      [
        "/en/contact/",
        "/en/about/",
        "Contact",
        "Name",
        "Cambiar a español",
        "/es/contacto",
      ],
    ]) {
      await page.goto(about);
      const link = banner.getByRole("link", { name: contact, exact: true });
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press("Tab");
        if (await link.evaluate((element) => element.matches(":focus-visible")))
          break;
      }
      assert(
        await link.evaluate((element) => element.matches(":focus-visible")),
      );
      await page.keyboard.press("Enter");
      await page.waitForURL(
        (url) => url.pathname.replace(/\/$/, "") === path.slice(0, -1),
      );

      const heading = page.getByRole("heading", {
        name: contact,
        exact: true,
        level: 1,
      });
      await heading.waitFor();
      const headerBottom = await banner.evaluate(
        (element) => element.getBoundingClientRect().bottom,
      );
      assert(
        await heading.evaluate((element, bottom) => {
          const rect = element.getBoundingClientRect();
          return rect.top >= bottom && rect.bottom <= innerHeight;
        }, headerBottom),
      );

      const field = page.getByRole("textbox", { name, exact: true });
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press("Tab");
        if (
          await field.evaluate((element) => element.matches(":focus-visible"))
        )
          break;
      }
      assert(
        await field.evaluate((element, bottom) => {
          const rect = element.getBoundingClientRect();
          return element.matches(":focus-visible") && rect.top >= bottom;
        }, headerBottom),
      );
      await banner.getByRole("link", { name: switchLabel }).click();
      await page.waitForURL(
        (url) => url.pathname.replace(/\/$/, "") === counterpart,
      );
    }
  } finally {
    await page.close();
  }
});

test("the language switch opens the matching project and exposes a missing translation", async () => {
  const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  const banner = page.getByRole("banner");
  try {
    await page.goto("/es/proyectos/autosfront/");
    const english = banner.getByRole("link", { name: "Switch to English" });
    assert.equal(await english.getAttribute("href"), "/en/projects/autosfront");
    await english.click();
    await page.waitForURL(/\/en\/projects\/autosfront\/?$/);
    const spanish = banner.getByRole("link", { name: "Cambiar a español" });
    assert.equal(
      await spanish.getAttribute("href"),
      "/es/proyectos/autosfront",
    );
    await page.goBack();
    await english.waitFor();

    await page.goto("/en/blog/building-autosfront/");
    const unavailable = banner.getByRole("link", {
      name: "Not translated yet",
    });
    await unavailable.waitFor({ timeout: 2000 });
    assert(await unavailable.isDisabled());
    assert.equal(await spanish.count(), 0);
  } finally {
    await page.close();
  }
});

test("Home scenes respect live reduced motion without playback controls", async () => {
  const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  try {
    for (const locale of ["es", "en"]) {
      await page.goto(`/${locale}/`);
      assert.equal(await page.locator("home-scene button").count(), 0);
      for (const [selector, attribute] of [
        ["home-scene.wave path", "d"],
        ["home-scene.core ellipse", "transform"],
      ]) {
        const artwork = page.locator(selector).first();
        await artwork.scrollIntoViewIfNeeded();
        const shape = () => artwork.getAttribute(attribute);
        const still = await shape();
        await page.waitForTimeout(150);
        assert.equal(await shape(), still);
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await page.waitForFunction(
          ({ selector, attribute, frame }) =>
            document.querySelector(selector)?.getAttribute(attribute) !== frame,
          { selector, attribute, frame: still },
        );
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.waitForTimeout(100);
        const stopped = await shape();
        await page.waitForTimeout(150);
        assert.equal(await shape(), stopped);
      }
    }
  } finally {
    await page.close();
  }
});

test("Home keeps both illustrations and its localized actions without scripts", async () => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto("/en/");
    assert(
      await page
        .getByRole("heading", { name: "Elías Ablán", exact: true })
        .isVisible(),
    );
    assert(
      await page
        .locator("main section")
        .first()
        .locator("svg")
        .first()
        .isVisible(),
    );
    assert(await page.locator("#about svg").first().isVisible());
    assert.equal(
      await page.getByRole("button", { name: /Marea|Núcleo/ }).count(),
      0,
    );
    assert.equal(
      await page
        .getByRole("link", { name: "More about me" })
        .getAttribute("href"),
      "/en/about",
    );
  } finally {
    await page.close();
  }
});

test("contact validation follows locale through same-document switches", async () => {
  const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  try {
    await page.goto("/en/");
    await page.evaluate(() => {
      window.roundtripMarker = true;
    });
    for (const [lang, message, switchLabel] of [
      ["en", "This field is required.", "Cambiar a español"],
      ["es", "Este campo es obligatorio.", "Switch to English"],
      ["en", "This field is required.", "Cambiar a español"],
      ["es", "Este campo es obligatorio.", null],
    ]) {
      await page.locator('#contact-form button[type="submit"]').click();
      assert.equal(
        await page.locator("#contact-name-error").textContent(),
        message,
      );
      assert.equal(await page.evaluate(() => window.roundtripMarker), true);
      if (switchLabel) {
        await page
          .getByRole("link", { name: switchLabel, exact: true })
          .click();
        await page.waitForURL(new RegExp(`/${lang === "en" ? "es" : "en"}/?$`));
      }
    }
  } finally {
    await page.close();
  }
});
