<script lang="ts">
	import { onMount } from "svelte";
	import {
		clearTransit,
		gatherToOrbit,
		getPhase,
		registerArchiveShatter,
		startBreak,
		type SnapshotParticle
	} from "@/lib/orbTransit";

	type Particle = {
		deg: number;
		degSpeed: number;
		orbWidth: number;
		orbHeight: number;
		pulse: number;
		pulseSpeed: number;
	};

	let {
		seed = "archive",
		centerXRatio = 0.5,
		centerYRatio = 0.5
	}: {
		seed?: string;
		centerXRatio?: number;
		centerYRatio?: number;
	} = $props();

	let canvas: HTMLCanvasElement;
	const particleCount = 1200;
	const warmUp = 1800;

	function hashSeed(value: string) {
		let hash = 2166136261;
		for (let i = 0; i < value.length; i++) {
			hash ^= value.charCodeAt(i);
			hash = Math.imul(hash, 16777619);
		}
		return hash >>> 0;
	}

	function mulberry32(start: number) {
		let state = start;
		return () => {
			state |= 0;
			state = (state + 0x6d2b79f5) | 0;
			let t = Math.imul(state ^ (state >>> 15), 1 | state);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}

	onMount(() => {
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		let width = 0;
		let height = 0;
		let centerX = 0;
		let centerY = 0;
		let originX = 0;
		let originY = 0;
		let frame = 0;
		let particles: Particle[] = [];
		let running = true;
		let broken = false;
		const seedValue = hashSeed(seed);
		const returning = getPhase() === "bounce" || getPhase() === "gather";

		function resize() {
			const parent = canvas.parentElement;
			if (!parent) return;
			const rect = parent.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const nextWidth = Math.max(1, Math.floor(rect.width));
			const nextHeight = Math.max(1, Math.floor(rect.height));
			const changed = nextWidth !== width || nextHeight !== height;
			width = nextWidth;
			height = nextHeight;
			originX = rect.left;
			originY = rect.top;
			canvas.width = Math.floor(width * dpr);
			canvas.height = Math.floor(height * dpr);
			canvas.style.width = `${width}px`;
			canvas.style.height = `${height}px`;
			ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
			centerX = width * centerXRatio;
			centerY = height * centerYRatio;
			return changed;
		}

		function seedParticles() {
			const rand = mulberry32(seedValue);
			const eccentricity = 0.82 + rand() * 0.28;
			const speedScale = 0.88 + rand() * 0.28;
			const spinDir = rand() > 0.5 ? 1 : -1;
			particles = [];
			let degSpeed = 0;
			const maxRadius = Math.min(width, height) * 0.48;
			const degSpeedInc = 0.000045 * speedScale;
			const orbWidthInc = maxRadius / particleCount;
			for (let i = 0; i < particleCount; i++) {
				degSpeed += degSpeedInc;
				const orbWidth = orbWidthInc * (i + 1);
				particles.push({
					deg: rand() * Math.PI * 2,
					degSpeed: degSpeed * spinDir,
					orbWidth,
					orbHeight: orbWidth * eccentricity,
					pulse: Math.floor(rand() * 255),
					pulseSpeed: 0.85 + (i % 5) * 0.08 + (rand() - 0.5) * 0.12
				});
			}
			for (let i = 0; i < warmUp; i++) step();
		}

		function orbitalHomes() {
			const rand = mulberry32(seedValue);
			const eccentricity = 0.82 + rand() * 0.28;
			const maxRadius = Math.min(width, height) * 0.48;
			const orbWidthInc = maxRadius / particleCount;
			const stride = Math.max(1, Math.ceil(particleCount / 900));
			const homes: { x: number; y: number }[] = [];
			for (let i = 0; i < particleCount; i += stride) {
				const orbWidth = orbWidthInc * (i + 1);
				const deg = rand() * Math.PI * 2;
				homes.push({
					x: originX + centerX + Math.sin(deg) * orbWidth,
					y: originY + centerY + Math.cos(deg) * orbWidth * eccentricity
				});
			}
			return homes;
		}

		function step() {
			for (const particle of particles) {
				particle.deg += particle.degSpeed;
				particle.pulse += particle.pulseSpeed;
				if (particle.pulse >= 255 || particle.pulse <= 0) {
					particle.pulseSpeed = -particle.pulseSpeed;
					particle.pulse += particle.pulseSpeed;
				}
			}
		}

		function draw() {
			ctx!.clearRect(0, 0, width, height);
			if (broken) return;
			const size = Math.max(2.6, Math.min(width, height) * 0.0048 + 1);
			for (const particle of particles) {
				const t = particle.pulse / 255;
				const r = Math.floor(90 + t * 165);
				const g = Math.floor(28 + t * 72);
				const b = Math.floor(24 + t * 58);
				const alpha = 0.16 + t * 0.38;
				ctx!.fillStyle = `rgba(${r},${g},${b},${alpha})`;
				ctx!.fillRect(
					centerX + Math.sin(particle.deg) * particle.orbWidth,
					centerY + Math.cos(particle.deg) * particle.orbHeight,
					size,
					size
				);
			}
		}

		function snapshot(): SnapshotParticle[] {
			resize();
			const size = Math.max(2.6, Math.min(width, height) * 0.0048 + 1);
			const stride = Math.max(1, Math.ceil(particles.length / 900));
			const points: SnapshotParticle[] = [];
			for (let i = 0; i < particles.length; i += stride) {
				const particle = particles[i]!;
				points.push({
					x: originX + centerX + Math.sin(particle.deg) * particle.orbWidth,
					y: originY + centerY + Math.cos(particle.deg) * particle.orbHeight,
					pulse: particle.pulse,
					pulseSpeed: particle.pulseSpeed,
					size
				});
			}
			return points;
		}

		function shatter() {
			if (broken || reduceMotion.matches || particles.length === 0) return;
			const points = snapshot();
			broken = true;
			cancelAnimationFrame(frame);
			canvas.style.opacity = "0";
			startBreak(points);
		}

		const unregister = registerArchiveShatter(shatter);

		function tick() {
			if (!running || broken) return;
			step();
			draw();
			frame = requestAnimationFrame(tick);
		}

		function startLocalField() {
			cancelAnimationFrame(frame);
			broken = false;
			canvas.style.opacity = "1";
			resize();
			seedParticles();
			draw();
			if (!reduceMotion.matches) frame = requestAnimationFrame(tick);
		}

		function absorbReturn() {
			resize();
			const homes = orbitalHomes();
			// Spin the real field under the overlay so the handoff isn't an empty beat.
			cancelAnimationFrame(frame);
			broken = false;
			seedParticles();
			draw();
			canvas.style.opacity = "0";
			if (!reduceMotion.matches) frame = requestAnimationFrame(tick);
			gatherToOrbit(homes, () => {
				if (!running) return;
				canvas.style.opacity = "1";
				clearTransit();
			});
		}

		const observer = new ResizeObserver(() => {
			if (broken) return;
			if (resize()) {
				if (!returning) seedParticles();
			}
			draw();
		});
		observer.observe(canvas.parentElement ?? canvas);
		reduceMotion.addEventListener("change", startLocalField);

		if (returning && !reduceMotion.matches) {
			absorbReturn();
		} else {
			startLocalField();
		}

		return () => {
			running = false;
			unregister();
			cancelAnimationFrame(frame);
			observer.disconnect();
			reduceMotion.removeEventListener("change", startLocalField);
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		display: block;
		width: 100%;
		height: 100%;
		transition: opacity 120ms linear;
	}
</style>
