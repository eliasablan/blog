import type { CollectionEntry } from "astro:content";
import { entryPath } from "../i18n/routes.ts";
import { defaultLang, type Lang } from "../i18n/ui.ts";

type PublishableEntry = { id: string; data: { draft: boolean } };
type Post = PublishableEntry & {
  data: Pick<CollectionEntry<"blog">["data"], "title" | "publishedAt">;
};
type Project = PublishableEntry & {
  data: Pick<
    CollectionEntry<"portfolio">["data"],
    "title" | "publishedAt" | "year"
  >;
};

/** Entry id shape is `<lang>/<slug>` because content lives at src/content/<col>/<lang>/<slug>.mdx */
export function splitEntryId(id: string): { lang: Lang; slug: string } {
  const [first, ...rest] = id.split("/");
  const lang: Lang = first === "es" || first === "en" ? first : defaultLang;
  return { lang, slug: rest.join("/") };
}

function isPublished(entry: PublishableEntry): boolean {
  return !entry.data.draft;
}

function sortPostsByRecent(a: Post, b: Post): number {
  const dateDiff = b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf();
  if (dateDiff !== 0) return dateDiff;
  return a.data.title.localeCompare(b.data.title);
}

function projectSortDate(project: Project): number {
  return (
    project.data.publishedAt?.valueOf() ??
    new Date(project.data.year, 0, 1).valueOf()
  );
}

function sortProjectsByRecent(a: Project, b: Project): number {
  const dateDiff = projectSortDate(b) - projectSortDate(a);
  if (dateDiff !== 0) return dateDiff;
  return a.data.title.localeCompare(b.data.title);
}

function publishedInLanguage<T extends PublishableEntry>(
  entries: readonly T[],
  lang: Lang,
): T[] {
  return entries.filter(
    (entry) => isPublished(entry) && splitEntryId(entry.id).lang === lang,
  );
}

export function publishedPosts<T extends Post>(
  posts: readonly T[],
  lang: Lang,
): T[] {
  return publishedInLanguage(posts, lang).sort(sortPostsByRecent);
}

export function publishedProjects<T extends Project>(
  projects: readonly T[],
  lang: Lang,
): T[] {
  return publishedInLanguage(projects, lang).sort(sortProjectsByRecent);
}

export function publishedDetailPages<
  T extends PublishableEntry & { data: { translationKey: string } },
>(entries: readonly T[], section: "blog" | "projects") {
  const pages = entries.filter(isPublished).map((entry) => ({
    entry,
    ...splitEntryId(entry.id),
  }));

  const pathsByTranslation: Record<Lang, Map<string, string>> = {
    en: new Map(),
    es: new Map(),
  };

  for (const { entry, lang, slug } of pages) {
    const key = entry.data.translationKey;
    const paths = pathsByTranslation[lang];
    if (key && !paths.has(key)) {
      paths.set(key, entryPath(lang, section, slug));
    }
  }

  return pages.map((page) => {
    const targetLang = page.lang === "en" ? "es" : "en";
    return {
      ...page,
      altLangHref:
        pathsByTranslation[targetLang].get(page.entry.data.translationKey) ??
        null,
    };
  });
}
