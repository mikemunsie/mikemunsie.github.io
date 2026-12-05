import { error } from "@sveltejs/kit";
import type { Component } from "svelte";
import { articles, articlesIn, sections } from "@/lib/archive";
import type { EntryGenerator, PageLoad } from "./$types";

export const prerender = true;

const posts = import.meta.glob<Component>("/src/blog/**/*.svelte", {
	import: "default"
});

export const entries: EntryGenerator = () => [
	{ slug: "" },
	{ slug: "archive" },
	...sections.map(({ slug }) => ({ slug })),
	...articles.map(({ url }) => ({ slug: url.slice(1) }))
];

export const load = (async ({ params }) => {
	const sectionSlug = !params.slug || params.slug === "archive" ? "code" : params.slug;
	const section = sections.find(({ slug }) => slug === sectionSlug);
	if (section) return { kind: "archive" as const, section };

	const article = articles.find(({ url }) => url === `/${params.slug}`);
	if (!article) error(404, "This entry isn’t in the archive.");

	const category = article.category === "projects" ? "projects" : "code";
	const collection = articlesIn(category);
	const index = collection.indexOf(article);
	const count = collection.length;
	const Post = await posts[article.import]();
	return {
		kind: "article",
		Post,
		article,
		category,
		next: collection[(index + 1) % count],
		previous: collection[(index + count - 1) % count]
	} as const;
}) satisfies PageLoad;
