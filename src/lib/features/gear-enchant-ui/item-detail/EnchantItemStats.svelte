<script lang="ts">
	import { BalancedGrid } from '../balanced-grid/index.ts';

	let { options }: { options: readonly [string, string][] } = $props();
</script>

<BalancedGrid items={options} size={6} class="gap-x-8 gap-y-0.5" classes={{ column: 'gap-y-0.5' }}>
	{#snippet itemRenderer([stat, value])}
		<div class="text-sm">
			<span>{stat}</span>
			<span class="font-semibold">{value}</span>
		</div>
	{/snippet}
</BalancedGrid>
