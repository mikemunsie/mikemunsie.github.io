<script lang="ts">
	import { resolve } from "$app/paths";
	import { page } from "$app/state";
	import OrbitMark from "./OrbitMark.svelte";

	const archive = $derived(
		page.url.pathname === "/" ||
			page.url.pathname === "/code" ||
			page.url.pathname === "/projects" ||
			page.url.pathname === "/archive"
	);
	const home = $derived(page.url.pathname === "/");
	const homeHref = resolve("/");
	const wordmarkSrc = resolve("/images/munstrocity-wordmark.png");

	$effect(() => {
		if (!home) {
			delete document.documentElement.dataset.glitch;
			return;
		}
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			return;
		}

		const burstMs = 420;
		let burstTimer: ReturnType<typeof setTimeout> | null = null;

		function clearBurst() {
			delete document.documentElement.dataset.glitch;
			if (burstTimer) {
				clearTimeout(burstTimer);
				burstTimer = null;
			}
		}

		function glitch() {
			document.documentElement.dataset.glitch = "1";
			burstTimer = setTimeout(clearBurst, burstMs);
		}

		const interval = setInterval(glitch, 10_000);
		return () => {
			clearInterval(interval);
			clearBurst();
		};
	});
</script>

<a href="#main-content" class="skip">Skip to content</a>
<header>
	<div class="wrap bar">
		<a class="brand" href={homeHref} aria-label="Munstrocity home">
			<span class="mark"><OrbitMark /></span>
			<span
				class="wordmark-glitch"
				style={`--wordmark: url(${JSON.stringify(wordmarkSrc)})`}
			>
				<img
					class="wordmark"
					src={wordmarkSrc}
					width="900"
					height="196"
					alt="Munstrocity"
				/>
			</span>
		</a>
		<nav aria-label="Main navigation">
			<a class:active={archive} href={homeHref} aria-current={archive ? "page" : undefined}
				>Archive</a
			>
			<a href="https://munstrography.com">Photography <span aria-hidden="true">↗</span></a>
		</nav>
		<a
			class="github"
			href="https://github.com/mikemunsie"
			target="_blank"
			rel="noopener noreferrer"
			aria-label="GitHub"
		>
			<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
				<path
					d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58 0-.28-.01-1.02-.02-2-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .11-.78.42-1.3.76-1.6-2.66-.3-5.46-1.33-5.46-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.62-5.48 5.92.43.37.81 1.1.81 2.22 0 1.6-.01 2.89-.01 3.29 0 .32.22.7.82.58A12.01 12.01 0 0 0 24 12c0-6.63-5.37-12-12-12Z"
				/>
			</svg>
		</a>
	</div>
</header>

