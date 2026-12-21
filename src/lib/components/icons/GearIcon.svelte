<script lang="ts">
	import { getGearIconOrigin, getGearIconUrl } from '#lib/api/index.ts';
	import OriginIcon from './OriginIcon.svelte';
	import { createQuery } from '@tanstack/svelte-query';

	let {
		icon,
		scale = 1,
		showStatus = false
	}: {
		icon: string;
		scale?: number;
		showStatus?: boolean;
	} = $props();

	const query = createQuery(() => ({
		queryKey: ['gear-icon-origin', icon],
		queryFn: () => getGearIconOrigin(icon),
		retry: false,
		staleTime: 1000 * 60 * 60 // 1 hour
	}));
</script>

{#key icon}
	<OriginIcon
		src={getGearIconUrl(icon)}
		alt={icon}
		origin={query.data}
		originError={query.isError}
		{scale}
		{showStatus}
	/>
{/key}
