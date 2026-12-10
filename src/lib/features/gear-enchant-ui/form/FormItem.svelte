<script lang="ts">
	import { cn } from '#lib/utils/index.ts';
	import type { Snippet } from 'svelte';

	const {
		children,
		wrap = false,
		class: className
	}: { children?: Snippet; wrap?: boolean; class?: string } = $props();
</script>

<div
	class={cn(
		'@form-wide/enchant:flex-row @form-wide/enchant:items-center @form-wide/enchant:justify-between flex flex-col gap-3',
		wrap && '@form-wide/enchant:flex-wrap',
		className
	)}
>
	{@render children?.()}
</div>
