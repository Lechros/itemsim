<script lang="ts">
	import { getGearSearch, type SearchGearSummary } from '#lib/api/index.ts';
	import { GearIcon } from '#lib/components/icons/index.ts';
	import { SelectList, SelectListItem } from '#lib/components/select-list/index.ts';
	import RetryMessage from '#lib/components/RetryMessage.svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import { SearchInput } from '#lib/features/search/index.ts';
	import type { Gear } from '@malib/gear';
	import { createQuery, keepPreviousData } from '@tanstack/svelte-query';
	import { toast } from 'svelte-sonner';

	const { gear }: { gear: Gear } = $props();

	let search = $state('');

	const query = createQuery(() => ({
		queryKey: ['gear-search', search.trim(), gear.type],
		queryFn: ({ signal }) => getGearSearch(search, gear.type, signal),
		placeholderData: keepPreviousData,
		retry: false,
		staleTime: 60 * 60 * 1000 // 1 hour
	}));

	let selectedId = $state<number>();
	const selected = $derived(query.data?.find((item) => item.id === selectedId));

	function setSearch(value: string) {
		search = value;
		selectedId = undefined;
	}
</script>

<Dialog.Content mobileFullscreen onOpenAutoFocus={() => setSearch('')}>
	<Dialog.Header>
		<Dialog.Title>외형 설정하기</Dialog.Title>
	</Dialog.Header>
	<div class="flex min-w-0 flex-col gap-4 max-sm:p-4">
		<SearchInput
			placeholder="아이템 이름을 입력해 주세요."
			bind:value={() => search, setSearch}
			loading={query.isFetching}
			autofocus
		/>

		<div class="grid min-h-0 grid-rows-[minmax(0,1fr)] max-sm:flex-1 sm:h-72">
			{#if search.trim()}
				{#if query.isError}
					<RetryMessage message="아이템을 검색하지 못했어요." onRetry={() => query.refetch()} />
				{:else if query.data?.length}
					<div class="contents" inert={query.isPlaceholderData}>
						{#key query.data}
							<SelectList
								items={query.data}
								getKey={(item: SearchGearSummary) => String(item.id)}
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
										<GearIcon icon={item.icon} showStatus />
									</SelectListItem>
								{/snippet}
							</SelectList>
						{/key}
					</div>
				{:else if !query.isFetching}
					<div class="text-muted-foreground text-sm">검색된 아이템이 없어요.</div>
				{/if}
			{/if}
		</div>
	</div>
	<Dialog.Footer class="grid-cols-2 gap-y-4 sm:items-center">
		<p class="col-span-2 min-w-0 text-sm wrap-anywhere sm:mr-auto" role="status">
			{#if selected}
				선택한 외형 <span class="font-semibold">{selected.name}</span>
			{:else}
				<span class="text-muted-foreground">선택한 외형 없음</span>
			{/if}
		</p>
		<Dialog.Close class={buttonVariants({ variant: 'outline' })}>닫기</Dialog.Close>
		<Dialog.Close
			class={buttonVariants()}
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
			외형 설정
		</Dialog.Close>
	</Dialog.Footer>
</Dialog.Content>
