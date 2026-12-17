<script lang="ts">
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import { ReadonlyGear } from '@malib/gear';
	import { ImageIcon } from '@lucide/svelte';
	import ImageDialogContent from './ImageDialogContent.svelte';

	let {
		gear,
		open = $bindable(false),
		showTrigger = true
	}: {
		gear: ReadonlyGear;
		open?: boolean;
		showTrigger?: boolean;
	} = $props();
</script>

<Dialog.Root bind:open>
	{#if showTrigger}
		<Dialog.Trigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
			<ImageIcon />
			열기
		</Dialog.Trigger>
	{/if}
	<!-- 캡처 중 확대 애니메이션이 구형 툴팁 텍스트의 위치를 바꾸지 않도록 합니다. -->
	<Dialog.Content mobileFullscreen class="data-[state=open]:zoom-in-100 sm:w-fit">
		<ImageDialogContent {gear} />
	</Dialog.Content>
</Dialog.Root>
