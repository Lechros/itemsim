<script lang="ts">
	import { resolve } from '$app/paths';
	import { GearIcon } from '#lib/components/icons/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import { extractGearData, type GearRow } from '#lib/stores/gear-inventory.ts';
	import { ReadonlyGear } from '@malib/gear';
	import { DownloadIcon, ExternalLinkIcon, ImageIcon, Trash2Icon } from '@lucide/svelte';

	let {
		item,
		onClose,
		onImage,
		onExport,
		onDelete
	}: {
		item: GearRow;
		onClose: () => void;
		onImage: (item: GearRow) => void;
		onExport: (item: GearRow) => void;
		onDelete: (item: GearRow) => void;
	} = $props();

	const gear = $derived(new ReadonlyGear(extractGearData(item)));
	let open = $state(true);

	function run(action: (item: GearRow) => void) {
		action(item);
		onClose();
	}
</script>

<Dialog.Root
	bind:open
	onOpenChangeComplete={(value) => {
		if (!value) onClose();
	}}
>
	<Dialog.Content
		native
		showCloseButton={false}
		class="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm gap-6 overflow-y-auto overscroll-contain sm:max-w-sm"
	>
		<div class="flex flex-col items-center gap-3">
			<div class="grid size-16 place-items-center" aria-hidden="true">
				<GearIcon icon={gear.shapeIcon} scale={2} />
			</div>
			<Dialog.Title class="text-center leading-snug break-keep">{gear.name}</Dialog.Title>
		</div>
		<div class="grid gap-2 *:h-11">
			<Button href={resolve('/gear/[seq]', { seq: String(item.seq) })}
				><ExternalLinkIcon />열기</Button
			>
			<Button variant="outline" onclick={() => run(onImage)}><ImageIcon />이미지 보기</Button>
			<Button variant="outline" onclick={() => run(onExport)}><DownloadIcon />내보내기</Button>
			<Button class="mt-2" variant="danger" onclick={() => run(onDelete)}
				><Trash2Icon />삭제하기</Button
			>
		</div>
	</Dialog.Content>
</Dialog.Root>
