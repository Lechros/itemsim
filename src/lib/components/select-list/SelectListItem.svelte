<script lang="ts">
	import { Highlight } from '#lib/components/highlight/index.ts';
	import { Toggle } from '#lib/components/ui/toggle/index.ts';
	import { cn } from '#lib/utils/index.ts';
	import { Check } from '@lucide/svelte';
	import { getContext, type Snippet } from 'svelte';
	import type { SelectListContextType } from './types';

	let {
		value,
		label,
		highlight,
		selected = $bindable(false),
		onSelect,
		onDeselect,
		children,
		class: className
	}: {
		value: string;
		label: string;
		highlight?: string;
		selected?: boolean;
		onSelect?: () => void;
		onDeselect?: () => void;
		children?: Snippet;
		class?: string;
	} = $props();

	const { toggle, isSelected } = getContext<SelectListContextType>('SelectList');

	$effect(() => {
		selected = isSelected(value);
	});
</script>

<Toggle
	class={cn('h-12 w-full justify-start', className)}
	title={label}
	aria-label={label}
	bind:pressed={() => isSelected(value), () => toggle(value)}
	onPressedChange={(v) => (v ? onSelect?.() : onDeselect?.())}
>
	{@render children?.()}
	<span class="min-w-0 flex-1 truncate text-start">
		{#if highlight}
			<Highlight text={label} {highlight} />
		{:else}
			{label}
		{/if}
	</span>
	{#if isSelected(value)}
		<div class="shrink-0 p-2">
			<Check />
		</div>
	{/if}
</Toggle>
