<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.ts';
	import type { Snippet } from 'svelte';

	let {
		children,
		menu,
		href,
		name,
		onpointerenter,
		onpointerleave,
		onLongPress,
		onMenuChange
	}: {
		children: Snippet;
		menu: Snippet;
		href: string;
		name: string;
		onpointerenter: (event: PointerEvent) => void;
		onpointerleave: () => void;
		onLongPress: () => void;
		onMenuChange: (open: boolean) => void;
	} = $props();

	let open = $state(false);
	let isTouchOrPen = false;
	let longPressed = false;

	function setOpen(value: boolean) {
		if (value && isTouchOrPen) {
			// 브라우저의 contextmenu와 Bits UI의 길게 누르기가 모두 발생할 수 있습니다.
			if (!longPressed) onLongPress();
			longPressed = true;
			return;
		}
		open = value;
		onMenuChange(value);
	}
</script>

<ContextMenu.Root bind:open={() => open, setOpen}>
	<ContextMenu.Trigger class="contents">
		<Button
			variant="ghost"
			size="icon"
			class="bg-background relative aspect-square size-full rounded-none border-r select-none [-webkit-touch-callout:none]"
			draggable="false"
			{href}
			aria-label={name}
			{onpointerenter}
			{onpointerleave}
			onpointerdown={(event) => {
				isTouchOrPen = event.pointerType === 'touch' || event.pointerType === 'pen';
				longPressed = false;
			}}
			onkeydown={() => {
				isTouchOrPen = false;
				longPressed = false;
			}}
			onclick={(event) => {
				if (longPressed) event.preventDefault();
			}}
		>
			{@render children()}
		</Button>
	</ContextMenu.Trigger>
	{@render menu()}
</ContextMenu.Root>
