<script lang="ts">
	const frames = [
		"A red Dodge Viper stands out against a black-and-white crowd",
		"A blue Subaru with bronze wheels parked by a metal fence",
		"A black McLaren photographed from the front quarter",
		"A blue Nissan Skyline with round taillights and a high rear wing",
		"A dark sports car facing the camera beneath the trees",
		"A black coupe seen from behind in the sun",
		"An orange Tesla Roadster parked between two cars",
		"Four exhaust tips below the rear grille of a black Lamborghini",
		"A red Lotus with black detailing seen from above",
		"A yellow Dodge Viper in a row of cars",
		"The engine of a Ferrari visible through its glass cover",
		"A red Ferrari parked nose-first beside a silver coupe",
		"A red Ferrari with a hood scoop beside a raised scissor door",
		"A charcoal Dodge Viper with a white door decal",
		"A yellow Dodge Viper coupe with a black rear wing",
		"A black Porsche convertible with tan seats at the meet",
		"A red Lexus LFA seen from behind with its spoiler raised",
		"A dark Ferrari seen from behind, with round red taillights",
		"A silver Cobra roadster, number 66, with its hood raised",
		"A red Toyota Supra with spectators gathered behind it"
	];
</script>

<div class="not-prose sheet" aria-label="Cars and Coffee contact sheet" role="group">
	{#each frames as alt, i}
		<a href={"/images/cars-coffee-4-7-15/" + (i + 1) + ".jpg"}>
			<img
				src={"/images/cars-coffee-4-7-15/" + (i + 1) + ".jpg"}
				{alt}
				loading={i < 2 ? "eager" : "lazy"}
				decoding="async"
			/>
			<span aria-hidden="true">{String(i + 1).padStart(2, "0")} &nbsp; / &nbsp; 20</span>
		</a>
	{/each}
</div>

<style>
	.sheet {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.75rem;
	}
	.sheet a {
		display: block;
		position: relative;
	}
	.sheet img {
		width: 100%;
		aspect-ratio: 1.5;
		object-fit: cover;
		margin: 0;
	}
	.sheet span {
		position: absolute;
		bottom: 8px;
		left: 8px;
		color: white;
		font: 0.6rem/1 var(--mono);
		background: #141414db;
		padding: 5px 7px;
	}
	.sheet a:hover span,
	.sheet a:focus-visible span {
		background: var(--accent);
		color: #141414;
	}
	@media (max-width: 500px) {
		.sheet {
			grid-template-columns: 1fr;
		}
	}
</style>