<style>
	header {
		position: relative;
		z-index: 6;
		border-bottom: none;
	}
	header::after {
		content: "";
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 1px;
		background: var(--line);
		pointer-events: none;
		box-shadow: var(--line-ghost, 0 0 transparent);
	}
	.bar {
		min-height: 76px;
		display: flex;
		align-items: center;
		gap: clamp(18px, 3.2vw, 55px);
	}
	.brand {
		display: inline-flex;
		align-items: center;
		margin-right: auto;
		line-height: 0;
	}
	.mark {
		display: inline-flex;
		align-items: center;
		flex-shrink: 0;
		color: var(--accent);
		margin-right: 10px;
	}
	.mark :global(svg) {
		width: clamp(1.55rem, 2.6vw, 2.05rem);
		height: clamp(1.55rem, 2.6vw, 2.05rem);
	}
	.wordmark-glitch {
		position: relative;
		display: inline-flex;
		isolation: isolate;
	}
	.wordmark-glitch::before,
	.wordmark-glitch::after {
		content: "";
		position: absolute;
		inset: 0;
		background: center / contain no-repeat var(--wordmark);
		opacity: 0;
		pointer-events: none;
		mix-blend-mode: screen;
	}
	.wordmark {
		display: block;
		width: auto;
		height: clamp(1.55rem, 2.6vw, 2.05rem);
		max-width: min(52vw, 15.5rem);
	}
	:global(html[data-glitch="1"]) .wordmark-glitch {
		animation: brand-glitch 420ms steps(1, end);
	}
	:global(html[data-glitch="1"]) .wordmark-glitch::before {
		animation: brand-glitch-left 420ms steps(1, end);
	}
	:global(html[data-glitch="1"]) .wordmark-glitch::after {
		animation: brand-glitch-right 420ms steps(1, end);
	}
	:global(html[data-glitch="1"]) header::after {
		animation: rule-glitch 420ms steps(1, end);
	}
	@keyframes brand-glitch {
		0%,
		100% {
			transform: none;
			filter: none;
		}
		12% {
			transform: translate(1px, -1px);
			filter: contrast(1.15) saturate(1.4);
		}
		28% {
			transform: translate(-2px, 1px) skewX(-4deg);
			filter: contrast(1.35) brightness(1.1);
		}
		44% {
			transform: translate(2px, 0) skewX(3deg);
		}
		62% {
			transform: translate(-1px, 1px);
			filter: contrast(1.2);
		}
		78% {
			transform: translate(1px, -1px) skewX(-1deg);
		}
	}
	@keyframes brand-glitch-left {
		0%,
		100% {
			opacity: 0;
			transform: none;
			clip-path: none;
			filter: none;
		}
		12%,
		70% {
			opacity: 0.9;
			transform: translate(-3px, 0);
			filter: sepia(1) saturate(8) hue-rotate(320deg);
			clip-path: inset(12% 0 58% 0);
		}
		40% {
			opacity: 0.75;
			transform: translate(-5px, 1px);
			filter: sepia(1) saturate(8) hue-rotate(320deg);
			clip-path: inset(48% 0 22% 0);
		}
	}
	@keyframes brand-glitch-right {
		0%,
		100% {
			opacity: 0;
			transform: none;
			clip-path: none;
			filter: none;
		}
		18%,
		74% {
			opacity: 0.85;
			transform: translate(3px, 0);
			filter: sepia(1) saturate(8) hue-rotate(160deg);
			clip-path: inset(35% 0 40% 0);
		}
		48% {
			opacity: 0.7;
			transform: translate(5px, -1px);
			filter: sepia(1) saturate(8) hue-rotate(160deg);
			clip-path: inset(8% 0 62% 0);
		}
	}
	@keyframes rule-glitch {
		0%,
		100% {
			transform: none;
			opacity: 1;
		}
		15% {
			transform: translate(4px, -1px) scaleX(1.01);
			opacity: 0.85;
		}
		35% {
			transform: translate(-5px, 1px) scaleX(0.985);
		}
		55% {
			transform: translate(3px, 0) scaleX(1.02);
			opacity: 0.7;
		}
		75% {
			transform: translate(-2px, -1px);
		}
	}
	nav {
		display: flex;
		align-items: center;
		gap: clamp(15px, 2.4vw, 38px);
	}
	nav a {
		display: inline-flex;
		align-items: center;
		gap: 0.4em;
		font-size: 0.85rem;
		padding-block: 12px;
		color: var(--muted);
	}
	nav a.active {
		color: var(--paper);
	}
	nav a.active::before {
		content: "";
		width: 5px;
		height: 5px;
		background: var(--accent);
		border-radius: 50%;
		margin-right: 2px;
	}
	nav a:hover,
	.github:hover {
		color: var(--accent);
	}
	.github {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-left: 1px solid var(--line);
		margin-left: 0.15rem;
		padding: 0.35rem 0 0.35rem clamp(14px, 2.4vw, 28px);
		color: var(--muted);
		box-shadow: var(--line-ghost, 0 0 transparent);
	}
	.skip {
		position: absolute;
		top: -5rem;
		left: 1rem;
		z-index: 20;
		padding: 10px;
		background: var(--paper);
		color: var(--bg);
	}
	.skip:focus {
		top: 1rem;
	}
	@media (max-width: 700px) {
		.bar {
			min-height: 64px;
		}
		.github {
			padding-left: 14px;
		}
	}
	@media (max-width: 520px) {
		.mark {
			margin-right: 8px;
		}
		.mark :global(svg) {
			width: 1.35rem;
			height: 1.35rem;
		}
		.wordmark {
			height: 1.35rem;
			max-width: min(48vw, 11.5rem);
		}
	}
	@media (max-width: 340px) {
		.bar,
		nav {
			gap: 10px;
		}
	}
</style>
