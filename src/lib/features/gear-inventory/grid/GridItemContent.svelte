<script lang="ts">
	import { GearIcon } from '#lib/components/icons/index.ts';
	import PotentialTitle from '#lib/features/gear-enchant-ui/tabs/potential/components/PotentialTitle.svelte';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import { UIImage2 } from '#lib/components/ui-image/index.ts';
	import { GearCapability, type GearData, ReadonlyGear } from '@malib/gear';
	import { Separator } from '#lib/components/ui/separator/index.ts';

	let {
		gearData,
		scale = 1
	}: {
		gearData: GearData;
		scale?: number;
	} = $props();

	const gear = $derived(new ReadonlyGear(gearData));
</script>

<GearIcon icon={gear.shapeIcon} {scale} showStatus />
{#if gear.star || gear.scrollUpgradeCount}
	<div class="absolute top-2 left-2 flex gap-1">
		<Badge variant="outline" class="bg-background/60 backdrop-blur">
			{#if gear.star}
				<div class="flex items-center gap-1">
					<UIImage2 image={gear.starScroll ? 'blueStar' : 'star'} />
					{gear.star}
				</div>
			{/if}
			{#if gear.star && gear.scrollUpgradeCount}
				<Separator orientation="vertical" class="mx-1" />
			{/if}
			{#if gear.scrollUpgradeCount}
				<div class="flex items-center gap-1">
					<UIImage2 image="scrollEnhanced" />
					{gear.scrollUpgradeCount}
				</div>
			{/if}
		</Badge>
	</div>
{/if}
{#if gear.attributes.canPotential !== GearCapability.Cannot}
	<div class="absolute right-2.5 bottom-2.5 flex flex-col gap-1">
		<PotentialTitle grade={gear.potentialGrade} />
		<PotentialTitle grade={gear.additionalPotentialGrade} />
	</div>
{/if}
{#if gear.exceptionalTotalUpgradeableCount > 0}
	<div class="absolute bottom-2.5 left-2.5 flex flex-col gap-1">
		{#if gear.exceptionalUpgradeCount > 0}
			<UIImage2 image="exceptionalNormal" />
		{:else}
			<UIImage2 image="potentialTitleNormal" />
		{/if}
	</div>
{/if}
