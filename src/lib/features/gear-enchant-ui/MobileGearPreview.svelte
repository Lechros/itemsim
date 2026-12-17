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
	import { pullToClose } from './pullToClose';

	let { gear }: { gear: Gear } = $props();
	const settingsStore = getContext<SettingsStore>('settingsStore');
	let dialog: HTMLDialogElement;
	let detail: HTMLDivElement;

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

<div class="preview">
	<button
		type="button"
		aria-label={gear.name + ' 장비 정보'}
		aria-haspopup="dialog"
		onclick={() => {
			dialog.showModal();
			detail.scrollTop = 0;
		}}
		class="summary before:bg-background/80 focus-visible:ring-ring before:border-border fixed inset-x-0 bottom-(--bottom) z-50 mx-auto h-(--bar-height) w-fit rounded-full outline-none before:border before:shadow-md before:backdrop-blur focus-visible:ring-2"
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
	</button>

	<dialog
		bind:this={dialog}
		aria-label={gear.name + ' 장비 정보'}
		class="text-foreground fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent"
	>
		<div
			class="panel absolute inset-x-2 bottom-(--bottom) z-10 mx-auto flex w-fit max-w-[calc(100%-1rem)] flex-col items-center gap-2"
		>
			<div class="surface grid min-h-0 w-full grid-rows-[minmax(0,1fr)] overflow-hidden">
				<div
					bind:this={detail}
					{@attach pullToClose}
					class="detail max-h-full overflow-y-auto overscroll-none select-none"
				>
					<GearTooltipRenderer
						fitWidth
						{gear}
						tooltipVersion={settingsStore.tooltipVersion}
						tooltip1Options={settingsStore.tooltip1Options}
						tooltip2Options={settingsStore.tooltip2Options}
					/>
				</div>
			</div>
			<div class="fold shrink-0">
				<Button
					variant="outline"
					size="icon"
					class="dark:bg-background dark:hover:bg-accent size-(--bar-height) rounded-full"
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
			class="shade absolute inset-0 touch-none bg-black/35"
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
	.panel {
		max-height: calc(100dvh - var(--bottom) - env(safe-area-inset-top) - 0.5rem);
	}
	.summary::before {
		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: inherit;
	}
	.preview:has(dialog[open]) .summary::before {
		inset-inline: calc((100% - var(--bar-height)) / 2);
		background-color: var(--background);
	}
	.preview:has(dialog[open]) .stats {
		opacity: 0;
		transform: scale(0.84);
	}
	dialog[open] .detail {
		transform: translateY(var(--pull-y, 0px));
	}
	dialog[open] .shade {
		opacity: var(--shade-opacity, 1);
	}

	@media (prefers-reduced-motion: no-preference) {
		.summary::before {
			transition:
				inset 220ms cubic-bezier(0.22, 0.8, 0.2, 1),
				background-color 100ms ease;
		}
		.stats {
			transition:
				opacity 110ms 75ms ease-out,
				transform 180ms 30ms ease-out;
		}
		.preview:has(dialog[open]) .stats {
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
		.surface {
			transform-origin: bottom;
		}
		.detail {
			transition: transform var(--settle);
		}
		.fold {
			transition:
				opacity 100ms ease,
				transform 170ms ease;
		}
		dialog[open] .surface {
			transition:
				transform var(--settle),
				opacity 110ms ease-out;
		}
		dialog[open] .fold {
			transition:
				opacity 100ms 65ms ease,
				transform 260ms 50ms cubic-bezier(0.18, 0.82, 0.2, 1);
		}
		dialog:not([open]) {
			pointer-events: none;
		}
		dialog:not([open]) .shade,
		dialog:not([open]) .fold {
			opacity: 0;
		}
		dialog:not([open]) .detail {
			transform: translateY(100%);
		}
		dialog:not([open]) .fold {
			transform: rotate(-45deg);
		}
		@starting-style {
			dialog[open] .shade,
			dialog[open] .surface,
			dialog[open] .fold {
				opacity: 0;
			}
			dialog[open] .detail {
				transform: translateY(calc(100% - var(--bar-height)));
			}
			dialog[open] .surface {
				transform: translateY(0.5rem) scale(0.96);
			}
			dialog[open] .fold {
				transform: rotate(-45deg);
			}
		}
	}
</style>
