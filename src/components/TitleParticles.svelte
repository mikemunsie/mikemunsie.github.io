<script lang="ts">
	import { onMount } from "svelte";
	import { consumeExpectTitleGather, gatherToTitle, getPhase } from "@/lib/orbTransit";

	let { text }: { text: string } = $props();

	let titleEl: HTMLHeadingElement;
	let lines = $state([text]);

	function measureWidth(probe: CanvasRenderingContext2D, chunk: string, letterSpacing: number) {
		let width = 0;
		for (const char of chunk) {
			width += probe.measureText(char).width + letterSpacing;
		}
		return width - (chunk.length ? letterSpacing : 0);
	}

	function wrapTitle(value: string, maxWidth: number, font: string, letterSpacing: number) {
		const words = value.split(/\s+/).filter(Boolean);
		if (words.length <= 1) return [value];
		const probe = document.createElement("canvas").getContext("2d");
		if (!probe || maxWidth <= 0) return [value];
		probe.font = font;
		const next: string[] = [];
		let current = words[0]!;
		for (let i = 1; i < words.length; i++) {
			const candidate = `${current} ${words[i]}`;
			if (measureWidth(probe, candidate, letterSpacing) <= maxWidth) {
				current = candidate;
			} else {
				next.push(current);
				current = words[i]!;
			}
		}
		next.push(current);
		return next;
	}

	function sampleGlyphTargets(currentLines: string[]) {
		const style = getComputedStyle(titleEl);
		const font = style.font;
		const letterSpacing = Number.parseFloat(style.letterSpacing) || 0;
		const fontSize = Number.parseFloat(style.fontSize) || 48;
		const titleRect = titleEl.getBoundingClientRect();
		const lineNodes = [...titleEl.querySelectorAll(".line")];

		const off = document.createElement("canvas");
		const width = Math.max(1, Math.ceil(titleRect.width + 8));
		const height = Math.max(1, Math.ceil(titleRect.height + 8));
		off.width = width;
		off.height = height;
		const offCtx = off.getContext("2d");
		if (!offCtx) return [];

		offCtx.clearRect(0, 0, width, height);
		offCtx.font = font;
		offCtx.textBaseline = "alphabetic";
		offCtx.textAlign = "left";
		offCtx.fillStyle = "#fff";

		const metrics = offCtx.measureText("Mg");
		const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.78;
		const descent = metrics.actualBoundingBoxDescent || fontSize * 0.2;
		const glyphHeight = ascent + descent;

		let periodMinX = Infinity;
		let periodMinY = Infinity;
		let periodMaxY = -Infinity;

		currentLines.forEach((line, index) => {
			const node = lineNodes[index] as HTMLElement | undefined;
			if (!node) return;
			const lineRect = node.getBoundingClientRect();
			const localLeft = lineRect.left - titleRect.left;
			const localTop = lineRect.top - titleRect.top;
			const baseline = localTop + Math.max(0, (lineRect.height - glyphHeight) / 2) + ascent;

			let cursorX = localLeft;
			for (const char of line) {
				offCtx.fillText(char, cursorX, baseline);
				cursorX += offCtx.measureText(char).width + letterSpacing;
			}

			if (index === currentLines.length - 1) {
				periodMinX = cursorX - 1;
				periodMinY = baseline - ascent;
				periodMaxY = baseline + descent;
				offCtx.fillText(".", cursorX, baseline);
			}
		});

		const image = offCtx.getImageData(0, 0, width, height).data;
		const step = Math.max(2, Math.round(fontSize / 36));
		const targets: { x: number; y: number; accent: boolean }[] = [];
		for (let y = 0; y < height; y += step) {
			for (let x = 0; x < width; x += step) {
				const i = (y * width + x) * 4;
				if (image[i + 3]! < 30) continue;
				targets.push({
					x: titleRect.left + x,
					y: titleRect.top + y,
					accent: x >= periodMinX && y >= periodMinY && y <= periodMaxY
				});
			}
		}
		return targets;
	}

	onMount(() => {
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		if (reduceMotion.matches) return;

		let cancelled = false;
		let lastKey = "";
		let attempts = 0;

		function syncAndGather() {
			if (cancelled) return;
			const style = getComputedStyle(titleEl);
			const letterSpacing = Number.parseFloat(style.letterSpacing) || 0;
			const next = wrapTitle(text, titleEl.clientWidth, style.font, letterSpacing);
			const key = next.join("\n");
			const linesChanged = key !== lastKey;
			if (linesChanged) {
				lastKey = key;
				lines = next;
			}
			requestAnimationFrame(() => {
				if (cancelled) return;
				const run = () => {
					if (cancelled) return;
					const targets = sampleGlyphTargets(next);
					if (targets.length) {
						// Only settle after a home→article explode (never article→article).
						const phase = getPhase();
						if (phase !== "bounce" && phase !== "break") return;
						if (!consumeExpectTitleGather()) return;
						window.setTimeout(() => {
							if (!cancelled) gatherToTitle(targets);
						}, 60);
						return;
					}
					attempts += 1;
					if (attempts < 8) {
						window.setTimeout(syncAndGather, 50 * attempts);
					}
				};
				// Extra frame when wraps change so .line nodes exist before sampling.
				if (linesChanged) requestAnimationFrame(run);
				else run();
			});
		}

		void document.fonts.ready.then(() => {
			if (cancelled) return;
			// Wait for route swap + line wraps to settle.
			requestAnimationFrame(() => requestAnimationFrame(syncAndGather));
		});

		return () => {
			cancelled = true;
		};
	});
</script>

<div class="title-stage">
	<h1 bind:this={titleEl}>
		{#each lines as line, index (line + index)}
			<span class="line"
				>{line}{#if index === lines.length - 1}<span aria-hidden="true">.</span>{/if}</span
			>
		{/each}
	</h1>
</div>

<style>
	.title-stage {
		position: relative;
		z-index: 5;
		margin: clamp(1.8rem, 4vw, 3.75rem) 0 1.65rem;
	}
	h1 {
		max-width: 22ch;
		margin: 0;
		color: var(--paper);
		font-size: clamp(2.7rem, 6.7vw, 6.5rem);
		font-weight: 580;
		line-height: 0.99;
		letter-spacing: -0.065em;
		overflow-wrap: anywhere;
	}
	.line {
		display: block;
	}
	h1 span[aria-hidden] {
		color: var(--accent);
	}
</style>
