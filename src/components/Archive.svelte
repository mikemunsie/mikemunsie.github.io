<script lang="ts">
	import { afterNavigate, goto } from "$app/navigation";
	import { resolve } from "$app/paths";
	import OrbField from "@/components/OrbField.svelte";
	import {
		articles,
		articlesIn,
		formatDate,
		labelFor,
		searchArticles,
		sections,
		type Section
	} from "@/lib/archive";
	import {
		holdExitThen,
		isHoldingExit,
		markExpectTitleGather,
		shatterArchive
	} from "@/lib/orbTransit";

	let { section }: { section: Section } = $props();
	let query = $state("");
	let ready = $state(false);
	let input: HTMLInputElement;
	const collection = $derived(articlesIn(section.slug));
	const matches = $derived(searchArticles(collection, query));
	const filters = sections.map((item) => ({
		...item,
		count: articlesIn(item.slug).length
	}));
	const years = `${articles.at(-1)?.date.slice(0, 4)} — ${articles[0]?.date.slice(0, 4)}`;

	// Static hosts serve the same HTML regardless of query string. Restore the
	// live filter after hydration and when navigating through browser history.
	afterNavigate(() => {
		query = new URL(window.location.href).searchParams.get("q") ?? "";
		ready = true;
	});

	function updateQuery(value: string) {
		query = value;
		const url = new URL(window.location.href);
		if (value) url.searchParams.set("q", value);
		else url.searchParams.delete("q");
		void goto(url, { shallow: true, replace: true, reset: false });
	}

	function clearSearch() {
		updateQuery("");
		input.focus();
	}

	function filterUrl(slug: Section["slug"]) {
		const path = slug === "code" ? "/" : `/${slug}`;
		return `${resolve(path)}${query ? `?${new URLSearchParams({ q: query })}` : ""}`;
	}

	function onEntryClick(event: MouseEvent, url: string) {
		if (
			event.defaultPrevented ||
			event.button !== 0 ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey
		) {
			return;
		}
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			return;
		}
		event.preventDefault();
		markExpectTitleGather();
		if (!isHoldingExit()) shatterArchive();
		holdExitThen(url, () => {
			void goto(url);
		});
	}
</script>

