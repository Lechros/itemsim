<script lang="ts">
	import { Button, buttonVariants } from '#lib/components/ui/button/index.ts';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import { GearTooltipRenderer } from '#lib/features/gear-tooltip-renderer/index.ts';
	import type { SettingsStore } from '#lib/stores/settings.svelte.ts';
	import { ReadonlyGear } from '@malib/gear';
	import { getContext } from 'svelte';

	let {
		gear,
		open = $bindable(false),
		onAccept
	}: {
		gear: ReadonlyGear;
		open?: boolean;
		onAccept: () => void;
	} = $props();

	const settingsStore = getContext<SettingsStore>('settingsStore');
	let availableWidth = $state(0);
	const tooltipWidth = $derived(settingsStore.tooltipVersion === '1' ? 261 : 324);
	const zoom = $derived(availableWidth ? Math.min(1, availableWidth / tooltipWidth) : 1);
</script>

<Dialog.Root bind:open>
	<Dialog.Content
		wrapperClass="max-sm:p-0"
		class="max-sm:h-full max-sm:grid-rows-[auto_minmax(0,1fr)_auto] max-sm:gap-0 max-sm:rounded-none max-sm:border-0 max-sm:p-0 sm:w-fit"
	>
		<Dialog.Header class="max-sm:border-b max-sm:p-4">
			<Dialog.Title class="sm:sr-only">아이템 정보</Dialog.Title>
		</Dialog.Header>

		<div class="min-w-0 max-sm:overflow-y-auto max-sm:px-2 max-sm:py-4">
			<div class="flex justify-center" bind:clientWidth={availableWidth}>
				<div class="shrink-0" style:zoom>
					<GearTooltipRenderer
						{gear}
						tooltipVersion={settingsStore.tooltipVersion}
						tooltip1Options={settingsStore.tooltip1Options}
						tooltip2Options={settingsStore.tooltip2Options}
					/>
				</div>
			</div>
		</div>

		<Dialog.Footer
			class="max-sm:border-t max-sm:p-4 max-sm:pb-[calc(1rem+env(safe-area-inset-bottom))]"
		>
			<Dialog.Close class={buttonVariants({ variant: 'outline' })}>닫기</Dialog.Close>
			<Button onclick={onAccept}>강화하기</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
