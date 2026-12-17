<script lang="ts">
	import { GearTooltipRenderer } from '#lib/features/gear-tooltip-renderer/index.ts';
	import type { ReadonlyGear } from '@malib/gear';
	import { onMount } from 'svelte';
	import { devicePixelRatio } from 'svelte/reactivity/window';
	import { strategies } from './captureStrategies';
	import './captureStyles.css';

	type Tooltip1Options = {
		cannot?: { level?: boolean; job?: boolean; gender?: boolean };
		incline: { combat: number } | { attack: number } | { attack: number; combat: number };
	};
	type Tooltip2Options = {
		cannot?: { level?: boolean; job?: boolean; gender?: boolean };
		incline: { equipped: true } | { combat: number };
		expand?: boolean;
	};

	let {
		gear,
		tooltipVersion,
		tooltip1Options,
		tooltip2Options,
		dataUrl = $bindable(null as string | null),
		maybeInvalidImage = $bindable(false),
		onError
	}: {
		gear: ReadonlyGear;
		tooltipVersion: '1' | '2';
		tooltip1Options: Tooltip1Options;
		tooltip2Options: Tooltip2Options;
		dataUrl?: string | null;
		maybeInvalidImage?: boolean;
		onError: () => void;
	} = $props();

	const widthPx = $derived(tooltipVersion === '1' ? 261 : 324);

	let rootEl: HTMLDivElement | undefined = $state();

	onMount(() => {
		let active = true;
		function fail() {
			if (!active) return;
			active = false;
			onError();
		}

		const timeout = setTimeout(fail, 15_000);
		async function runCapture() {
			try {
				const url = await capture();
				if (!active) return;
				const image = new Image();
				image.src = url;
				await image.decode();
				if (!active) return;
				maybeInvalidImage = image.naturalWidth !== widthPx || devicePixelRatio.current !== 1;
				dataUrl = url;
			} catch {
				fail();
			} finally {
				clearTimeout(timeout);
			}
		}

		let frame = requestAnimationFrame(() => {
			frame = requestAnimationFrame(runCapture);
		});
		return () => {
			active = false;
			cancelAnimationFrame(frame);
			clearTimeout(timeout);
		};
	});

	/**
	 * 루트 요소를 PNG로 변환한 data URL을 반환합니다.
	 * tooltipVersion에 따라 V1(두 패스) / V2(단일 패스) 전략을 사용합니다.
	 */
	export function capture(): Promise<string> {
		if (!rootEl) {
			return Promise.reject(new Error('GearTooltipImageRenderer: root element not ready'));
		}
		return strategies[tooltipVersion](rootEl);
	}
</script>

<div
	bind:this={rootEl}
	class="gt-image-renderer inline-block"
	style="width: {widthPx}px; image-rendering: pixelated;"
	aria-hidden="true"
>
	<GearTooltipRenderer {gear} {tooltipVersion} {tooltip1Options} {tooltip2Options} />
</div>
