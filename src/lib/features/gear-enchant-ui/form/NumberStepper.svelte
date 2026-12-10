<script lang="ts">
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import { Minus, Plus } from '@lucide/svelte';
	import type { Snippet } from 'svelte';

	let {
		label,
		decrease,
		increase,
		unit,
		class: className,
		children
	}: {
		label: string;
		decrease?: () => void;
		increase?: () => void;
		unit?: string;
		class?: string;
		children: Snippet;
	} = $props();
</script>

<InputGroup.Root class={className} aria-label={label}>
	<InputGroup.Addon align="inline-start">
		<InputGroup.Button
			size="icon-xs"
			aria-label={label + ' 감소'}
			disabled={!decrease}
			onclick={decrease}
		>
			<Minus />
		</InputGroup.Button>
	</InputGroup.Addon>
	{@render children()}
	<InputGroup.Addon align="inline-end">
		{#if unit}<InputGroup.Text>{unit}</InputGroup.Text>{/if}
		<InputGroup.Button
			size="icon-xs"
			aria-label={label + ' 증가'}
			disabled={!increase}
			onclick={increase}
		>
			<Plus />
		</InputGroup.Button>
	</InputGroup.Addon>
</InputGroup.Root>
