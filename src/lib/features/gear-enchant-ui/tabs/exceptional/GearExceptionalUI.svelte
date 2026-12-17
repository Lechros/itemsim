<script lang="ts">
	import EnchantItemDetail from '#lib/features/gear-enchant-ui/item-detail/EnchantItemDetail.svelte';
	import EnchantItemStats from '#lib/features/gear-enchant-ui/item-detail/EnchantItemStats.svelte';
	import GearResetSection from '#lib/features/gear-enchant-ui/GearResetSection.svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { getGearOptionGroupedStrings } from '#lib/utils/index.ts';
	import { Gear } from '@malib/gear';
	import FormItem from '../../form/FormItem.svelte';
	import FormSection from '../../form/FormSection.svelte';
	import { getExceptionalHammer } from './model/exceptional';

	let { gear }: { gear: Gear } = $props();

	const exceptionalHammer = $derived(getExceptionalHammer(gear));
</script>

{#if exceptionalHammer}
	<EnchantItemDetail name={exceptionalHammer.name} icon={exceptionalHammer.icon}>
		<EnchantItemStats options={getGearOptionGroupedStrings(exceptionalHammer.option)} />
		{#snippet actions()}
			<Button
				size="sm"
				onclick={() => gear.applyExceptional(exceptionalHammer)}
				disabled={!gear.canApplyExceptional}
			>
				<span class="@max-form-wide/enchant:sr-only">{exceptionalHammer.name} 사용하기</span>
				<span aria-hidden="true" class="@form-wide/enchant:hidden">1회 사용</span>
			</Button>
			<Button
				variant="outline"
				size="sm"
				onclick={() => {
					const count = gear.exceptionalUpgradeableCount;
					for (let i = 0; i < count; i++) {
						gear.applyExceptional(exceptionalHammer);
					}
				}}
				disabled={!gear.canApplyExceptional}
			>
				{gear.exceptionalUpgradeableCount}회 사용
			</Button>
		{/snippet}
	</EnchantItemDetail>
{:else}
	<FormSection class="bg-muted/50">
		<FormItem>
			<p class="text-muted-foreground text-sm font-medium">
				사용할 수 있는 익셉셔널 해머가 없어요.
			</p>
		</FormItem>
	</FormSection>
{/if}

<GearResetSection
	target="익셉셔널 강화"
	description="익셉셔널 강화 효과가 사라지고 강화 가능 횟수가 복원돼요."
	disabled={!gear.canResetExceptional || gear.exceptionalUpgradeCount === 0}
	onReset={() => gear.resetExceptional()}
/>
