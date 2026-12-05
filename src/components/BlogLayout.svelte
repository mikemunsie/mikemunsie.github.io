<script lang="ts">
	import { goto } from "$app/navigation";
	import { resolve } from "$app/paths";
	import type { Component } from "svelte";
	import TitleParticles from "@/components/TitleParticles.svelte";
	import { setGlobalContext, type Article, type BlogState } from "@/context/globalContext";
	import { formatDate, labelFor } from "@/lib/archive";

	let {
		article,
		category,
		previous,
		next,
		Post
	}: {
		article: Article;
		category: BlogState["category"];
		previous: Article;
		next: Article;
		Post: Component;
	} = $props();

	let featuredImage = $state("");
	setGlobalContext({
		get category() {
			return category;
		},
		get currentSlug() {
			return article.url;
		},
		get currentArticle() {
			return article;
		},
		get nextArticle() {
			return next;
		},
		get featuredImage() {
			return featuredImage;
		},
		setFeaturedImage(url = "") {
			featuredImage = url;
		}
	});

	function onKey(event: KeyboardEvent) {
		if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
		if (
			event.repeat ||
			event.defaultPrevented ||
			event.isComposing ||
			event.altKey ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey
		)
			return;
		if (
			event.target instanceof Element &&
			event.target.closest(
				"a, button, input, select, textarea, [contenteditable], [role=slider], pre, video, audio"
			)
		)
			return;
		if (window.getSelection()?.toString()) return;
		event.preventDefault();
		void goto(event.key === "ArrowRight" ? next.url : previous.url);
	}
</script>

<svelte:window onkeydown={onKey} />

<article class="reader wrap">
	<header class="article-head">
		<nav aria-label="Breadcrumb" class="crumb eyebrow">
			<a href={resolve("/")}>The archive</a><span aria-hidden="true">/</span>
			<a href={resolve("/" + category)}
				>{category === "projects" ? "Projects" : "Code Journal"}</a
			>
		</nav>
		{#key article.url}
			<TitleParticles text={article.title} />
		{/key}
		<div class="dateline eyebrow">
			<span class="file-type">{labelFor(article)}</span>
			<span aria-hidden="true">/</span>
			<time datetime={article.date}>{formatDate(article.date)}</time>
		</div>
	</header>

	<div class="reading-grid">
		<aside class="credits" aria-label="About the author">
			<p class="eyebrow credit-label">Written by</p>
			<div class="author">
				<img
					src={resolve("/images/michael-munsie.webp")}
					alt=""
					width="42"
					height="42"
				/>
				<div>
					<strong>Michael Munsie</strong><small>Developer & photographer</small>
				</div>
			</div>
			{#if featuredImage}
				<a
					class="entry-image"
					href={featuredImage}
					data-sveltekit-reload
					aria-label={"Open featured image for " + article.title}
				>
					<img src={featuredImage} alt="" />
				</a>
			{/if}
		</aside>

		<div class="body-column">
			<!-- Legacy posts link directly to original image files. Let the browser open
			     those assets; the SPA catch-all only knows about journal page URLs. -->
			<div class="entry-body prose" data-sveltekit-reload>
				<Post />
			</div>

			<nav aria-label="More entries" class="pagination">
				<a href={resolve(previous.url)} rel="prev" aria-keyshortcuts="ArrowLeft">
					<span class="eyebrow"><span aria-hidden="true">←</span> Previous entry</span>
					<strong>{previous.title}</strong>
				</a>
				<a href={resolve(next.url)} rel="next" aria-keyshortcuts="ArrowRight">
					<span class="eyebrow">Next entry <span aria-hidden="true">→</span></span>
					<strong>{next.title}</strong>
				</a>
			</nav>
			<a href={resolve("/")} class="return-link text-link"
				>Browse the archive <span aria-hidden="true">↗</span></a
			>
		</div>
	</div>
</article>

<style>
	.reader {
		color: var(--paper);
		padding-block: clamp(2.4rem, 5vw, 5rem) clamp(4rem, 8vw, 8rem);
	}
	.article-head {
		overflow: visible;
		border-bottom: 1px solid var(--line);
		padding-bottom: clamp(1.7rem, 3.8vw, 3.5rem);
	}
	.crumb,
	.dateline {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.9rem;
		color: var(--muted);
	}
	.crumb a,
	.pagination a {
		color: inherit;
		text-decoration: none;
	}
	.crumb a:hover,
	.pagination a:hover strong,
	.return-link:hover {
		color: var(--accent);
	}
	.crumb > span,
	.dateline > span[aria-hidden] {
		opacity: 0.65;
	}
	.file-type {
		color: var(--accent);
	}
	.reading-grid {
		display: grid;
		grid-template-columns: minmax(12rem, 1fr) minmax(0, 3.3fr);
		gap: clamp(2rem, 5vw, 6rem);
		padding-top: clamp(2rem, 4.5vw, 4.5rem);
	}
	.credit-label {
		color: var(--muted);
		margin: 0 0 1rem;
	}
	.author {
		display: flex;
		gap: 0.75rem;
		align-items: center;
	}
	.author img {
		width: 42px;
		height: 42px;
		border-radius: 50%;
		object-fit: cover;
	}
	.author strong,
	.author small {
		display: block;
	}
	.author strong {
		font-size: 0.99rem;
		font-weight: 600;
	}
	.author small {
		margin-top: 0.12rem;
		font-size: 0.82rem;
		color: var(--muted);
	}
	.entry-image {
		display: block;
		margin-top: 2rem;
		max-width: 15rem;
	}
	.entry-image img {
		width: 100%;
		height: auto;
	}
	.body-column {
		width: 100%;
		max-width: 48rem;
		min-width: 0;
	}
	.entry-body {
		max-width: none;
		overflow-wrap: break-word;
	}
	.entry-body :global(a) {
		overflow-wrap: anywhere;
	}
	.entry-body :global(a:has(> img:only-child)) {
		display: inline-block;
		max-width: 100%;
		vertical-align: middle;
	}
	.entry-body :global(img),
	.entry-body :global(video) {
		max-width: 100%;
		height: auto;
	}
	.entry-body :global(iframe) {
		display: block;
		max-width: 100%;
		margin-block: 1.5rem;
		border: 0;
	}
	.entry-body :global(pre) {
		max-width: 100%;
		overflow-x: auto;
	}
	.entry-body > :global(:first-child) {
		margin-top: 0;
	}
	.pagination {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		margin-top: 3.5rem;
		border-block: 1px solid var(--line);
	}
	.pagination a {
		padding-block: 1.5rem;
	}
	.pagination a:first-child {
		padding-right: 1rem;
	}
	.pagination a:last-child {
		padding-left: 1rem;
		text-align: right;
		border-left: 1px solid var(--line);
	}
	.pagination .eyebrow {
		color: var(--muted);
	}
	.pagination .eyebrow span,
	.return-link span {
		color: var(--accent);
	}
	.pagination strong {
		display: block;
		margin-top: 0.6rem;
		font-size: clamp(1.03rem, 2vw, 1.45rem);
		line-height: 1.22;
		font-weight: 550;
		letter-spacing: -0.03em;
		overflow-wrap: anywhere;
	}
	.return-link {
		display: inline-block;
		margin-top: 1.5rem;
	}
	@media (max-width: 760px) {
		.reading-grid {
			grid-template-columns: minmax(0, 1fr);
			gap: 2rem;
		}
		.credit-label {
			margin-bottom: 0.65rem;
		}
		.entry-image {
			margin-top: 1rem;
		}
	}
</style>
