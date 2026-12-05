<script lang="ts">
	const shots = [
		{
			src: "/images/photoscout/iphone-1.jpg",
			alt: "PhotoScout map of photo locations in Dallas"
		},
		{
			src: "/images/photoscout/iphone-2.jpg",
			alt: "A PhotoScout location post with directions"
		},
		{
			src: "/images/photoscout/iphone-3.jpg",
			alt: "PhotoScout home feed and top scouters"
		},
		{
			src: "/images/photoscout/iphone-4.jpg",
			alt: "PhotoScout lists for liked and shared spots"
		}
	];
</script>

<h2>I published my first app 🎉</h2>

<div class="not-prose carousel" aria-label="PhotoScout screenshots">
	{#each shots as shot, i (shot.src)}
		<figure>
			<img
				src={shot.src}
				alt={shot.alt}
				width="416"
				height="900"
				loading={i === 0 ? "eager" : "lazy"}
				decoding="async"
			/>
			<figcaption class="eyebrow">{String(i + 1).padStart(2, "0")} / 04</figcaption>
		</figure>
	{/each}
</div>

<p>
	PhotoScout is a community for finding and saving great photo locations — maps, lists,
	collaboration, and activity in one place. I had this concept a few years back to build an app
	where you can easily find and share locations - mainly for car photography. I would previously
	have to share links via Google Maps and then forget all the information about a particular spot.
</p>

<p>
	Over time I brought in AI for describing images, looking up locations from a user prompt, and
	connected my entire workflow with Grok Bot to get updates on how my app is doing.
</p>

<p>At the time of this writing, PhotoScout has about 700 users with around 300 locations in DFW.</p>

<p><strong>Technology used:</strong></p>
<ul>
	<li>AI: Claude Haiku, Amazon Rekognition</li>
	<li>
		<strong>Frontend:</strong> Vue 3, Ionic Vue, Vite, Pinia, and Vue Router, with Leaflet and the Google
		Maps JS API for maps
	</li>
	<li>
		<strong>Mobile:</strong> Capacitor 4 for iOS and Android, plus Sign in with Apple and Google Auth
	</li>
	<li>
		<strong>Backend:</strong> Node.js, Express 4, and tRPC 11 — all API traffic goes through tRPC, with
		no REST endpoints
	</li>
	<li>
		<strong>Database:</strong> PostgreSQL 17 with PostGIS for geospatial queries, using Drizzle ORM
	</li>
	<li>
		<strong>Auth and storage:</strong> Google Sign-In and Sign in with Apple, JWT access/refresh tokens,
		and image uploads to AWS S3 (resized with Sharp)
	</li>
	<li>
		<strong>Infra and tooling:</strong> pnpm monorepo (<code>api</code>, <code>photo-scout</code>,
		<code>shared</code>), deployed to EC2 (API), S3 + CloudFront (web), with Zod for validation.
	</li>
</ul>

<style>
	.carousel {
		display: flex;
		gap: 1rem;
		margin-block: 2rem 0.5rem;
		padding-bottom: 0.75rem;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x mandatory;
		scroll-padding-inline: 0.25rem;
		-webkit-overflow-scrolling: touch;
		scrollbar-color: var(--line) transparent;
	}
	.carousel:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 4px;
	}
	.carousel figure {
		flex: 0 0 min(42vw, 11.5rem);
		margin: 0;
		scroll-snap-align: start;
	}
	.carousel img {
		display: block;
		width: 100%;
		height: auto;
		border: 1px solid var(--line);
		border-radius: 1.15rem;
		background: var(--surface);
	}
	.carousel figcaption {
		color: var(--muted);
		margin-top: 0.65rem;
	}
</style>
