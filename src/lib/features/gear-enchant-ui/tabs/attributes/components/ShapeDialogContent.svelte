<script lang="ts">
	import { getGearSearch, type SearchGearSummary } from '#lib/api/index.ts';
	import { GearIcon } from '#lib/components/icons/index.ts';
	import { SelectList, SelectListItem } from '#lib/components/select-list/index.ts';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.ts';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import type { Gear } from '@malib/gear';
	import { createQuery } from '@tanstack/svelte-query';
	import { SearchIcon, XIcon } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';

	const { gear }: { gear: Gear } = $props();

	let search = $state('');

	const query = createQuery(() => ({
		queryKey: ['gear-search', search, gear.type],
		queryFn: () => getGearSearch(search, gear.type),
		staleTime: 60 * 60 * 1000 // 1 hour
	}));

	let selectedId = $state<number>();
	const selected = $derived(query.data?.find((item) => item.id === selectedId));

	function setSearch(value: string) {
		search = value;
		selectedId = undefined;
	}
</script>

<Dialog.Content>
	<Dialog.Header>
		<Dialog.Title>외형 설정하기</Dialog.Title>
	</Dialog.Header>
	<div class="flex flex-col gap-4">
		<InputGroup.Root>
			<InputGroup.Addon align="inline-start">
				<SearchIcon />
			</InputGroup.Addon>
			<InputGroup.Input placeholder="아이템 이름" bind:value={() => search, setSearch} autofocus />
			<InputGroup.Addon align="inline-end">
				{#if search}
					<InputGroup.Button
						variant="ghost"
						size="icon-xs"
						aria-label="검색어 지우기"
						onclick={() => setSearch('')}
					>
						<XIcon />
					</InputGroup.Button>
				{/if}
			</InputGroup.Addon>
		</InputGroup.Root>

		{#if !search.trim()}
			<div class="text-muted-foreground h-72 text-sm">아이템 이름을 입력해 주세요.</div>
		{:else if query.isPending}
			<div class="text-muted-foreground h-72 text-sm">아이템을 검색하고 있어요.</div>
		{:else if query.isError}
			<div class="flex h-72 flex-col items-start gap-2">
				<p class="text-destructive text-sm">아이템을 검색하지 못했어요.</p>
				<Button variant="outline" size="sm" onclick={() => query.refetch()}>다시 시도</Button>
			</div>
		{:else if query.data?.length}
			<SelectList
				items={query.data}
				getKey={(item: SearchGearSummary) => String(item.id)}
				size={6}
				selected={selected ? String(selected.id) : null}
			>
				{#snippet children(item: SearchGearSummary)}
					<SelectListItem
						class="gap-3"
						value={String(item.id)}
						label={item.name}
						highlight={item.highlight}
						onSelect={() => (selectedId = item.id)}
						onDeselect={() => (selectedId = undefined)}
					>
						<GearIcon icon={item.icon} />
					</SelectListItem>
				{/snippet}
			</SelectList>
		{:else}
			<div class="text-muted-foreground h-72 text-sm">검색된 아이템이 없어요.</div>
		{/if}
	</div>
	<Dialog.Footer>
		<Dialog.Close class={buttonVariants({ variant: 'outline' })}>닫기</Dialog.Close>
		<Button
			class="h-auto min-h-9 min-w-0 shrink wrap-anywhere whitespace-normal"
			disabled={!selected || query.isError}
			onclick={() => {
				if (!selected || query.isError) return;
				gear.shape = {
					icon: selected.icon,
					name: selected.name
				};
				toast.success('선택한 아이템으로 외형을 변경했어요.', {
					description: selected.name,
					position: 'top-center',
					duration: 2000
				});
			}}
		>
			{#if selected}
				'{selected.name}' 외형 설정
			{:else}
				외형 설정
			{/if}
		</Button>
	</Dialog.Footer>
</Dialog.Content>
