<footer>
	<div class="wrap foot">
		<div class="eyebrow">© {new Date().getFullYear()} Michael Munsie</div>
		<nav aria-label="Elsewhere">
			<a href="https://github.com/mikemunsie">GitHub ↗</a>
			<a href="https://www.linkedin.com/in/michaelmunsie">LinkedIn ↗</a>
			<a href="https://munstrography.com">Photography ↗</a>
			<a href="mailto:munstrography@gmail.com">Email ↗</a>
		</nav>
	</div>
</footer>

<style>
	footer {
		position: relative;
		border-top: none;
	}
	footer::before {
		content: "";
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		height: 1px;
		background: var(--line);
		pointer-events: none;
		box-shadow: var(--line-ghost, 0 0 transparent);
	}
	:global(html[data-glitch="1"]) footer::before {
		animation: rule-glitch 420ms steps(1, end);
	}
	@keyframes rule-glitch {
		0%,
		100% {
			transform: none;
			opacity: 1;
		}
		15% {
			transform: translate(-4px, 1px) scaleX(1.015);
			opacity: 0.85;
		}
		35% {
			transform: translate(5px, -1px) scaleX(0.98);
		}
		55% {
			transform: translate(-3px, 0) scaleX(1.02);
			opacity: 0.7;
		}
		75% {
			transform: translate(2px, 1px);
		}
	}
	.foot,
	nav {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 1.25rem;
	}
	.foot {
		padding-block: 1.8rem;
		justify-content: space-between;
		color: var(--muted);
	}
	nav a {
		font-size: 0.82rem;
		padding-block: 0.4rem;
	}
	nav a:hover {
		color: var(--accent);
	}
</style>
