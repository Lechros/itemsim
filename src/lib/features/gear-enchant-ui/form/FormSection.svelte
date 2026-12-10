<script lang="ts">
	import { cn } from '#lib/utils/index.ts';
	import type { Snippet } from 'svelte';

	let { children, class: className }: { children?: Snippet; class?: string } = $props();
</script>

<section class={cn('@container/enchant flex flex-col gap-8 border-b px-5 py-4', className)}>
	{@render children?.()}
</section>
