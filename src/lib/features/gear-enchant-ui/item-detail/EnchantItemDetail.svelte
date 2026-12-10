<script lang="ts">
	import { ItemRawIcon } from '#lib/components/icons/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { XIcon } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import FormControl from '../form/FormControl.svelte';
	import FormSection from '../form/FormSection.svelte';

	let {
		name,
		icon,
		onDeselect,
		children,
		actions
	}: {
		name: string;
		icon?: string;
		onDeselect?: () => void;
		children: Snippet;
		actions: Snippet;
	} = $props();
</script>

<FormSection class="gap-3">
	<div class="flex min-h-9 items-center gap-2">
		{#if icon}
			<ItemRawIcon {icon} />
		{/if}
		<div class="min-w-0 text-sm font-medium wrap-anywhere">{name}</div>
		{#if onDeselect}
			<Button
				variant="ghost"
				size="icon"
				class="ml-auto"
				aria-label="{name} 선택 해제"
				onclick={onDeselect}
			>
				<XIcon />
			</Button>
		{/if}
	</div>
	{@render children()}
	<FormControl buttons>{@render actions()}</FormControl>
</FormSection>
