import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import generateRoutes from "./generateRoutes.js";

const src = fileURLToPath(new URL("./src", import.meta.url));
/** Project Pages path (e.g. `/munstrocity.com`). Empty for custom domains / S3. */
const base = process.env.BASE_PATH ?? "";

/** Rewrite root-absolute `/images/...` URLs so they work under `paths.base`. */
function prefixImagePaths() {
	return {
		name: "prefix-image-paths",
		enforce: "pre" as const,
		transform(code: string, id: string) {
			if (!base) return null;
			if (id.includes("node_modules")) return null;
			if (!/\.(svelte|css|js|ts)$/.test(id)) return null;
			if (!code.includes("/images/")) return null;
			const next = code
				.replaceAll('"/images/', `"${base}/images/`)
				.replaceAll("'/images/", `'${base}/images/`)
				.replaceAll('url("/images/', `url("${base}/images/`)
				.replaceAll("url('/images/", `url('${base}/images/`)
				.replaceAll("url(/images/", `url(${base}/images/`);
			return next === code ? null : next;
		},
	};
}

export default defineConfig({
	plugins: [
		prefixImagePaths(),
		tailwindcss(),
		sveltekit({
			adapter: adapter({
				pages: "build",
				assets: "build",
				fallback: "404.html",
				precompress: false,
				strict: true
			}),
			alias: {
				"@": src
			},
			paths: {
				base,
				relative: false
			},
			// GitHub Pages serves /path/ via path/index.html, not path.html.
			trailingSlash: base ? "always" : "never",
			prerender: {
				entries: ["/"],
				handleHttpError: base ? "warn" : undefined,
			},
		}),
		generateRoutes()
	],
	resolve: {
		alias: [
			{
				find: /^svelte-highlight$/,
				replacement: fileURLToPath(new URL("./src/lib/Highlight.svelte", import.meta.url))
			},
			{ find: "@", replacement: src }
		]
	}
});
