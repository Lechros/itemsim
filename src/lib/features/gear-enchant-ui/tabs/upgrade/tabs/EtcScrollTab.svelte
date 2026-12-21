<script lang="ts">
	import EnchantItemDetail from '#lib/features/gear-enchant-ui/item-detail/EnchantItemDetail.svelte';
	import EnchantItemStats from '#lib/features/gear-enchant-ui/item-detail/EnchantItemStats.svelte';
	import { ItemRawIcon } from '#lib/components/icons/index.ts';
	import { SelectList, SelectListItem } from '#lib/components/select-list/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Separator } from '#lib/components/ui/separator/index.ts';
	import { canApplyScroll, type Gear, type Scroll } from '@malib/gear';
	import ResetSection from '../components/ResetSection.svelte';
	import ResileSection from '../components/ResileSection.svelte';
	import { getEtcScrollOptionStrings, getEtcScrolls, getOnlyScrolls } from '../model/etcScroll';

	let { gear }: { gear: Gear } = $props();

	const onlyScrolls = $derived(getOnlyScrolls(gear));
	const etcScrolls = $derived(getEtcScrolls(gear));
	const scrolls = $derived<Scroll[]>(onlyScrolls.length > 0 ? onlyScrolls : etcScrolls);
	let selectedName = $state<string | null>();
	const selectedScroll = $derived(
		selectedName === undefined && scrolls.length === 1
			? scrolls[0]
			: scrolls.find((scroll) => scroll.name === selectedName)
	);

	function applyScroll(gear: Gear, scroll: Scroll, count: number = 1) {
		for (let i = 0; i < count; i++) {
			gear.applyScroll(scroll);
		}
	}
</script>

<SelectList items={scrolls} selected={selectedScroll?.name} size={6} allowDeselect={false}>
	{#snippet children(scroll: Scroll)}
		<SelectListItem
			value={scroll.name}
			label={scroll.name}
			class="rounded-none ps-4"
			onSelect={() => (selectedName = scroll.name)}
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
	<EnchantItemDetail name={scroll.name} icon={scroll.icon} onDeselect={() => (selectedName = null)}>
		<EnchantItemStats options={getEtcScrollOptionStrings(scroll)} />
		{#snippet actions()}
			<Button
				size="sm"
				onclick={() => applyScroll(gear, scroll)}
				disabled={!canApplyScroll(gear, scroll)}
			>
				<span class="@max-form-wide/enchant:sr-only">{scroll.name} 사용하기</span>
				<span aria-hidden="true" class="@form-wide/enchant:hidden">1회 사용</span>
			</Button>
			{#if !scroll.growth}
				<Button
					size="sm"
					variant="outline"
					onclick={() => applyScroll(gear, scroll, gear.scrollUpgradeableCount)}
					disabled={!gear.canApplyScroll}
				>
					{gear.scrollUpgradeableCount}회 사용
				</Button>
			{/if}
		{/snippet}
	</EnchantItemDetail>
{/if}

{#if onlyScrolls.length === 0}
	<ResileSection {gear} />
{/if}

<ResetSection {gear} />
