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
		interactive = false,
		tooltip1Options,
		tooltip2Options
	}: {
		gear: ReadonlyGear | undefined;
		fitWidth?: boolean;
		interactive?: boolean;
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

	let expanded = $derived(tooltip2Options.expand ?? false);
	let lastTap: MouseEvent | undefined;

	function handleDetailClick(event: MouseEvent) {
		if (
			// 키보드로 누르면 0, 더블클릭하면 2입니다. 터치에서는 매번 1인 경우도 있습니다.
			event.detail % 2 === 0 ||
			(lastTap &&
				event.detail === 1 &&
				event.timeStamp - lastTap.timeStamp <= 300 &&
				Math.hypot(event.clientX - lastTap.clientX, event.clientY - lastTap.clientY) <= 24)
		) {
			expanded = !expanded;
			lastTap = undefined;
		} else {
			lastTap = event;
		}
	}
</script>

{#snippet tooltip()}
	{#if gear}
		{#if tooltipVersion === '1'}
			<GearTooltip {gear} {loadExclusiveEquips} {...tooltip1Options} />
		{:else if tooltipVersion === '2'}
			<GearTooltip2
				{gear}
				{loadSetItemName}
				{loadExclusiveEquips}
				{...tooltip2Options}
				expand={expanded}
				onDetailClick={interactive ? handleDetailClick : undefined}
			/>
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
