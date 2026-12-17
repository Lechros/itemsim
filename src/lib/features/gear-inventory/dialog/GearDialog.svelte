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
</script>

<Dialog.Root bind:open>
	<Dialog.Content mobileFullscreen class="sm:w-fit">
		<Dialog.Header>
			<Dialog.Title class="sm:sr-only">아이템 정보</Dialog.Title>
		</Dialog.Header>

		<div class="min-w-0 max-sm:overflow-y-auto max-sm:px-2 max-sm:py-4">
			<GearTooltipRenderer
				interactive
				fitWidth
				{gear}
				tooltipVersion={settingsStore.tooltipVersion}
				tooltip1Options={settingsStore.tooltip1Options}
				tooltip2Options={settingsStore.tooltip2Options}
			/>
		</div>

		<Dialog.Footer>
			<Dialog.Close class={buttonVariants({ variant: 'outline' })}>닫기</Dialog.Close>
			<Button onclick={onAccept}>강화하기</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
