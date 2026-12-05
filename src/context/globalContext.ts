import { getContext, setContext } from "svelte";

export type Article = {
	import: string;
	url: string;
	bg: string;
	category: string;
	title: string;
	slug: string;
	date: string;
	month: number;
	day: number;
	year: number;
	preview: string;
	strippedContent: string;
};

export type BlogState = {
	category: "code" | "projects";
	currentSlug: string;
	currentArticle: Article;
	nextArticle: Article;
	featuredImage: string;
	setFeaturedImage: (url?: string) => void;
};

const KEY = "global";

export const setGlobalContext = (state: BlogState) => setContext(KEY, state);
export const getGlobalContext = () => getContext<BlogState>(KEY);
