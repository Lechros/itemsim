<script lang="ts">
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import { Spinner } from '#lib/components/ui/spinner/index.ts';
	import { SearchIcon, XIcon } from '@lucide/svelte';

	let {
		value = $bindable(''),
		placeholder,
		loading = false,
		class: className,
		autofocus = false
	}: {
		value: string;
		placeholder: string;
		loading?: boolean;
		class?: string;
		autofocus?: boolean;
	} = $props();

	let showSpinner = $state(false);
	$effect(() => {
		if (!loading || !value.trim()) {
			showSpinner = false;
			return;
		}
		const timer = setTimeout(() => (showSpinner = true), 300);
		return () => clearTimeout(timer);
	});
</script>

<InputGroup.Root class={className}>
	<InputGroup.Addon align="inline-start">
		{#if showSpinner}<Spinner aria-label="검색 중" />{:else}<SearchIcon />{/if}
	</InputGroup.Addon>
	<InputGroup.Input {placeholder} {autofocus} bind:value />
	<InputGroup.Addon align="inline-end">
		{#if value}
			<InputGroup.Button
				variant="ghost"
				size="icon-xs"
				aria-label="검색어 지우기"
				onclick={() => (value = '')}
			>
				<XIcon />
			</InputGroup.Button>
		{/if}
	</InputGroup.Addon>
</InputGroup.Root>
