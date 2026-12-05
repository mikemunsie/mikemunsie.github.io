<script lang="ts">
	import "../app.css";
	import Footer from "@/components/Footer.svelte";
	import Header from "@/components/Header.svelte";
	import OrbTransit from "@/components/OrbTransit.svelte";
	let { children } = $props();
</script>

<Header />
<main id="main-content" tabindex="-1">
	{@render children()}
</main>
<Footer />
<OrbTransit />
