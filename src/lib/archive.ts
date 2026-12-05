import { codeArticles, projectArticles } from "@/blog/articles";
import type { Article } from "@/context/globalContext";

export const sections = [
	{ slug: "code", label: "Code", heading: "Code Journal" },
	{ slug: "projects", label: "Projects", heading: "Projects" }
] as const;

export type Section = (typeof sections)[number];
export const articles: Article[] = [...codeArticles, ...projectArticles].sort(
	(a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title)
);

export function labelFor(article: Article) {
	return article.category === "projects" ? "Project" : "Code";
}

export function articlesIn(section: Section["slug"]) {
	return articles.filter((article) => article.category === section);
}

export function plainText(text: string) {
	return text
		.replace(/&quot;/g, '"')
		.replace(/&#(?:39|x27);/gi, "'")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&amp;/g, "&")
		.replace(/\s+/g, " ")
		.trim();
}

export function searchArticles(collection: Article[], query: string) {
	const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
	if (terms.length === 0) return collection;
	return collection.filter((article) => {
		const text =
			`${article.title} ${article.date} ${article.category} ${labelFor(article)} ${plainText(article.strippedContent)}`.toLowerCase();
		return terms.every((term) => text.includes(term));
	});
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "2-digit",
	year: "numeric",
	timeZone: "UTC"
});

export function formatDate(date: string) {
	return dateFormat.format(new Date(`${date}T00:00:00Z`));
}

/** Older code notes stay readable, but shouldn’t be indexed. */
export function isLegacyCodeNote(article: Pick<Article, "category" | "year">) {
	return article.category === "code" && article.year <= 2013;
}
