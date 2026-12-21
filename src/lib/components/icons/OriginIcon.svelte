<script lang="ts">
	import { Spinner } from '#lib/components/ui/spinner/index.ts';
	import { ImageExclamationPoint } from '@lucide/svelte';

	let {
		src,
		alt,
		origin,
		originError = false,
		scale = 1,
		showStatus = false
	}: {
		src: string;
		alt: string;
		origin?: [number, number];
		originError?: boolean;
		scale?: number;
		showStatus?: boolean;
	} = $props();

	const ml = $derived(origin ? -origin[0] : 0);
	const mt = $derived(origin ? 32 - origin[1] : 0);
	let imageState = $state<'loading' | 'loaded' | 'error'>('loading');
	const failed = $derived(originError || imageState === 'error');
	const ready = $derived(!failed && origin !== undefined && imageState === 'loaded');
	let showSpinner = $state(false);

	$effect(() => {
		if (!showStatus || ready || failed) return;
		const timer = setTimeout(() => (showSpinner = true), 200);
		return () => {
			clearTimeout(timer);
			showSpinner = false;
		};
	});
</script>

<div class="relative h-8 w-8 shrink-0" style:scale={showStatus && !ready ? 1 : scale}>
	<img
		{src}
		{alt}
		style="margin-left: {ml}px; margin-top: {mt}px"
		class:invisible={showStatus ? !ready : origin === undefined}
		onload={() => (imageState = 'loaded')}
		onerror={() => (imageState = 'error')}
		draggable="false"
	/>
	{#if showStatus && !ready}
		<div class="text-muted-foreground pointer-events-none absolute inset-0 grid place-items-center">
			{#if failed}
				<ImageExclamationPoint class="size-5" role="img" aria-label="아이콘 로드 실패" />
			{:else if showSpinner}
				<span class="motion-safe:animate-in fade-in duration-100"
					><Spinner aria-label="아이콘 로딩 중" /></span
				>
			{/if}
		</div>
	{/if}
</div>

<style>
	img {
		image-rendering: pixelated;
		max-width: none;
		pointer-events: none;
	}
</style>
