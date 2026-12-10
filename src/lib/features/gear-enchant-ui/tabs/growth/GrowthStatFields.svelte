<script lang="ts">
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import { BalancedGrid } from '#lib/features/gear-enchant-ui/balanced-grid/index.ts';
	import { getSingleGearOptionStrings } from '#lib/utils/option.ts';
	import type { GearGrowthOption } from '@malib/gear';
	import NumberStepper from '#lib/features/gear-enchant-ui/form/NumberStepper.svelte';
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
				<NumberStepper
					{label}
					class="@form-wide/enchant:w-30 w-full min-w-0"
					decrease={value > min ? () => setStat(key, value - 1) : undefined}
					increase={value < max ? () => setStat(key, value + 1) : undefined}
				>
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
				</NumberStepper>
			</FormControl>
		</FormItem>
	{/snippet}
</BalancedGrid>
