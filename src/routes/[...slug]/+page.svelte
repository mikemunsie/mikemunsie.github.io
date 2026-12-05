<script lang="ts">
	import Archive from "@/components/Archive.svelte";
	import BlogLayout from "@/components/BlogLayout.svelte";
	import { isLegacyCodeNote, plainText } from "@/lib/archive";
	import type { load } from "./+page";

	let { data }: { data: Awaited<ReturnType<typeof load>> } = $props();
	const noIndex = $derived(data.kind === "article" && isLegacyCodeNote(data.article));
</script>

<svelte:head>
	{#if data.kind === "archive" && data.section.slug === "code"}
		<link rel="canonical" href="/" />
	{/if}
	<title
		>{data.kind === "article" ? data.article.title : data.section.heading} — Michael Munsie</title
	>
	<meta
		name="description"
		content={data.kind === "article"
			? plainText(data.article.preview)
			: "Browse Michael Munsie’s notes on code, personal projects, and photography."}
	/>
	{#if noIndex}
		<meta name="robots" content="noindex, nofollow, noarchive" />
		<meta name="googlebot" content="noindex, nofollow, noarchive" />
	{/if}
</svelte:head>

{#if data.kind === "archive"}
	<Archive section={data.section} />
{:else}
	{#key data.article.url}
		<BlogLayout
			article={data.article}
			category={data.category}
			next={data.next}
			previous={data.previous}
			Post={data.Post}
		/>
	{/key}
{/if}
