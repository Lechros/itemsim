<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.ts';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.ts';
	import * as Tabs from '#lib/components/ui/tabs/index.ts';
	import { createTabStore } from '#lib/features/gear-enchant-ui/tab-selector/TabStore.svelte.ts';
	import GearAddOptionUI from '#lib/features/gear-enchant-ui/tabs/add-option/GearAddOptionUI.svelte';
	import GearAttributeUI from '#lib/features/gear-enchant-ui/tabs/attributes/GearAttributeUI.svelte';
	import GearExceptionalUI from '#lib/features/gear-enchant-ui/tabs/exceptional/GearExceptionalUI.svelte';
	import GearGrowthUI from '#lib/features/gear-enchant-ui/tabs/growth/GearGrowthUI.svelte';
	import GearAdditionalPotentialUI from '#lib/features/gear-enchant-ui/tabs/potential/GearAdditionalPotentialUI.svelte';
	import GearPotentialUI from '#lib/features/gear-enchant-ui/tabs/potential/GearPotentialUI.svelte';
	import GearSoulWeaponUI from '#lib/features/gear-enchant-ui/tabs/soul-weapon/GearSoulWeaponUI.svelte';
	import GearStarforceUI from '#lib/features/gear-enchant-ui/tabs/starforce/GearStarforceUI.svelte';
	import GearUpgradeUI from '#lib/features/gear-enchant-ui/tabs/upgrade/GearUpgradeUI.svelte';
	import { GearTooltipRenderer } from '#lib/features/gear-tooltip-renderer/index.ts';
	import { MobileNavbar } from '#lib/features/navigation/main-navbar/index.ts';
	import type { SettingsStore } from '#lib/stores/settings.svelte.ts';
	import { cn } from '#lib/utils/index.ts';
	import { type Gear } from '@malib/gear';
	import { ArrowLeft, Check, ChevronDown } from '@lucide/svelte';
	import { getAbortSignal, getContext } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { fade } from 'svelte/transition';
	import MobileGearPreview from './MobileGearPreview.svelte';
	import GearManageUI from './tabs/manage/GearManageUI.svelte';
	import { tabs } from './tabs/tabs';
	import { createTabSwipe } from './tabSwipe.svelte.ts';

	let {
		gear,
		seq,
		initialTab,
		onGearUpdated
	}: {
		gear: Gear;
		seq: number;
		initialTab?: string;
		onGearUpdated?: (
			newGear: import('@malib/gear').GearData,
			newHash: string
		) => void | Promise<void>;
	} = $props();

	const desktop = new MediaQuery('(min-width: 48rem)');

	let pillScrollEl: HTMLDivElement | null = $state(null);
	let scrollReachedLeft = $state(true);
	let scrollReachedRight = $state(true);

	function updatePillScrollReached() {
		const el = pillScrollEl;
		if (!el) return;
		const { scrollLeft, scrollWidth, clientWidth } = el;
		scrollReachedLeft = scrollLeft <= 0;
		scrollReachedRight = scrollLeft + clientWidth >= scrollWidth - 1;
	}

	$effect(() => {
		const el = pillScrollEl;
		if (!el) return;
		updatePillScrollReached();
		const onScroll = () => updatePillScrollReached();
		const ro = new ResizeObserver(updatePillScrollReached);
		el.addEventListener('scroll', onScroll, { passive: true });
		ro.observe(el);
		return () => {
			el.removeEventListener('scroll', onScroll);
			ro.disconnect();
		};
	});

	const tabStore = $derived(
		createTabStore(
			tabs.map((tab) => ({ ...tab, disabled: tab.disabled?.(gear) })),
			initialTab
		)
	);

	const settingsStore = getContext<SettingsStore>('settingsStore');

	let main: HTMLElement;
	const swipe = $derived(createTabSwipe(tabStore, selectTab, getAbortSignal()));

	function selectTab(value: string) {
		return goto(resolve(`/gear/[seq]?tab=${value}`, { seq: String(seq) }), { replaceState: true });
	}

	/**
	 * Grid
	 * - mobile: single column / sticky header with tab menu
	 * - md: two columns / row1: back button / row2: pill / row3_col1: content / row3_col2: tooltip
	 * - lg: three columns / col1: aside tabs / col2-3_row1: back button / col2_row2: content / col3_row2: tooltip
	 */
