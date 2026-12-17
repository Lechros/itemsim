<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.ts';
	import { cn } from '#lib/utils/index.ts';
	import { ArrowLeft } from '@lucide/svelte';
	import type { Snippet } from 'svelte';

	let { class: className, children }: { class?: string; children: Snippet } = $props();
</script>

<header
	class={cn(
		'bg-background sticky top-0 z-50 flex h-14 shrink-0 items-center gap-1 px-2 md:hidden',
		className
	)}
>
	<Button variant="ghost" size="icon" class="size-10" href="/" aria-label="인벤토리로 돌아가기">
		<ArrowLeft class="size-5" />
	</Button>
	{@render children()}
</header>
