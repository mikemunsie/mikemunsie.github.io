export type TransitParticle = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	pulse: number;
	pulseSpeed: number;
	size: number;
	alpha: number;
	targetX: number;
	targetY: number;
	accent: boolean;
};

export type GatherTarget = {
	x: number;
	y: number;
	accent?: boolean;
};

export type TransitPhase = "idle" | "break" | "bounce" | "gather" | "fade";

export type SnapshotParticle = {
	x: number;
	y: number;
	pulse?: number;
	pulseSpeed?: number;
	size?: number;
};

type Listener = () => void;
type GatherMode = "title" | "orbit";

const listeners = new Set<Listener>();

/** How long the explosion holds before route change. */
export const EXIT_HOLD_MS = 560;
/** Page chrome fade-out duration. */
export const PAGE_FADE_MS = 560;

let phase: TransitPhase = "idle";
let particles: TransitParticle[] = [];
let gatherHold = 0;
let settledFrames = 0;
let gatherMode: GatherMode = "title";
let onOrbitSettled: null | (() => void) = null;
let allowNextNav = false;
let exitTimer: ReturnType<typeof setTimeout> | null = null;
let pendingHref: string | null = null;
let archiveShatter: null | (() => void) = null;
/** Only home→article should gather onto the title. */
let expectTitleGather = false;

function notify() {
	if (typeof document !== "undefined") {
		document.documentElement.dataset.orbPhase = phase;
		document.documentElement.dataset.orbCount = String(particles.length);
	}
	for (const listener of listeners) listener();
}

function rand() {
	return Math.random();
}

export function subscribe(listener: Listener) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export function getPhase() {
	return phase;
}

export function getParticles() {
	return particles;
}

export function isActive() {
	return phase !== "idle" && particles.length > 0;
}

function pageChrome() {
	return document.querySelectorAll<HTMLElement>("header, main, footer");
}

/** Fade page chrome out while orbitals stay on the overlay. */
export function beginPageExit() {
	if (typeof document === "undefined") return;
	document.documentElement.dataset.orbExit = "1";
	for (const el of pageChrome()) {
		el.style.setProperty("transition", `opacity ${PAGE_FADE_MS}ms ease`, "important");
		el.style.setProperty("opacity", "0", "important");
		el.style.setProperty("pointer-events", "none", "important");
	}
}

export function endPageExit() {
	if (typeof document === "undefined") return;
	delete document.documentElement.dataset.orbExit;
	for (const el of pageChrome()) {
		el.style.removeProperty("transition");
		el.style.removeProperty("opacity");
		el.style.removeProperty("pointer-events");
	}
}

export function clearTransit() {
	phase = "idle";
	particles = [];
	gatherHold = 0;
	settledFrames = 0;
	gatherMode = "title";
	onOrbitSettled = null;
	expectTitleGather = false;
	pendingHref = null;
	if (exitTimer) {
		clearTimeout(exitTimer);
		exitTimer = null;
	}
	endPageExit();
	if (typeof document !== "undefined") {
		delete document.documentElement.dataset.orbPhase;
		delete document.documentElement.dataset.orbCount;
	}
	notify();
}

export function isHoldingExit() {
	return exitTimer != null;
}

export function armNavPass() {
	allowNextNav = true;
}

export function consumeNavPass() {
	if (!allowNextNav) return false;
	allowNextNav = false;
	return true;
}

export function markExpectTitleGather() {
	expectTitleGather = true;
}

export function consumeExpectTitleGather() {
	if (!expectTitleGather) return false;
	expectTitleGather = false;
	return true;
}

/** Archive OrbField registers its shatter callback while mounted. */
export function registerArchiveShatter(fn: () => void) {
	archiveShatter = fn;
	return () => {
		if (archiveShatter === fn) archiveShatter = null;
	};
}

/**
 * Keep the current page up while orbitals explode, then run `proceed`
 * (typically goto).
 */
export function holdExitThen(href: string, proceed: () => void) {
	pendingHref = href;
	beginPageExit();
	if (exitTimer) clearTimeout(exitTimer);
	exitTimer = setTimeout(() => {
		exitTimer = null;
		const next = pendingHref;
		pendingHref = null;
		if (!next) return;
		armNavPass();
		window.setTimeout(proceed, 0);
	}, EXIT_HOLD_MS);
}

/** Shatter from the mounted archive field, if any. */
export function shatterArchive() {
	if (!archiveShatter) return false;
	archiveShatter();
	return getPhase() === "bounce" || getPhase() === "break";
}

/** Shatter archive orbitals into free-flying bounce mode. */
export function startBreak(snapshot: SnapshotParticle[]) {
	if (snapshot.length === 0) return;
	const w = window.innerWidth;
	const h = window.innerHeight;
	particles = snapshot.map((point) => {
		const angle = rand() * Math.PI * 2;
		const speed = 3.4 + rand() * 7.2;
		return {
			x: point.x,
			y: point.y,
			vx: Math.cos(angle) * speed,
			vy: Math.sin(angle) * speed,
			pulse: point.pulse ?? rand() * 255,
			pulseSpeed: point.pulseSpeed ?? 0.9 + rand() * 1.2,
			size: point.size ?? 2.5 + rand() * 2,
			alpha: 0.92,
			targetX: point.x,
			targetY: point.y,
			accent: false
		};
	});
	for (const particle of particles) {
		particle.x = Math.min(w - 4, Math.max(4, particle.x));
		particle.y = Math.min(h - 4, Math.max(4, particle.y));
	}
	phase = "bounce";
	gatherHold = 0;
	settledFrames = 0;
	gatherMode = "title";
	notify();
}

