<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { ScrollArea } from '#lib/components/ui/scroll-area/index.ts';
	import { GearEnchantUI } from '#lib/features/gear-enchant-ui/index.ts';
	import { MainNavbar } from '#lib/features/navigation/main-navbar/index.ts';
	import { getGearData, updateGearData } from '#lib/stores/gear-inventory.ts';
	import { Gear, type GearData } from '@malib/gear';
	import { Loader2 } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const seq = $derived(Number(data.seq));
	const initialTab = $derived<string | undefined>(data.initialTab);

	let viewportRef = $state<HTMLElement | null>(null);

	afterNavigate(({ from, to }) => {
		if (from?.url.searchParams.get('tab') !== to?.url.searchParams.get('tab')) {
			viewportRef?.scrollTo({ top: 0 });
		}
	});

	let isLoading = $state(true);
	let gearData = $state<GearData | undefined>(undefined);
	let lastGearData = $state<GearData | undefined>(undefined);
	const gear = $derived(gearData ? new Gear(gearData) : undefined);

	$effect(() => {
		getGearData(seq)
			.then((d) => {
				gearData = d;
				lastGearData = structuredClone(d);
			})
			.finally(() => {
				isLoading = false;
			});
	});

	async function onGearUpdated(newGear: GearData, newHash: string) {
		const updatedSeq = seq;
		const count = await updateGearData(updatedSeq, newGear, { hash: newHash });
		if (!count) throw new Error('인벤토리에서 아이템을 찾을 수 없어요.');
		if (seq === updatedSeq) {
			lastGearData = structuredClone(newGear);
			gearData = newGear;
		}
	}

	$effect(() => {
		if (gearData && JSON.stringify(gearData) !== JSON.stringify(lastGearData)) {
			const snapshot = $state.snapshot(gearData);
			updateGearData(seq, snapshot)
				.then(() => {
					lastGearData = snapshot;
				})
				.catch((e) => {
					toast.error('아이템 저장에 실패했습니다.', {
						description: e.message,
						position: 'top-center'
					});
				});
		}
	});
</script>

<svelte:head>
	{#if gear}
		<title>{gear.name} - 아이템 시뮬레이터</title>
	{/if}
</svelte:head>

<ScrollArea class="h-dvh" bind:viewportRef>
	<MainNavbar class="hidden md:block" />

	{#if isLoading}
		<div class="flex w-full items-center justify-center py-4">
			<Loader2 class="h-10 w-10 animate-spin" />
		</div>
	{:else if !gear}
		<div class="flex w-full flex-col items-center justify-center gap-4 py-4">
			<h2 class="text-2xl font-semibold">잘못된 접근입니다.</h2>
			<Button variant="outline" href="/">돌아가기</Button>
		</div>
	{:else}
		<GearEnchantUI {gear} {seq} {initialTab} {onGearUpdated} />
	{/if}
</ScrollArea>
