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
	<Dialog.Content
		wrapperClass="max-sm:p-2"
		class="data-[state=open]:zoom-in-100 w-fit max-sm:max-h-[calc(100dvh-1rem)] max-sm:grid-rows-[auto_minmax(0,1fr)_auto] max-sm:px-3"
	>
		<ImageDialogContent {gear} />
	</Dialog.Content>
</Dialog.Root>
