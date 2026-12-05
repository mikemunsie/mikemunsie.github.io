<script>
	import Highlight from "svelte-highlight/Highlight.svelte";

	/** Multiline samples are written as `\`\ncode\n\``. Drop that framing blank line. */
	export let code = "";
	export let language;

	$: trimmed = String(code ?? "")
		.replace(/^\n/, "")
		.trimEnd();
</script>

<Highlight {...$$restProps} {language} code={trimmed} />
