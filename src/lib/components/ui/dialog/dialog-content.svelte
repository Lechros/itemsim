<script lang="ts">
	import { cn, type WithoutChildrenOrChild } from '#lib/utils/index.ts';
	import XIcon from '@lucide/svelte/icons/x';
	import { Dialog as DialogPrimitive } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import * as Dialog from './index.js';

	let {
		ref = $bindable(null),
		class: className,
		mobileFullscreen = false,
		native = false,
		showCloseButton = true,
		portalProps,
		children,
		...restProps
	}: WithoutChildrenOrChild<DialogPrimitive.ContentProps> & {
		portalProps?: DialogPrimitive.PortalProps;
		mobileFullscreen?: boolean;
		native?: boolean;
		showCloseButton?: boolean;
		children: Snippet;
	} = $props();

	const mobile = new MediaQuery('(width < 40rem)');
	let closeButton: HTMLButtonElement | null = $state(null);

	function showModal(dialog: HTMLDialogElement) {
		const previous = document.activeElement;
		dialog.showModal();
		function outside(event: MouseEvent) {
			if (event.target !== dialog) return false;
			const { left, right, top, bottom } = dialog.getBoundingClientRect();
			return (
				event.clientX < left ||
				event.clientX > right ||
				event.clientY < top ||
				event.clientY > bottom
			);
		}
		let startedOutside = false;
		dialog.onpointerdown = (event) => {
			startedOutside = outside(event);
		};
		dialog.onclick = (event) => {
			if (startedOutside && outside(event)) closeButton?.click();
		};
		return () => {
			dialog.close();
			// 모달이 제거되기 전에는 외부 요소로 포커스를 돌릴 수 없습니다.
			if (document.activeElement === document.body && previous instanceof HTMLElement) {
				previous.focus({ preventScroll: true });
			}
		};
	}

	function handleCancel(event: Event) {
		// Bits UI가 닫기 애니메이션을 마친 뒤 dialog를 제거하도록 합니다.
		event.preventDefault();
		closeButton?.click();
	}
</script>

{#snippet nativeDialog({
	props
}: Parameters<NonNullable<DialogPrimitive.ContentProps['child']>>[0])}
	<dialog {...props} {@attach showModal} oncancel={handleCancel}>
		{@render content()}
	</dialog>
{/snippet}

<Dialog.Portal {...portalProps}>
	<Dialog.Overlay />
	<div
		data-slot="dialog-content-wrapper"
		class={cn(
			'pointer-events-none fixed inset-0 z-50 flex min-h-full flex-col items-center overflow-y-auto p-4 *:pointer-events-auto',
			mobileFullscreen && 'max-sm:p-0'
		)}
	>
		<DialogPrimitive.Content
			bind:ref
			child={native || (mobileFullscreen && mobile.current) ? nativeDialog : undefined}
			data-slot="dialog-content"
			class={cn(
				'bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 my-auto grid w-full max-w-full gap-4 rounded-lg border p-6 shadow-lg duration-200 backdrop:bg-transparent sm:max-w-lg',
				mobileFullscreen &&
					'dialog-fullscreen max-sm:h-full max-sm:max-h-none max-sm:grid-rows-[auto_minmax(0,1fr)_auto] max-sm:gap-0 max-sm:rounded-none max-sm:border-0 max-sm:p-0',
				className
			)}
			{...restProps}
		>
			{@render content()}
		</DialogPrimitive.Content>
	</div>
</Dialog.Portal>

{#snippet content()}
	{@render children?.()}
	<DialogPrimitive.Close
		bind:ref={closeButton}
		hidden={!showCloseButton}
		class="ring-offset-background focus:ring-ring absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
	>
		<XIcon />
		<span class="sr-only">Close</span>
	</DialogPrimitive.Close>
{/snippet}
