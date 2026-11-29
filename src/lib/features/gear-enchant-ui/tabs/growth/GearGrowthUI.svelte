<script lang="ts">
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import { Slider } from '#lib/components/ui/slider/index.ts';
	import type { Gear, GearGrowthOption } from '@malib/gear';
	import { Minus, Plus } from '@lucide/svelte';
	import FormControl from '../../form/FormControl.svelte';
	import FormItem from '../../form/FormItem.svelte';
	import FormLabel from '../../form/FormLabel.svelte';
	import FormSection from '../../form/FormSection.svelte';
	import { cumulativeRanges, getGrowthStages, growthSteps, rangeEntries } from './growth.ts';
	import GrowthStatFields from './GrowthStatFields.svelte';

	let { gear }: { gear: Gear } = $props();
	const id = $props.id();
	const stages = $derived(getGrowthStages(gear.growth));
	const maxLevel = $derived(stages.length + 1);
	const max = $derived(gear.growthMax);
	const experience = $derived(max ? 100 : Math.trunc(gear.attributes.growthExp ?? 0));
	const level = $derived(gear.attributes.growthLevel ?? 1);
	const ranges = $derived(cumulativeRanges(stages, level));

	function setGrowth(next: number, totals: Partial<GearGrowthOption>) {
		if (!gear.canResetGrowth) return;
		const steps = growthSteps(stages, next, totals);
		if (!steps) return;

		const exp = next === level ? gear.attributes.growthExp : 0;
		gear.resetGrowth();
		for (const step of steps) gear.applyGrowth(step);
		gear.attributes.growthExp = exp;
	}

	function selectLevel(next: number) {
		if (!Number.isInteger(next) || next < 1 || next > maxLevel || next === level) return;

		const totals: Partial<GearGrowthOption> = {};
		for (const [key, [min, max]] of rangeEntries(cumulativeRanges(stages, next))) {
			const oldMax = ranges[key]?.[1] ?? 0;
			const value = gear.growthOption[key] + Math.max(0, max - oldMax);
			totals[key] = Math.max(min, Math.min(max, value));
		}
		setGrowth(next, totals);
	}

	function setStat(key: keyof GearGrowthOption, value: number) {
		if (value !== gear.growthOption[key]) {
			setGrowth(level, { ...gear.data.growthOption, [key]: value });
		}
	}

	function setExperience(value: number) {
		if (!max && Number.isFinite(value)) {
			gear.attributes.growthExp = Math.max(0, Math.min(100, Math.trunc(value)));
		}
	}
</script>

<FormSection class="gap-6">
	<FormItem>
		<FormLabel title="성장 레벨 설정" for={id} disabled={maxLevel === 1} />
		<FormControl>
			<InputGroup.Root class="sm:w-28">
				<InputGroup.Addon align="inline-start">
					<InputGroup.Button
						size="icon-xs"
						aria-label="성장 레벨 감소"
						disabled={level <= 1}
						onclick={() => selectLevel(level - 1)}
					>
						<Minus />
					</InputGroup.Button>
				</InputGroup.Addon>
				<InputGroup.Input
					{id}
					type="number"
					min={1}
					max={maxLevel}
					step={1}
					disabled={maxLevel === 1}
					value={level}
					onchange={({ currentTarget }) => {
						selectLevel(currentTarget.valueAsNumber);
						currentTarget.value = String(level);
					}}
					class="text-center [&::-webkit-inner-spin-button]:appearance-none"
				/>
				<InputGroup.Addon align="inline-end">
					<InputGroup.Button
						size="icon-xs"
						aria-label="성장 레벨 증가"
						disabled={level >= maxLevel}
						onclick={() => selectLevel(level + 1)}
					>
						<Plus />
					</InputGroup.Button>
				</InputGroup.Addon>
			</InputGroup.Root>
		</FormControl>
	</FormItem>
	<FormItem>
		<Slider
			type="single"
			class="mb-1"
			aria-label="성장 레벨"
			disabled={maxLevel === 1}
			bind:value={() => level, selectLevel}
			min={1}
			max={maxLevel}
			step={1}
		/>
	</FormItem>
</FormSection>

<FormSection class="gap-6">
	<FormItem>
		<FormLabel title="성장 경험치 설정" for={id + '-exp'} disabled={max} />
		<FormControl>
			<InputGroup.Root class="sm:w-32">
				<InputGroup.Addon align="inline-start">
					<InputGroup.Button
						size="icon-xs"
						aria-label="성장 경험치 감소"
						disabled={max || experience <= 0}
						onclick={() => setExperience(experience - 1)}
					>
						<Minus />
					</InputGroup.Button>
				</InputGroup.Addon>
				<InputGroup.Input
					id={id + '-exp'}
					type="number"
					min={0}
					max={100}
					step={1}
					disabled={max}
					value={experience}
					onchange={({ currentTarget }) => {
						setExperience(currentTarget.valueAsNumber);
						currentTarget.value = String(experience);
					}}
					class="text-center [&::-webkit-inner-spin-button]:appearance-none"
				/>
				<InputGroup.Addon align="inline-end">
					<InputGroup.Text>%</InputGroup.Text>
					<InputGroup.Button
						size="icon-xs"
						aria-label="성장 경험치 증가"
						disabled={max || experience >= 100}
						onclick={() => setExperience(experience + 1)}
					>
						<Plus />
					</InputGroup.Button>
				</InputGroup.Addon>
			</InputGroup.Root>
		</FormControl>
	</FormItem>
	<FormItem>
		<Slider
			type="single"
			class="mb-1"
			aria-label="성장 경험치"
			disabled={max}
			bind:value={() => experience, setExperience}
			min={0}
			max={100}
			step={1}
		/>
	</FormItem>
</FormSection>

<FormSection class="gap-5">
	<FormLabel title="누적 성장 스탯" />
	{#if Object.keys(ranges).length}
		<GrowthStatFields {ranges} values={gear.growthOption} {setStat} />
	{:else}
		<p class="text-muted-foreground text-sm">증가하는 능력치가 없어요.</p>
	{/if}
</FormSection>