<section class="directory wrap" aria-labelledby="archive-title">
	<header class="intro">
		<div class="orb-stage" aria-hidden="true">
			{#key section.slug}
				<OrbField seed={section.heading} />
			{/key}
		</div>
		<div class="intro-label eyebrow">
			<span class="marker" aria-hidden="true"></span>Journal
			<span aria-hidden="true">/</span>
			{years}
		</div>
		<div class="intro-copy">
			<h1 id="archive-title">
				{section.heading}<span aria-hidden="true">.</span>
			</h1>
		</div>
	</header>

	<div class="controls">
		<nav aria-label="Filter archive by category" class="filters">
			{#each filters as filter (filter.slug)}
				<a
					href={filterUrl(filter.slug)}
					aria-current={section.slug === filter.slug ? "page" : undefined}
				>
					{filter.label} <span>{filter.count}</span>
				</a>
			{/each}
		</nav>
		<div class="search">
			<svg
				width="17"
				height="17"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.7"
				aria-hidden="true"
			>
				<circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 5 5"></path>
			</svg>
			<input
				bind:this={input}
				type="search"
				aria-label="Search archive by title, topic or year"
				placeholder="Search the archive…"
				value={query}
				disabled={!ready}
				oninput={(event) => updateQuery(event.currentTarget.value)}
			/>
			{#if query}
				<button type="button" class="clear" onclick={clearSearch}
					>Clear<span class="sr-only"> search</span></button
				>
			{/if}
		</div>
	</div>
	<noscript
		><p>
			Browse by category above, or use your browser’s Find command to search the titles below.
		</p></noscript
	>

	<div class="index-head eyebrow">
		<span role="status" aria-live="polite">
			{#if query.trim()}
				{matches.length} of {collection.length} entries match “{query.trim()}”
			{:else}
				{matches.length} {matches.length === 1 ? "entry" : "entries"}
			{/if}
		</span>
		<span>Newest first <span aria-hidden="true">↓</span></span>
	</div>
	{#if matches.length}
		<ul class="entries">
			{#each matches as article (article.url)}
				<li>
					<a
						class="entry"
						href={resolve(article.url)}
						onclick={(event) => onEntryClick(event, article.url)}
					>
						<time datetime={article.date}>{formatDate(article.date)}</time>
						<span class="entry-title">{article.title}</span>
						<span class="entry-category eyebrow">{labelFor(article)}</span>
						<span class="entry-arrow" aria-hidden="true">↗</span>
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<div class="empty">
			<h2>No matching entries.</h2>
			<p>Try a different title, topic, or year.</p>
			<button class="text-link" type="button" onclick={clearSearch}
				>Clear search <span aria-hidden="true">↗</span></button
			>
		</div>
	{/if}
</section>

<style>
	.directory {
		--archive-pad-top: clamp(3rem, 6.5vw, 6.8rem);
		padding-block: var(--archive-pad-top) clamp(4rem, 8vw, 8rem);
		color: var(--paper);
	}
	.intro {
		position: relative;
		isolation: isolate;
		border-bottom: 1px solid var(--line);
		padding-bottom: clamp(2.4rem, 5vw, 5rem);
	}
	.orb-stage {
		position: absolute;
		top: calc(-1 * var(--archive-pad-top));
		right: 0;
		bottom: 0;
		/* Height locked to the title band; width stays independent so aspect-ratio
		   can’t push the canvas past the rule into search/filters. */
		width: min(38%, 22rem);
		height: auto;
		z-index: 0;
		pointer-events: none;
		opacity: 0.95;
		mask-image: radial-gradient(circle at 50% 50%, #000 42%, rgb(0 0 0 / 0.7) 68%, transparent 86%);
	}
	.intro-label,
	.intro-copy {
		position: relative;
		z-index: 1;
	}
	.intro-label {
		color: var(--muted);
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.marker {
		display: inline-block;
		width: 0.44rem;
		height: 0.44rem;
		background: var(--accent);
	}
	.intro-copy {
		margin-top: clamp(1.35rem, 3vw, 2.8rem);
	}
	h1 {
		margin: 0;
		color: var(--paper);
		font-size: clamp(3.35rem, 8.6vw, 8.4rem);
		line-height: 0.96;
		letter-spacing: -0.075em;
		font-weight: 580;
	}
	h1 span,
	.entry-arrow,
	.empty :is(a, button) span {
		color: var(--accent);
	}
	.controls {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 1.2rem 2rem;
		margin: 1.75rem 0 clamp(2.5rem, 5vw, 4.5rem);
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.45rem;
	}
	.filters a {
		padding: 0.6rem 0.8rem;
		border: 1px solid var(--line);
		border-radius: 2px;
		color: var(--muted);
		text-decoration: none;
		font-size: 0.88rem;
		line-height: 1.25;
	}
	.filters a[aria-current] {
		color: var(--paper);
		border-color: var(--accent);
	}
	.filters a:hover {
		color: var(--paper);
	}
	.filters a span {
		font: 0.67rem var(--mono);
		margin-left: 0.25rem;
	}
	.filters a[aria-current] span {
		color: var(--accent);
	}
	.search {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		width: min(100%, 20rem);
		min-width: 0;
		padding: 0 0.85rem;
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--muted);
		border-radius: 2px;
	}
	.search:focus-within {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.search svg {
		flex: none;
	}
	.search input {
		font: inherit;
		font-size: 0.92rem;
		color: var(--paper);
		padding: 0.7rem 0;
		flex: 1;
		min-width: 0;
		background: none;
		border: 0;
		outline: none;
	}
	.search input::placeholder {
		color: var(--muted);
		opacity: 1;
	}
	.search input::-webkit-search-cancel-button {
		display: none;
	}
	button {
		background: none;
		border: none;
		color: var(--paper);
		cursor: pointer;
	}
	.clear {
		font: 0.72rem var(--mono);
		text-decoration: underline;
		text-underline-offset: 0.2em;
		padding: 0.5rem 0;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.index-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding-bottom: 0.95rem;
		border-bottom: 1px solid var(--line);
		color: var(--muted);
	}
	.index-head > :first-child {
		overflow-wrap: anywhere;
	}
	.index-head > :last-child {
		white-space: nowrap;
	}
	.entries {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.entry {
		display: grid;
		grid-template-columns:
			minmax(7.5rem, 0.68fr) minmax(0, 4fr) minmax(5.5rem, 0.6fr)
			auto;
		align-items: center;
		gap: 1.3rem;
		padding: clamp(1.15rem, 2vw, 1.8rem) 0;
		border-bottom: 1px solid var(--line);
		color: var(--paper);
		text-decoration: none;
	}
	.entry time {
		color: var(--muted);
		font: 0.77rem var(--mono);
	}
	.entry-title {
		font-size: clamp(1.2rem, 2.1vw, 2rem);
		font-weight: 520;
		letter-spacing: -0.04em;
		line-height: 1.16;
	}
	.entry-category {
		color: var(--muted);
	}
	.entry-arrow {
		font-size: 1.45rem;
		line-height: 1;
		transition: transform 0.18s ease-out;
	}
	.entry:is(:hover, :focus-visible) .entry-arrow {
		transform: translate(2px, -2px);
	}
	.entry:hover .entry-title,
	.entry:focus-visible .entry-title {
		color: var(--accent);
	}
	.empty {
		padding-block: 3.2rem;
		border-bottom: 1px solid var(--line);
	}
	.empty h2 {
		font-size: 1.7rem;
		font-weight: 550;
		letter-spacing: -0.04em;
	}
	.empty p {
		margin-block: 0.5rem 1rem;
		color: var(--muted);
	}
	/* Tablet + mobile: hard-clip anything below the title rule. */
	@media (max-width: 1100px) {
		.intro {
			clip-path: inset(calc(-1 * var(--archive-pad-top)) 0 0 0);
		}
		.orb-stage {
			width: min(46%, 18rem);
		}
	}
	@media (max-width: 740px) {
		.orb-stage {
			right: 0;
			width: min(42vw, 11.5rem);
			mask-image: radial-gradient(
				circle at 70% 50%,
				#000 40%,
				rgb(0 0 0 / 0.65) 66%,
				transparent 86%
			);
		}
		.controls {
			align-items: flex-start;
			flex-direction: column;
		}
		.search {
			width: 100%;
		}
		.entry {
			grid-template-columns: auto 1fr auto;
			gap: 0.45rem 0.8rem;
		}
		.entry time {
			grid-column: 1;
			grid-row: 1;
		}
		.entry-category {
			grid-column: 2;
			grid-row: 1;
		}
		.entry-title {
			grid-column: 1 / 3;
			grid-row: 2;
		}
		.entry-arrow {
			grid-column: 3;
			grid-row: 1 / 3;
		}
	}
	@media (scripting: none) {
		.search {
			display: none;
		}
	}
</style>
