<script lang="ts">
	import { GearTooltip } from '#lib/components/gear-tooltip/index.ts';
	import { GearTooltip as GearTooltip2 } from '#lib/components/gear-tooltip2/index.ts';
	import type { ReadonlyGear } from '@malib/gear';
	import { createExclusiveEquipsLoader, useExclusiveEquips } from './exclusive-equip';
	import { createSetItemNameLoader, useSetItems } from './set-item';

	type Tooltip1Props = {
		cannot?: {
			level?: boolean;
			job?: boolean;
			gender?: boolean;
		};
		incline: { combat: number } | { attack: number } | { attack: number; combat: number };
	};
	type Tooltip2Props = {
		cannot?: {
			level?: boolean;
			job?: boolean;
			gender?: boolean;
		};
		incline: { equipped: true } | { combat: number };
		expand?: boolean;
	};

	let {
		gear,
		tooltipVersion = '2',
		fitWidth = false,
		tooltip1Options,
		tooltip2Options
	}: {
		gear: ReadonlyGear | undefined;
		fitWidth?: boolean;
		tooltipVersion: '1' | '2';
		tooltip1Options: Tooltip1Props;
		tooltip2Options: Tooltip2Props;
	} = $props();

	const setItems = useSetItems();
	const exclusiveEquips = useExclusiveEquips();

	const loadSetItemName = $derived(createSetItemNameLoader(setItems.data));
	const loadExclusiveEquips = $derived(createExclusiveEquipsLoader(exclusiveEquips.data));
	let availableWidth = $state(0);
	const tooltipWidth = $derived(tooltipVersion === '1' ? 261 : 324);
	const zoom = $derived(availableWidth ? Math.min(1, availableWidth / tooltipWidth) : 1);
</script>

{#snippet tooltip()}
	{#if gear}
		{#if tooltipVersion === '1'}
			<GearTooltip {gear} {loadExclusiveEquips} {...tooltip1Options} />
		{:else if tooltipVersion === '2'}
			<GearTooltip2 {gear} {loadSetItemName} {loadExclusiveEquips} {...tooltip2Options} />
		{/if}
	{/if}
{/snippet}
{#if fitWidth}
	<div
		class="mx-auto max-w-full"
		style:width={tooltipWidth + 'px'}
		bind:clientWidth={availableWidth}
	>
		<div style:zoom>{@render tooltip()}</div>
	</div>
{:else}
	{@render tooltip()}
{/if}