/** Burst particles from the blog title (or viewport) when leaving an article. */
export function startBlogExitBurst() {
	const title = document.querySelector(".title-stage h1");
	const rect = title?.getBoundingClientRect();
	const cx = rect ? rect.left + rect.width * 0.45 : window.innerWidth * 0.35;
	const cy = rect ? rect.top + rect.height * 0.5 : window.innerHeight * 0.32;
	const count = 650;
	const snapshot: SnapshotParticle[] = Array.from({ length: count }, () => ({
		x: cx + (rand() - 0.5) * Math.max(48, (rect?.width ?? 220) * 0.55),
		y: cy + (rand() - 0.5) * Math.max(36, (rect?.height ?? 120) * 0.55),
		pulse: rand() * 255,
		pulseSpeed: 0.9 + rand() * 1.2,
		size: 2.5 + rand() * 2
	}));
	startBreak(snapshot);
}

/**
 * Pull bouncing particles onto title glyph targets, hold, then fade out.
 * No-ops when idle (article→article / cold loads should not spawn particles).
 */
export function gatherToTitle(targets: GatherTarget[]) {
	if (targets.length === 0 || typeof window === "undefined") return;
	if (phase !== "bounce" && phase !== "break") return;

	gatherMode = "title";
	onOrbitSettled = null;
	for (let i = 0; i < particles.length; i++) {
		const target = targets[i % targets.length]!;
		const particle = particles[i]!;
		particle.targetX = target.x;
		particle.targetY = target.y;
		particle.accent = Boolean(target.accent);
	}
	phase = "gather";
	gatherHold = 0;
	settledFrames = 0;
	notify();
}

/** Pull bouncing particles into archive orbital homes, then hand off. */
export function gatherToOrbit(targets: GatherTarget[], onSettled?: () => void) {
	if (targets.length === 0 || typeof window === "undefined") return;
	if (particles.length === 0) {
		onSettled?.();
		return;
	}

	gatherMode = "orbit";
	onOrbitSettled = onSettled ?? null;
	for (let i = 0; i < particles.length; i++) {
		const target = targets[i % targets.length]!;
		const particle = particles[i]!;
		particle.targetX = target.x;
		particle.targetY = target.y;
		particle.accent = false;
	}
	phase = "gather";
	gatherHold = 0;
	settledFrames = 0;
	notify();
}

export function stepTransit(width: number, height: number) {
	if (phase === "idle" || particles.length === 0) return false;

	let moving = false;
	let nearSum = 0;

	for (const particle of particles) {
		particle.pulse += particle.pulseSpeed;
		if (particle.pulse >= 255 || particle.pulse <= 0) {
			particle.pulseSpeed = -particle.pulseSpeed;
			particle.pulse += particle.pulseSpeed;
		}

		if (phase === "break" || phase === "bounce") {
			particle.x += particle.vx;
			particle.y += particle.vy;
			if (particle.x <= 0 || particle.x >= width) {
				particle.vx *= -0.94;
				particle.x = Math.min(width - 1, Math.max(1, particle.x));
			}
			if (particle.y <= 0 || particle.y >= height) {
				particle.vy *= -0.94;
				particle.y = Math.min(height - 1, Math.max(1, particle.y));
			}
			particle.vx *= 0.997;
			particle.vy *= 0.997;
			moving = true;
			continue;
		}

		if (phase === "gather") {
			const dx = particle.targetX - particle.x;
			const dy = particle.targetY - particle.y;
			const dist = Math.hypot(dx, dy);
			nearSum += dist;
			particle.vx = particle.vx * 0.72 + dx * 0.1;
			particle.vy = particle.vy * 0.72 + dy * 0.1;
			particle.x += particle.vx;
			particle.y += particle.vy;
			particle.alpha = Math.min(1, particle.alpha + 0.04);
			moving = true;
			continue;
		}

		if (phase === "fade") {
			particle.alpha -= 0.018 + (particle.pulse / 255) * 0.01;
			particle.x += particle.vx * 0.35;
			particle.y += particle.vy * 0.35;
			particle.vx *= 0.96;
			particle.vy *= 0.96;
			if (particle.alpha > 0.02) moving = true;
		}
	}

	if (phase === "gather") {
		const avg = nearSum / particles.length;
		// Orbit handoff: take over as soon as particles are near homes (no hold beat).
		if (gatherMode === "orbit") {
			if (avg < 18) settledFrames += 1;
			else settledFrames = Math.max(0, settledFrames - 1);
			if (settledFrames > 8) {
				const done = onOrbitSettled;
				onOrbitSettled = null;
				done?.();
				return false;
			}
			return true;
		}

		if (avg < 7) settledFrames += 1;
		else settledFrames = Math.max(0, settledFrames - 1);

		if (settledFrames > 18) {
			gatherHold += 1;
			if (gatherHold > 28) {
				phase = "fade";
				for (const particle of particles) {
					particle.vx = (Math.random() - 0.5) * 1.4;
					particle.vy = (Math.random() - 0.5) * 1.4;
				}
				notify();
			}
		}
		return true;
	}

	if (phase === "fade") {
		if (!moving) {
			clearTransit();
			return false;
		}
		return true;
	}

	return moving;
}

export function isArticlePath(pathname: string) {
	return /^\/(code|projects)\/[^/]+/.test(pathname);
}

export function isArchivePath(pathname: string) {
	return (
		pathname === "/" || pathname === "/code" || pathname === "/projects" || pathname === "/archive"
	);
}
