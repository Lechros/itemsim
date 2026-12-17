<script lang="ts">
	import type { Snippet } from 'svelte';

	const { children, buttons = false }: { children?: Snippet; buttons?: boolean } = $props();
</script>

<div
	class={[
		'@form-wide/enchant:flex-row @form-wide/enchant:items-center @form-wide/enchant:justify-end flex flex-col gap-2',
		buttons
			? '@max-form-wide/enchant:grid @form-wide/enchant:flex-wrap max-w-full min-w-0 wrap-anywhere has-[>button:nth-child(2):last-child]:grid-cols-2 [&>button]:h-auto [&>button]:min-h-8 [&>button]:max-w-full [&>button]:whitespace-normal'
			: 'shrink-0'
	]}
>
	{@render children?.()}
</div>
