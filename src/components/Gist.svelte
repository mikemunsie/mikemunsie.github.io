<script lang="ts">
	let { url = "" }: { url?: string } = $props();
	const close = "<" + "/script>";
	const src = $derived(
		`data:text/html;charset=utf-8,<head><base target='_blank' /></head><body><script src='${url}'>${close}</body>`
	);
</script>

<iframe title="GitHub Gist" class="h-[350px] w-full" {src}></iframe>
