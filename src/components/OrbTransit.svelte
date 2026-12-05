<script lang="ts">
	import { afterNavigate, beforeNavigate, goto } from "$app/navigation";
	import { onMount } from "svelte";
	import {
		clearTransit,
		consumeNavPass,
		endPageExit,
		getParticles,
		getPhase,
		holdExitThen,
		isActive,
		isArchivePath,
		isArticlePath,
		isHoldingExit,
		startBlogExitBurst,
		stepTransit,
		subscribe
	} from "@/lib/orbTransit";

	let canvas: HTMLCanvasElement;

	beforeNavigate(({ from, to, cancel }) => {
		if (consumeNavPass()) return;
		if (!from || !to) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			return;
		}

		const fromPath = from.url.pathname;
		const toPath = to.url.pathname;

		// Article → article: no particle theater.
		if (isArticlePath(fromPath) && isArticlePath(toPath)) {
			clearTransit();
			return;
		}

		// Article → archive: fade, explode, then land on home orbs.
		if (isArticlePath(fromPath) && isArchivePath(toPath)) {
			cancel();
			const href = `${to.url.pathname}${to.url.search}${to.url.hash}`;
			if (!isHoldingExit()) startBlogExitBurst();
			holdExitThen(href, () => {
				void goto(href);
			});
		}
	});

	afterNavigate(({ to }) => {
		endPageExit();
		if (to && isArchivePath(to.url.pathname) && getPhase() === "idle") {
			clearTransit();
		}
	});

	onMount(() => {
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		let width = 0;
		let height = 0;
		let frame = 0;
		let running = true;

		function resize() {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = Math.max(1, window.innerWidth);
			height = Math.max(1, window.innerHeight);
			canvas.width = Math.floor(width * dpr);
			canvas.height = Math.floor(height * dpr);
			canvas.style.width = `${width}px`;
			canvas.style.height = `${height}px`;
			ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
		}

		function draw() {
			ctx!.clearRect(0, 0, width, height);
			const particles = getParticles();
			for (const particle of particles) {
				if (particle.alpha <= 0.02) continue;
				const t = particle.pulse / 255;
				const r = Math.floor(90 + t * 165);
				const g = Math.floor(28 + t * 72);
				const b = Math.floor(24 + t * 58);
				const alpha = (0.22 + t * 0.42) * particle.alpha;
				ctx!.fillStyle = particle.accent
					? `rgba(255,110,90,${0.75 * particle.alpha})`
					: `rgba(${r},${g},${b},${alpha})`;
				ctx!.fillRect(particle.x, particle.y, particle.size, particle.size);
			}
		}

		function setVisible(next: boolean) {
			canvas.style.opacity = next ? "1" : "0";
		}

		function tick() {
			if (!running) return;
			if (reduceMotion.matches) {
				setVisible(false);
				return;
			}
			const active = isActive();
			setVisible(active);
			if (!active) return;
			const keepGoing = stepTransit(width, height);
			draw();
			if (keepGoing || getPhase() !== "idle") {
				frame = requestAnimationFrame(tick);
			} else {
				setVisible(false);
			}
		}

		function kick() {
			cancelAnimationFrame(frame);
			if (reduceMotion.matches || !isActive()) {
				setVisible(false);
				ctx!.clearRect(0, 0, width, height);
				return;
			}
			setVisible(true);
			resize();
			draw();
			frame = requestAnimationFrame(tick);
		}

		function onResize() {
			resize();
			if (isActive()) draw();
		}

		resize();
		const unsubscribe = subscribe(kick);
		window.addEventListener("resize", onResize);
		reduceMotion.addEventListener("change", kick);
		kick();

		return () => {
			running = false;
			cancelAnimationFrame(frame);
			unsubscribe();
			window.removeEventListener("resize", onResize);
			reduceMotion.removeEventListener("change", kick);
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: fixed;
		inset: 0;
		z-index: 10;
		pointer-events: none;
		opacity: 0;
		transition: opacity 160ms linear;
	}
</style>
