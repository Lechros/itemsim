<script lang="ts">
	import { ItemRawIcon } from '#lib/components/icons/index.ts';
	import { SelectList, SelectListItem } from '#lib/components/select-list/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Separator } from '#lib/components/ui/separator/index.ts';
	import { BalancedGrid } from '#lib/features/gear-enchant-ui/balanced-grid/index.ts';
	import FormControl from '#lib/features/gear-enchant-ui/form/FormControl.svelte';
	import FormItem from '#lib/features/gear-enchant-ui/form/FormItem.svelte';
	import FormSection from '#lib/features/gear-enchant-ui/form/FormSection.svelte';
	import { canApplyScroll, type Gear, type Scroll } from '@malib/gear';
	import { XIcon } from '@lucide/svelte';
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
				<ItemRawIcon icon={scroll.icon} />
			{/if}
		</SelectListItem>
	{/snippet}
</SelectList>

<Separator />

{#if selectedScroll}
	{@const optionStrings = getEtcScrollOptionStrings(selectedScroll)}
	<FormSection class="gap-3">
		<!-- Title -->
		<div class="flex h-9 items-center gap-2">
			{#if selectedScroll.icon}
				<ItemRawIcon icon={selectedScroll.icon} />
			{/if}
			<div class="text-sm font-medium">{selectedScroll.name}</div>
			<Button variant="ghost" size="icon" class="ml-auto" onclick={() => (selectedName = null)}>
				<XIcon />
			</Button>
		</div>

		<BalancedGrid
			items={optionStrings}
			size={6}
			class="gap-x-8 gap-y-0.5"
			classes={{ column: 'gap-y-0.5' }}
		>
			{#snippet itemRenderer(strings: [string, string])}
				<div class="text-sm">
					<span>{strings[0]}</span>
					<span class="font-semibold">{strings[1]}</span>
				</div>
			{/snippet}
		</BalancedGrid>

		<FormControl>
			<Button
				onclick={() => applyScroll(gear, selectedScroll!)}
				disabled={!canApplyScroll(gear, selectedScroll)}
			>
				{selectedScroll.name} 사용하기
			</Button>
			{#if !selectedScroll.growth}
				<Button
					variant="outline"
					onclick={() => applyScroll(gear, selectedScroll!, gear.scrollUpgradeableCount)}
					disabled={!gear.canApplyScroll}
				>
					{gear.scrollUpgradeableCount}회 사용
				</Button>
			{/if}
		</FormControl>
	</FormSection>
{:else}
	<FormSection class="bg-muted/50">
		<FormItem>
			<p class="text-muted-foreground text-sm font-medium">주문서를 선택해 주세요.</p>
		</FormItem>
	</FormSection>
{/if}

{#if onlyScrolls.length === 0}
	<ResileSection {gear} />
{/if}

<ResetSection {gear} />
