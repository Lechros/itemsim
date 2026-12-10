<script lang="ts">
	import * as Alert from '#lib/components/ui/alert/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import * as Select from '#lib/components/ui/select/index.ts';
	import { Slider } from '#lib/components/ui/slider/index.ts';
	import { Switch } from '#lib/components/ui/switch/index.ts';
	import FormControl from '#lib/features/gear-enchant-ui/form/FormControl.svelte';
	import FormItem from '#lib/features/gear-enchant-ui/form/FormItem.svelte';
	import FormLabel from '#lib/features/gear-enchant-ui/form/FormLabel.svelte';
	import FormSection from '#lib/features/gear-enchant-ui/form/FormSection.svelte';
	import { Gear } from '@malib/gear';
	import NumberStepper from '#lib/features/gear-enchant-ui/form/NumberStepper.svelte';
	import { CircleAlert } from '@lucide/svelte';
	import {
		addStarforce,
		canAddStarforce,
		canRemoveStarforce,
		getImplicitMaxStar,
		removeStarforce,
		setStarforce
	} from '../model/starforce';

	let {
		gear,
		currentTab = $bindable(),
		ignoreMaxStar = $bindable()
	}: {
		gear: Gear;
		currentTab: string;
		ignoreMaxStar: boolean;
	} = $props();

	const canIgnoreMaxStar = $derived(gear.maxStar < 30);
	let implicitMaxStar = $derived(getImplicitMaxStar(gear, ignoreMaxStar));

	const PRESET_STEPS = [0, 17, 18, 21, 22, 23];

	function getPresets() {
		const presets = [];
		const maxStar = implicitMaxStar;
		for (const step of PRESET_STEPS) {
			if (step > maxStar) break;
			presets.push(step);
		}
		if (!presets.includes(maxStar)) {
			presets.push(maxStar);
		}
		return presets;
	}
</script>

{#if gear.starScroll}
	<FormSection class="border-b-0 px-5 pb-0">
		<FormItem>
			<Alert.Root>
				<CircleAlert />
				<Alert.Title>스타포스가 불가능한 상태에요.</Alert.Title>
				<Alert.Description>
					<p>
						스타포스를 적용하려면 <button
							class="text-foreground hover:text-accent-foreground cursor-pointer underline underline-offset-4 transition-colors"
							onclick={() => (currentTab = 'starScroll')}
						>
							장비 강화
						</button> 탭에서 놀라운 장비 강화를 초기화해주세요.
					</p>
				</Alert.Description>
			</Alert.Root>
		</FormItem>
	</FormSection>
{/if}

<FormSection class="gap-6">
	<FormItem>
		<FormLabel for="starforce-level" title="스타포스 단계 설정" disabled={gear.starScroll} />
		<FormControl>
			<NumberStepper
				label="스타포스 단계"
				class="@form-wide/enchant:w-28"
				decrease={!gear.starScroll && canRemoveStarforce(gear, 1)
					? () => removeStarforce(gear, 1, ignoreMaxStar)
					: undefined}
				increase={!gear.starScroll && canAddStarforce(gear, 1, ignoreMaxStar)
					? () => addStarforce(gear, 1, ignoreMaxStar)
					: undefined}
			>
				<InputGroup.Input
					id="starforce-level"
					type="number"
					min={0}
					max={implicitMaxStar}
					disabled={gear.starScroll}
					bind:value={() => gear.star, (value) => setStarforce(gear, value, ignoreMaxStar)}
					class="text-center [&::-webkit-inner-spin-button]:appearance-none"
				/>
			</NumberStepper>
		</FormControl>
	</FormItem>
	<FormItem>
		<Slider
			aria-label="스타포스 단계"
			type="single"
			class="mb-1"
			disabled={gear.starScroll}
			bind:value={() => gear.star, (value) => setStarforce(gear, value, ignoreMaxStar)}
			min={0}
			max={implicitMaxStar}
			step={1}
		/>
	</FormItem>
</FormSection>
<FormSection>
	<FormItem class="@form-wide/enchant:flex-col @form-wide/enchant:items-start">
		<FormLabel title="프리셋" disabled={gear.starScroll} />
		<FormControl>
			<Select.Root
				type="single"
				value={String(gear.star)}
				onValueChange={(value) => setStarforce(gear, Number(value), ignoreMaxStar)}
			>
				<Select.Trigger class="@form-wide/enchant:hidden w-full" disabled={gear.starScroll}>
					{gear.star}성
				</Select.Trigger>
				<Select.Content>
					{#each getPresets() as preset (preset)}
						<Select.Item value={String(preset)}>
							{preset}성
						</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>

			<div class="@form-wide/enchant:flex hidden flex-wrap gap-1">
				{#each getPresets() as preset (preset)}
					<Button
						variant={preset === gear.star ? 'default' : 'ghost'}
						size="sm"
						disabled={gear.starScroll}
						onclick={() => setStarforce(gear, preset, ignoreMaxStar)}
					>
						{preset}성
					</Button>
				{/each}
			</div>
		</FormControl>
	</FormItem>
</FormSection>
<FormSection>
	<FormItem>
		<FormLabel
			title="최대 강화 단계 초과"
			description={canIgnoreMaxStar
				? `설정하면 ${getImplicitMaxStar(gear, true)}성까지 강화할 수 있어요.`
				: `최대 강화 단계를 더 이상 늘릴 수 없어요.`}
			disabled={!canIgnoreMaxStar || gear.starScroll}
			for="ignoreMaxStar"
		/>
		<FormControl>
			<Switch
				bind:checked={ignoreMaxStar}
				id="ignoreMaxStar"
				disabled={!canIgnoreMaxStar || gear.starScroll}
			/>
		</FormControl>
	</FormItem>
</FormSection>
