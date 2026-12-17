<script lang="ts">
	import { getGearIconUrl } from '#lib/api/index.ts';
	import { UIImage2 } from '#lib/components/ui-image/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { GearTooltipRenderer } from '#lib/features/gear-tooltip-renderer/index.ts';
	import type { SettingsStore } from '#lib/stores/settings.svelte.ts';
	import { cn } from '#lib/utils/index.ts';
	import { PotentialGrade, type Gear } from '@malib/gear';
	import { ChevronUp, X } from '@lucide/svelte';
	import { getContext } from 'svelte';
	import { previewGesture } from './previewGesture';

	let { gear }: { gear: Gear } = $props();
	const settingsStore = getContext<SettingsStore>('settingsStore');
	let dialog: HTMLDialogElement;
	let summary: HTMLButtonElement;

	function getPotentialTitle(grade: PotentialGrade) {
		switch (grade) {
			case PotentialGrade.Normal:
				return 'potentialTitleNormal';
			case PotentialGrade.Rare:
				return 'potentialTitleRare';
			case PotentialGrade.Epic:
				return 'potentialTitleEpic';
			case PotentialGrade.Unique:
				return 'potentialTitleUnique';
			case PotentialGrade.Legendary:
				return 'potentialTitleLegendary';
		}
	}
</script>