</script>

<div
	class="mx-auto grid min-h-dvh w-full max-w-6xl grid-cols-1 md:min-h-[calc(100dvh-3.5rem)] md:grid-cols-[minmax(0,1fr)_min-content] lg:grid-cols-[220px_minmax(0,1fr)_min-content]"
>
	<!-- Left: tab list (lg) -->
	<aside
		class="sticky top-14 hidden h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto border-r px-3 py-6 lg:col-start-1 lg:flex"
	>
		{#each tabStore.tabs as tab (tab.value)}
			{@const isCurrent = tab.value === tabStore.currentTab.value}
			<Button
				variant={isCurrent ? 'default' : 'ghost'}
				size="lg"
				href={tab.disabled ? undefined : `${page.url.pathname}?tab=${tab.value}`}
				data-sveltekit-replacestate
				disabled={tab.disabled}
				class={cn('relative justify-start text-sm font-medium', !isCurrent && 'text-foreground/80')}
			>
				{#if tab.icon}
					<tab.icon />
				{/if}
				{tab.label}
				{#if isCurrent}
					<div transition:fade={{ duration: 100 }} class="ml-auto">
						<Check />
					</div>
				{/if}
			</Button>
		{/each}
	</aside>

	<!-- Main wrapper -->
	<div class="col-start-1 flex flex-col lg:col-start-2">
		<MobileNavbar class="border-b">
			<DropdownMenu.Root>
				<DropdownMenu.Trigger
					onpointerdown={(event) => swipe.down(event, main)}
					onpointermove={swipe.move}
					onpointerupcapture={swipe.end}
					onpointercancel={swipe.end}
					class={cn(
						buttonVariants({ variant: 'ghost' }),
						'h-10 min-w-0 flex-1 touch-pan-y touch-pinch-zoom justify-start text-base font-semibold select-none'
					)}
				>
					<span class="tab-label pointer-events-none min-w-0 flex-1 overflow-clip">
						<span class="relative flex items-center gap-2" style:transform={swipe.transform}>
							{#if tabStore.currentTab.icon}
								<tabStore.currentTab.icon />
							{/if}
							{tabStore.currentTab.label}
							{#if swipe.preview}
								<span
									aria-hidden="true"
									class="absolute flex items-center gap-2"
									style:left={`${swipe.side * 100}%`}
								>
									{#if swipe.preview.icon}
										<swipe.preview.icon />
									{/if}
									{swipe.preview.label}
								</span>
							{/if}
						</span>
					</span>
					<ChevronDown class="ml-auto" />
				</DropdownMenu.Trigger>
				<DropdownMenu.Content
					align="start"
					class="max-h-(--bits-dropdown-menu-content-available-height) w-(--bits-dropdown-menu-anchor-width)"
				>
					{#each tabStore.tabs as tab (tab.value)}
						<DropdownMenu.Item
							class="min-h-11 px-3"
							disabled={tab.disabled}
							onSelect={() => selectTab(tab.value)}
						>
							{#if tab.icon}<tab.icon />{/if}
							{tab.label}
							{#if tab.value === tabStore.currentTab.value}<Check class="ml-auto" />{/if}
						</DropdownMenu.Item>
					{/each}
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</MobileNavbar>

		<div class="hidden border-b px-4 py-3 md:block">
			<Button variant="ghost" size="sm" href="/" class="text-muted-foreground">
				<ArrowLeft />
				인벤토리
			</Button>
		</div>

		<!-- pill 탭 (md~lg) -->
		<div
			class="bg-background/80 sticky top-14 z-50 hidden border-b px-4 py-3 backdrop-blur md:flex lg:hidden"
		>
			<div
				bind:this={pillScrollEl}
				class="flex gap-1.5 overflow-x-auto"
				style="scrollbar-width: none"
			>
				{#each tabStore.tabs as tab (tab.value)}
					{@const isCurrent = tab.value === tabStore.currentTab.value}
					<Button
						size="sm"
						variant={isCurrent ? 'default' : 'secondary'}
						href={tab.disabled ? undefined : `${page.url.pathname}?tab=${tab.value}`}
						data-sveltekit-replacestate
						disabled={tab.disabled}
						data-pill-tab={tab.value}
						class={cn('shrink-0 rounded-full px-4')}
					>
						{tab.label}
					</Button>
				{/each}
			</div>
			{#if !scrollReachedLeft}
				<div
					class="from-background absolute inset-y-0 left-4 w-4 bg-linear-to-r to-transparent"
				></div>
			{/if}
			{#if !scrollReachedRight}
				<div
					class="from-background absolute inset-y-0 right-4 w-4 bg-linear-to-l to-transparent"
				></div>
			{/if}
		</div>

		<!-- Center: enchant content (직각 테두리·배경으로 Card와 구분) -->
		<main bind:this={main} class:swiping={swipe.side !== 0}>
			<Tabs.Root
				value={tabStore.currentTab.value}
				style={swipe.transform && `transform: ${swipe.transform}`}
			>
				{#each tabs as tab (tab.value)}
					{@const preview = swipe.preview?.value === tab.value}
					<Tabs.Content
						value={tab.value}
						inert={preview}
						class={preview
							? 'pointer-events-none absolute max-h-dvh w-full overflow-clip'
							: undefined}
						style={preview
							? `display: block !important; left: ${swipe.side * 100}%; top: ${swipe.scrollTop}px`
							: undefined}
					>
						{#if tab.value === 'default'}
							<GearManageUI {gear} {seq} {onGearUpdated} />
						{:else if tab.value === 'props'}
							<GearAttributeUI {gear} />
						{:else if tab.value === 'starforce'}
							<GearStarforceUI {gear} />
						{:else if tab.value === 'scroll'}
							<GearUpgradeUI {gear} />
						{:else if tab.value === 'growth'}
							{#key gear}
								<GearGrowthUI {gear} />
							{/key}
						{:else if tab.value === 'bonus'}
							<GearAddOptionUI {gear} />
						{:else if tab.value === 'pot'}
							<GearPotentialUI {gear} />
						{:else if tab.value === 'addiPot'}
							<GearAdditionalPotentialUI {gear} />
						{:else if tab.value === 'exceptional'}
							<GearExceptionalUI {gear} />
						{:else if tab.value === 'soul'}
							<GearSoulWeaponUI {gear} />
						{/if}
					</Tabs.Content>
				{/each}
			</Tabs.Root>
		</main>
	</div>

	{#key seq}
		{#if desktop.current}
			<!-- Right: tooltip -->
			<aside
				class="sticky top-14 col-start-2 h-[calc(100dvh-3.5rem)] overflow-y-auto border-l px-3 py-6 lg:col-start-3"
			>
				<div>
					<GearTooltipRenderer
						interactive
						{gear}
						tooltipVersion={settingsStore.tooltipVersion}
						tooltip1Options={settingsStore.tooltip1Options}
						tooltip2Options={settingsStore.tooltip2Options}
					/>
				</div>
			</aside>
		{:else}
			<MobileGearPreview {gear} />
		{/if}
	{/key}
</div>

<style>
	.tab-label {
		/* Match the space beside the chevron without moving the label or the touch targets. */
		--fade: 1.125rem;
		margin-inline-start: calc(-1 * var(--fade));
		padding-inline-start: var(--fade);
		mask-image: linear-gradient(
			to right,
			transparent,
			black var(--fade),
			black calc(100% - var(--fade)),
			transparent
		);
	}

	.swiping {
		overflow-x: clip;
	}
</style>
