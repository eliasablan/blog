import assert from "node:assert/strict";
import { test } from "node:test";
import { processSteps, services } from "./services.ts";
import { ui } from "./ui.ts";

const langs = ["en", "es"] as const;
type L = (typeof langs)[number];

const uiKeys = (lang: L) =>
  Object.keys(ui[lang]).filter((k) => k.startsWith("services."));

/** Every visible string of the page in one language. */
function allCopy(lang: L): string[] {
  const cards = services.flatMap((service) => [
    service.title[lang],
    service.summary[lang],
    ...service.items[lang],
    service.proof?.[lang] ?? "",
    service.link?.label[lang] ?? "",
  ]);
  const steps = processSteps.flatMap((p) => [p.title[lang], p.body[lang]]);
  const page = uiKeys(lang).map((k) => (ui[lang] as Record<string, string>)[k]);
  return [...cards, ...steps, ...page].filter(Boolean);
}

test("the five Services appear in spec order", () => {
  assert.deepEqual(
    services.map((service) => service.slug),
    ["websites", "web-apps", "hosting", "it-servers", "business-systems"],
  );
});

test("every Service has a title, Home blurb, summary and items in both languages", () => {
  for (const service of services) {
    const { slug } = service;
    for (const lang of langs) {
      assert.ok(service.title[lang].trim(), `${slug} title ${lang}`);
      assert.ok(service.homeBlurb[lang].trim(), `${slug} Home blurb ${lang}`);
      assert.ok(service.summary[lang].trim(), `${slug} summary ${lang}`);
      assert.ok(service.items[lang].length >= 3, `${slug} items ${lang}`);
    }
    assert.equal(
      service.items.en.length,
      service.items.es.length,
      `${slug} item counts match across languages`,
    );
  }
});

test("Home blurbs never show a price and keep the site voice", () => {
  for (const service of services) {
    for (const lang of langs) {
      const text = service.homeBlurb[lang];
      assert.doesNotMatch(text, /[$€]|\busd\b|\bprecio|\bprice/i, service.slug);
      assert.doesNotMatch(text, /[!—]|10x/i, service.slug);
    }
  }
});

test("page copy exists with the same keys in both languages", () => {
  assert.ok(uiKeys("en").length > 0);
  assert.deepEqual(uiKeys("es").sort(), uiKeys("en").sort());
});

test("no prices are published", () => {
  const price =
    /[$€]|\b(usd|eur|bs\.?|bolívares|dólares|dollars)\b|\d+\s?(usd|\$|bs)/i;
  for (const lang of langs) {
    for (const text of allCopy(lang)) {
      assert.ok(!price.test(text), `price-like text in ${lang}: ${text}`);
    }
  }
});

test("copy follows the brand voice", () => {
  const banned = /!|—|10x|rockstar|ninja|synergy|\bsolutions\b|\bsoluciones\b/i;
  for (const lang of langs) {
    for (const text of allCopy(lang)) {
      assert.ok(!banned.test(text), `off-voice text in ${lang}: ${text}`);
    }
  }
});

test("Tanques Australianos is linked from the website service", () => {
  assert.deepEqual(
    services
      .filter((service) => service.link?.to === "tanques")
      .map((service) => service.slug),
    ["websites"],
  );
});
