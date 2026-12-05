import { derived } from "svelte/store";

// https://svelte.dev/repl/8ab0d78cc9c84582a693ef9d520f461f?version=3.44.3
export default function (stores: any, callback: (value: any) => any, initial_value: any) {
	let guard: object | undefined;
	return derived(
		stores,
		($stores, set) => {
			const inner = (guard = {});
			set(initial_value);
			Promise.resolve(callback($stores)).then((value) => {
				if (guard === inner) {
					set(value);
				}
			});
		},
		initial_value
	);
}
