import assert from "node:assert/strict";
import { test } from "node:test";
import { countByTopic, type TagSlug } from "../i18n/tags.ts";
import {
  publishedDetailPages,
  publishedPosts,
  publishedProjects,
} from "./content.ts";

function post(id: string, title: string, date: string, draft = false) {
  return {
    id,
    data: {
      title,
      draft,
      publishedAt: new Date(date),
      tags: ["ai"] satisfies TagSlug[],
    },
  };
}

test("published Posts select the language, exclude drafts, and sort by recency then title", () => {
  const posts = [
    post("en/old", "Old", "2024-01-01"),
    post("en/beta", "Beta", "2025-01-01"),
    post("es/other", "Other language", "2025-01-01"),
    post("en/draft", "Draft", "2025-01-01", true),
    post("en/alpha", "Alpha", "2025-01-01"),
    post("en/future", "Future", "2999-01-01"),
  ];

  assert.deepEqual(
    publishedPosts(posts, "en").map(({ id }) => id),
    ["en/future", "en/alpha", "en/beta", "en/old"],
  );
});

test("published Projects use their year when the publication date is absent", () => {
  const projects = [
    {
      id: "en/year-only",
      data: { title: "Year only", year: 2025, draft: false },
    },
    {
      id: "en/dated",
      data: {
        title: "Dated",
        year: 2023,
        publishedAt: new Date(2025, 1, 1),
        draft: false,
      },
    },
    { id: "en/draft", data: { title: "Draft", year: 2026, draft: true } },
    { id: "es/other", data: { title: "Other", year: 2026, draft: false } },
  ];

  assert.deepEqual(
    publishedProjects(projects, "en").map(({ id }) => id),
    ["en/dated", "en/year-only"],
  );
});

test("Topic counts include published Posts and Projects in the selected language", () => {
  const posts = [
    post("en/post", "Post", "2025-01-01"),
    post("en/draft", "Draft", "2025-01-01", true),
    post("es/post", "Spanish Post", "2025-01-01"),
  ];
  const tags = ["ai", "automation"] satisfies TagSlug[];
  const projects = [
    {
      id: "en/project",
      data: { title: "Project", year: 2025, draft: false, tags },
    },
    {
      id: "es/project",
      data: { title: "Proyecto", year: 2025, draft: true, tags },
    },
  ];

  const english = countByTopic([
    ...publishedPosts(posts, "en"),
    ...publishedProjects(projects, "en"),
  ]);
  const spanish = countByTopic([
    ...publishedPosts(posts, "es"),
    ...publishedProjects(projects, "es"),
  ]);

  assert.equal(english.ai, 2);
  assert.equal(english.automation, 1);
  assert.equal(spanish.ai, 1);
  assert.equal(spanish.automation, 0);
});

function detailEntry(id: string, translationKey: string, draft = false) {
  return { id, data: { draft, translationKey } };
}

test("published Post detail pages link translations with different slugs", () => {
  const post = detailEntry("en/building-a-site", "site");
  const translation = detailEntry("es/construir-un-sitio", "site");
  const draft = detailEntry("es/borrador", "draft", true);
  const untranslated = detailEntry("en/untranslated", "draft");

  assert.deepEqual(
    publishedDetailPages([post, translation, draft, untranslated], "blog"),
    [
      {
        entry: post,
        lang: "en",
        slug: "building-a-site",
        altLangHref: "/es/blog/construir-un-sitio",
      },
      {
        entry: translation,
        lang: "es",
        slug: "construir-un-sitio",
        altLangHref: "/en/blog/building-a-site",
      },
      {
        entry: untranslated,
        lang: "en",
        slug: "untranslated",
        altLangHref: null,
      },
    ],
  );
});

test("published Project detail pages localize the section and skip missing translations", () => {
  const projects = [
    detailEntry("en/site", "site"),
    detailEntry("es/sitio", "site"),
    detailEntry("es/solo", "missing"),
    detailEntry("es/empty", ""),
    detailEntry("en/empty", ""),
  ];

  assert.deepEqual(
    publishedDetailPages(projects, "projects").map(
      ({ altLangHref }) => altLangHref,
    ),
    ["/es/proyectos/sitio", "/en/projects/site", null, null, null],
  );
});