{#snippet capsule()}
	<span
		aria-hidden="true"
		class="capsule before:bg-background/80 before:border-border relative isolate flex h-(--bar-height) items-center rounded-full before:border before:shadow-md before:backdrop-blur"
	>
		<span class="stats flex items-center gap-3 pr-4 pl-3 text-xs font-medium">
			<img
				src={getGearIconUrl(gear.shapeIcon)}
				alt=""
				class="max-h-9 max-w-9 shrink-0 [image-rendering:pixelated]"
				draggable="false"
			/>
			<span class={cn('flex items-center gap-1', !gear.star && 'text-muted-foreground')}>
				<UIImage2 image={gear.starScroll ? 'blueStar' : 'star'} />
				{gear.star}
			</span>
			<span
				class={cn('flex items-center gap-1', !gear.scrollUpgradeCount && 'text-muted-foreground')}
			>
				<UIImage2 image="scrollEnhanced" />
				{gear.scrollUpgradeCount}
			</span>
			<span class="flex items-center gap-1">
				<UIImage2 image={getPotentialTitle(gear.potentialGrade)} />
				<UIImage2 image={getPotentialTitle(gear.additionalPotentialGrade)} />
				{#if gear.exceptionalUpgradeCount > 0}
					<UIImage2 image="exceptionalNormal" />
				{/if}
			</span>
			<ChevronUp class="text-muted-foreground size-4" /></span
		>
	</span>
{/snippet}

<div class="preview">
	<button
		type="button"
		aria-label={gear.name + ' 장비 정보'}
		aria-haspopup="dialog"
		bind:this={summary}
		class="summary focus-visible:ring-ring fixed inset-x-0 bottom-(--bottom) z-50 mx-auto h-(--bar-height) w-fit touch-none rounded-full outline-none select-none focus-visible:ring-2"
	>
		{@render capsule()}
	</button>

	<dialog
		bind:this={dialog}
		aria-label={gear.name + ' 장비 정보'}
		class="text-foreground fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-clip bg-transparent"
	>
		<div
			{@attach (detail) => previewGesture(detail, summary)}
			class="detail pointer-events-none absolute inset-x-2 bottom-0 z-10 mx-auto w-fit max-w-[calc(100%-1rem)] touch-pan-y touch-pinch-zoom overflow-x-hidden overflow-y-auto overscroll-none select-none *:pointer-events-auto"
		>
			<GearTooltipRenderer
				interactive
				fitWidth
				{gear}
				tooltipVersion={settingsStore.tooltipVersion}
				tooltip1Options={settingsStore.tooltip1Options}
				tooltip2Options={settingsStore.tooltip2Options}
			/>
		</div>
		<div class="fold pointer-events-none absolute inset-x-0 bottom-(--bottom) z-20 mx-auto w-fit">
			{@render capsule()}
			<div class="close absolute inset-0 mx-auto w-fit">
				<Button
					variant="outline"
					size="icon"
					class="dark:bg-background dark:hover:bg-accent pointer-events-auto size-(--bar-height) rounded-full"
					aria-label="장비 정보 닫기"
					onclick={() => dialog.close()}
				>
					<X class="size-5" />
				</Button>
			</div>
		</div>
		<button
			type="button"
			aria-label="바깥을 눌러 닫기"
			tabindex="-1"
			class="shade absolute inset-0 touch-none bg-black/50"
			onclick={() => dialog.close()}
		></button>
	</dialog>
</div>

<style>
	.preview {
		--bar-height: 3rem;
		--bottom: calc(0.75rem + env(safe-area-inset-bottom));
		height: calc(var(--bar-height) + var(--bottom) + 1rem);
	}
	dialog::backdrop {
		background: transparent;
	}
	.detail {
		--top: calc(env(safe-area-inset-top) + 1.5rem);
		max-height: 100%;
		padding-top: var(--top);
		scrollbar-width: none;
		padding-bottom: calc(var(--bottom) + var(--bar-height) + 0.5rem);
	}
	.detail::-webkit-scrollbar {
		display: none;
	}
	.preview:has(dialog[open]) .summary {
		opacity: 0;
	}
	.capsule::before {
		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: inherit;
	}
	dialog[open] .capsule::before {
		inset-inline: calc((100% - var(--bar-height)) / 2);
		background-color: var(--background);
	}
	dialog[open] .stats {
		opacity: 0;
		transform: scale(0.84);
	}
	dialog[open] .detail {
		transform: translateY(0);
	}
	dialog[open] .shade {
		opacity: 1;
	}

	dialog[open]:global([data-pulling]) .detail {
		transform: translateY(calc((100% - var(--top)) * (1 - var(--progress))));
	}
	dialog[open]:global([data-pulling]) .shade {
		opacity: var(--progress);
	}
	dialog[open]:global([data-pulling]) .capsule::before {
		inset-inline: calc((100% - var(--bar-height)) / 2 * var(--progress));
		background-color: color-mix(
			in oklab,
			var(--background) calc(80% + var(--progress) * 20%),
			transparent
		);
	}
	dialog[open]:global([data-pulling]) .stats {
		opacity: clamp(0, 1 - var(--progress) * 3, 1);
		transform: scale(max(0.84, 1 - 0.55 * var(--progress)));
	}
	dialog[open]:global([data-pulling]) .close {
		opacity: clamp(0, var(--progress) * 3 - 0.6, 1);
		transform: scale(calc(0.8 + 0.2 * var(--progress)));
	}
	dialog[open]:global([data-pulling]) .close :global(button) {
		border-color: transparent;
		background: transparent;
		box-shadow: none;
		transition: none;
	}
	@media (prefers-reduced-motion: no-preference) {
		.summary {
			transition: opacity 0s 500ms;
		}
		.preview:has(dialog[open]) .summary {
			transition-delay: 0s;
		}
		.fold .capsule::before {
			transition:
				inset 220ms cubic-bezier(0.22, 0.8, 0.2, 1),
				background-color 100ms ease;
		}
		.stats {
			transition:
				opacity 110ms 75ms ease-out,
				transform 180ms 30ms ease-out;
		}
		dialog[open] .stats {
			transition:
				opacity 70ms ease-out,
				transform 110ms ease-out;
		}
		dialog {
			--settle: 500ms cubic-bezier(0.32, 0.72, 0, 1);
			transition:
				display 500ms allow-discrete,
				overlay 500ms allow-discrete;
		}
		.shade {
			transition: opacity var(--settle);
		}
		.detail {
			transition: transform var(--settle);
		}
		.close {
			transition:
				opacity 100ms ease,
				transform 170ms ease;
		}
		dialog[open] .close {
			transition:
				opacity 100ms 65ms ease,
				transform 260ms 50ms cubic-bezier(0.18, 0.82, 0.2, 1);
		}
		dialog:not([open]),
		dialog:not([open]) .close :global(button) {
			pointer-events: none;
		}
		dialog:not([open]) .shade,
		dialog:not([open]) .close {
			opacity: 0;
		}
		dialog:not([open]) .detail {
			transform: translateY(calc(100% - var(--top)));
		}
		dialog:not([open]) .close {
			transform: scale(0.8);
		}
		dialog[open]:global([data-pulling]) :is(.detail, .shade, .stats, .close),
		dialog[open]:global([data-pulling]) .capsule::before {
			transition: none;
		}
		@starting-style {
			dialog[open] .capsule::before {
				inset-inline: 0;
				background-color: color-mix(in oklab, var(--background) 80%, transparent);
			}
			dialog[open] .stats {
				opacity: 1;
				transform: scale(1);
			}
			dialog[open] .shade,
			dialog[open] .close {
				opacity: 0;
			}
			dialog[open] .detail {
				transform: translateY(calc(100% - var(--top)));
			}
			dialog[open] .close {
				transform: scale(0.8);
			}
		}
	}
</style>
