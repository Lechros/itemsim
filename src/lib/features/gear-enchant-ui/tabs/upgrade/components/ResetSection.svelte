<script lang="ts">
	import GearResetSection from '#lib/features/gear-enchant-ui/GearResetSection.svelte';
	import { josa } from 'es-hangul';
	import type { Gear } from '@malib/gear';

	let { gear }: { gear: Gear } = $props();
	const growthScroll = $derived(gear.growth?.scroll);
	const description = $derived(
		'모든 주문서 강화 효과가 사라지고 업그레이드 가능 횟수가 복원돼요.' +
			(growthScroll ? ` ${josa(growthScroll, '으로/로')} 부여된 성장 효과도 함께 사라져요.` : '')
	);
</script>

<GearResetSection
	target="주문서 강화"
	{description}
	disabled={!gear.canResetUpgrade ||
		gear.scrollUpgradeableCount === gear.scrollTotalUpgradeableCount}
	onReset={() => gear.resetUpgrade()}
/>
