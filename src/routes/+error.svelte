<script lang="ts">
	import { resolve } from "$app/paths";
	import { page } from "$app/state";
	const missing = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{missing ? "Page not found" : "Page unavailable"} — Michael Munsie</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="error-page wrap">
	<p class="eyebrow">
		<span aria-hidden="true">●</span>Journal / Error {page.status}
	</p>
	<h1>{missing ? "Page not found" : "Page unavailable"}<span>.</span></h1>
	<p>
		{missing
			? "There’s no entry at this address. The archive has the full list."
			: "This page couldn’t be loaded. You can try again or browse the archive."}
	</p>
	<nav aria-label="Where to go next">
		<a class="text-link" href="/">Browse the archive <span aria-hidden="true">↗</span></a>
	</nav>
</section>

<style>
	.error-page {
		min-height: 55vh;
		padding-block: clamp(4rem, 9vw, 9rem);
		color: var(--paper);
	}
	.error-page p {
		color: var(--muted);
	}
	h1 {
		margin-block: 1.5rem;
		font-size: clamp(3rem, 8vw, 7rem);
		font-weight: 580;
		line-height: 0.96;
		letter-spacing: -0.075em;
	}
	.error-page span {
		color: var(--accent);
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 1.6rem;
		margin-top: 2rem;
	}
</style>
