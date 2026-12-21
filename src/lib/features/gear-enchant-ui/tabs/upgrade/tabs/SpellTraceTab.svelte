<script lang="ts">
	import EnchantItemDetail from '#lib/features/gear-enchant-ui/item-detail/EnchantItemDetail.svelte';
	import EnchantItemStats from '#lib/features/gear-enchant-ui/item-detail/EnchantItemStats.svelte';
	import { ItemRawIcon } from '#lib/components/icons/index.ts';
	import { SelectList, SelectListItem } from '#lib/components/select-list/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Separator } from '#lib/components/ui/separator/index.ts';
	import { getGearOptionStrings } from '#lib/utils/index.ts';
	import { type Gear, type SpellTrace } from '@malib/gear';
	import ResetSection from '../components/ResetSection.svelte';
	import ResileSection from '../components/ResileSection.svelte';
	import { getSpellTraceScrolls } from '../model/spellTrace';

	let { gear }: { gear: Gear } = $props();

	let scrolls = $derived(getSpellTraceScrolls(gear));
	let selectedScroll = $state<SpellTrace | null>(null);

	function applySpellTrace(gear: Gear, scroll: SpellTrace, count: number = 1) {
		for (let i = 0; i < count; i++) {
			gear.applySpellTrace(scroll.type, scroll.rate);
		}
	}
</script>

<SelectList items={scrolls} selected={selectedScroll?.name} size={6} allowDeselect={false}>
	{#snippet children(scroll: SpellTrace)}
		<SelectListItem
			value={scroll.name}
			label={scroll.name}
			class="rounded-none ps-4"
			onSelect={() => (selectedScroll = scroll)}
		>
			{#if scroll.icon}
				<ItemRawIcon icon={scroll.icon} showStatus />
			{/if}
		</SelectListItem>
	{/snippet}
</SelectList>

<Separator />

{#if selectedScroll}
	{@const scroll = selectedScroll}
	<EnchantItemDetail
		name={scroll.name}
		icon={scroll.icon}
		onDeselect={() => (selectedScroll = null)}
	>
		<EnchantItemStats options={getGearOptionStrings(scroll.option ?? {})} />
		{#snippet actions()}
			<Button
				size="sm"
				onclick={() => applySpellTrace(gear, scroll)}
				disabled={!gear.canApplyScroll}
			>
				<span class="@max-form-wide/enchant:sr-only">{scroll.name} 사용하기</span>
				<span aria-hidden="true" class="@form-wide/enchant:hidden">1회 사용</span>
			</Button>
			<Button
				variant="outline"
				size="sm"
				onclick={() => applySpellTrace(gear, scroll, gear.scrollUpgradeableCount)}
				disabled={!gear.canApplyScroll}
			>
				{gear.scrollUpgradeableCount}회 사용
			</Button>
		{/snippet}
	</EnchantItemDetail>
{/if}

<ResileSection {gear} />
<ResetSection {gear} />
