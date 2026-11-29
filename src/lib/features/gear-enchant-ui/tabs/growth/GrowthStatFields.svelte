<script lang="ts">
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import { BalancedGrid } from '#lib/features/gear-enchant-ui/balanced-grid/index.ts';
	import { getSingleGearOptionStrings } from '#lib/utils/option.ts';
	import type { GearGrowthOption } from '@malib/gear';
	import { Minus, Plus } from '@lucide/svelte';
	import FormControl from '../../form/FormControl.svelte';
	import FormItem from '../../form/FormItem.svelte';
	import FormLabel from '../../form/FormLabel.svelte';
	import { rangeEntries, type GrowthRanges } from './growth.ts';

	let {
		ranges,
		values,
		setStat
	}: {
		ranges: GrowthRanges;
		values: Readonly<GearGrowthOption>;
		setStat: (key: keyof GearGrowthOption, value: number) => void;
	} = $props();
	const id = $props.id();
</script>

<BalancedGrid items={rangeEntries(ranges)} class="gap-x-8 gap-y-3" classes={{ column: 'gap-y-3' }}>
	{#snippet itemRenderer(range: ReturnType<typeof rangeEntries>[number])}
		{@const key = range[0]}
		{@const [min, max] = range[1]}
		{@const value = values[key]}
		{@const [label, minText] = getSingleGearOptionStrings(key, min, true)}
		{@const [, maxText] = getSingleGearOptionStrings(key, max, true)}
		<FormItem class="gap-y-1">
			<FormLabel
				for={id + '-' + key}
				title={label}
				description={min === max ? minText : minText + ' ~ ' + maxText}
				variant="nested"
			/>
			<FormControl>
				<InputGroup.Root class="w-full min-w-0 sm:w-30">
					<InputGroup.Addon align="inline-start">
						<InputGroup.Button
							size="icon-xs"
							aria-label={label + ' 감소'}
							disabled={value <= min}
							onclick={() => setStat(key, value - 1)}
						>
							<Minus />
						</InputGroup.Button>
					</InputGroup.Addon>
					<InputGroup.Input
						id={id + '-' + key}
						type="number"
						{min}
						{max}
						step={1}
						disabled={min === max}
						{value}
						onchange={({ currentTarget }) => {
							const next = currentTarget.valueAsNumber;
							if (Number.isInteger(next) && next >= min && next <= max) {
								setStat(key, next);
							}
							currentTarget.value = String(values[key]);
						}}
						class="text-center [&::-webkit-inner-spin-button]:appearance-none"
					/>
					<InputGroup.Addon align="inline-end">
						<InputGroup.Button
							size="icon-xs"
							aria-label={label + ' 증가'}
							disabled={value >= max}
							onclick={() => setStat(key, value + 1)}
						>
							<Plus />
						</InputGroup.Button>
					</InputGroup.Addon>
				</InputGroup.Root>
			</FormControl>
		</FormItem>
	{/snippet}
</BalancedGrid>
