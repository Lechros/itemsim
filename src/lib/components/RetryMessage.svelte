<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.ts';

	let { message, onRetry }: { message: string; onRetry: () => void } = $props();
</script>

<div class="flex flex-col items-start gap-2">
	<p class="text-muted-foreground text-sm" role="status">{message}</p>
	<Button variant="outline" size="sm" onclick={onRetry}>다시 시도</Button>
</div>
