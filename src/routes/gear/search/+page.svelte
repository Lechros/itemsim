<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import {
		getGearDatas,
		getGearHashes,
		getGearSearch,
		type SearchGearSummary
	} from '#lib/api/index.ts';
	import { GearIcon } from '#lib/components/icons/index.ts';
	import { SelectListItem, SelectListVirtualizer } from '#lib/components/select-list/index.ts';
	import RetryMessage from '#lib/components/RetryMessage.svelte';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.ts';
	import * as Drawer from '#lib/components/ui/drawer/index.ts';

	import { ScrollArea } from '#lib/components/ui/scroll-area/index.ts';
	import { Spinner } from '#lib/components/ui/spinner/index.ts';
	import FormSection from '#lib/features/gear-enchant-ui/form/FormSection.svelte';
	import { MainNavbar, MobileNavbar } from '#lib/features/navigation/main-navbar/index.ts';
	import { createSearchSelectState, SearchInput } from '#lib/features/search/index.ts';
	import { addGearData } from '#lib/stores/gear-inventory.ts';
	import { cn } from '#lib/utils/index.ts';
	import { createQuery, keepPreviousData } from '@tanstack/svelte-query';
	import { josa } from 'es-hangul';
	import { ArrowLeft, TrashIcon } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';

	let searchQuery = $state('');

	const query = createQuery(() => ({
		queryKey: ['gear-search', searchQuery.trim()],
		queryFn: ({ signal }) => getGearSearch(searchQuery, undefined, signal),
		placeholderData: keepPreviousData,
		retry: false,
		staleTime: 60 * 60 * 1000 // 1 hour
	}));

	function setSearch(value: string) {
		searchQuery = value;
		if (viewportRef) viewportRef.scrollTop = 0;
	}

	const selected = createSearchSelectState();

	let viewportRef = $state<HTMLDivElement | null>(null);

	let introHeight = $state(0);
	let searchHeight = $state(0);

	let open = $state(false);
	let isAdding = $state(false);

	async function handleAdd() {
		const ids = selected.gears.map((gear) => gear.id);
		if (ids.length === 0) return;
		isAdding = true;
		open = false;
		try {
			const [gears, hashes] = await Promise.all([getGearDatas(ids), getGearHashes(ids)]);
			const seq = await addGearData(gears, hashes);
			selected.clear();
			if (gears.length === 1) {
				toast.success(`${josa(gears[0].name, '을/를')} 추가했어요.`, {
					position: 'top-center',
					action: {
						label: '이동',
						onClick: () => {
							goto(resolve('/gear/[seq]', { seq: String(seq) }), { replaceState: true });
						}
					}
				});
			} else {
				toast.success(`아이템 ${gears.length}개가 추가되었어요.`, {
					position: 'top-center'
				});
			}
		} catch (error) {
			toast.error('아이템을 추가하지 못했어요.', {
				description: error instanceof Error ? error.message : String(error),
				position: 'top-center'
			});
		} finally {
			isAdding = false;
		}
	}
</script>

<svelte:head>
	<title>아이템 추가 - 아이템 시뮬레이터</title>
</svelte:head>

<div class="flex h-dvh flex-col">
	<ScrollArea class="min-h-0 flex-1" bind:viewportRef>
		<MainNavbar class="hidden md:block" />
		<MobileNavbar class="gap-4">
			<h1 class="text-base font-semibold">아이템 추가</h1>
		</MobileNavbar>

		<div class="mx-auto min-h-[calc(100%-3.5rem)] max-w-screen-sm sm:border-x">
			<div class="hidden md:block" bind:offsetHeight={introHeight}>
				<div class="px-4 py-3">
					<Button
						variant="ghost"
						size="sm"
						class="text-muted-foreground cursor-pointer"
						onclick={() => history.back()}
					>
						<ArrowLeft />
						인벤토리
					</Button>
				</div>

				<FormSection>
					<h1 class="text-2xl">아이템 추가</h1>
				</FormSection>
			</div>

			<!-- Search Input -->
			<div
				class="bg-background sticky top-14 z-50 border-b px-4 pb-3 md:pt-3"
				bind:offsetHeight={searchHeight}
			>
				<SearchInput
					placeholder="아이템 이름"
					bind:value={() => searchQuery, setSearch}
					loading={query.isFetching}
					autofocus
				/>
			</div>

			<!-- Search Results -->
			{#if !searchQuery.trim()}
				<div class="px-5 py-4">
					<p class="text-muted-foreground text-sm">아이템 이름을 입력해 주세요.</p>
				</div>
			{:else if query.isError}
				<div class="px-5 py-4">
					<RetryMessage message="아이템을 검색하지 못했어요." onRetry={() => query.refetch()} />
				</div>
			{:else if query.data?.length}
				{#if viewportRef}
					<div inert={query.isPlaceholderData}>
						<SelectListVirtualizer
							multiple
							allowDeselect
							selectedSet={selected.ids}
							items={query.data}
							getKey={(item: SearchGearSummary) => String(item.id)}
							startMargin={56 + introHeight + searchHeight}
							bufferSize={96}
							scrollRef={viewportRef}
						>
							{#snippet children(item: SearchGearSummary)}
								<SelectListItem
									class="gap-3 rounded-none pl-4"
									value={String(item.id)}
									label={item.name}
									highlight={item.highlight}
									onSelect={() => selected.add(item)}
									onDeselect={() => selected.delete(item)}
								>
									<GearIcon icon={item.icon} showStatus />
								</SelectListItem>
							{/snippet}
						</SelectListVirtualizer>
					</div>
				{/if}
			{:else if !query.isFetching}
				<div class="px-5 py-4">
					<p class="text-muted-foreground text-sm">검색된 아이템이 없어요.</p>
				</div>
			{/if}
		</div>
	</ScrollArea>
	<footer class="shrink-0">
		<div class="bg-background mx-auto flex max-w-screen-sm flex-col border-t sm:border-x">
			<div class="flex flex-col justify-between gap-4 px-4 py-3 sm:flex-row sm:items-center">
				{#if selected.count > 0}
					<div class="text-sm">
						선택한 아이템 <span class="font-semibold">{selected.count}</span>개
					</div>
				{:else}
					<div class="text-muted-foreground text-sm">선택한 아이템 없음</div>
				{/if}
				<div class="flex items-center gap-2">
					<Drawer.Root bind:open>
						<Drawer.Trigger class={cn(buttonVariants({ variant: 'outline' }), 'group flex-1')}>
							확인하기
						</Drawer.Trigger>
						<Drawer.Content>
							<div class="mx-auto flex min-h-0 w-full max-w-screen-sm flex-col">
								<Drawer.Header>
									<Drawer.Title>선택한 아이템</Drawer.Title>
									<Drawer.Description>
										{#if selected.count > 0}
											아이템을 제외하거나 추가할 수 있어요.
										{:else}
											선택한 아이템이 없어요.
										{/if}
									</Drawer.Description>
								</Drawer.Header>
								<ScrollArea class="flex min-h-0 flex-col px-4">
									{#each selected.gears as gear (gear.id)}
										<div class="flex h-12 items-center gap-2 border-b px-1 last:border-b-0">
											<div class="flex min-w-0 flex-1 items-center gap-3">
												<GearIcon icon={gear.icon} showStatus />
												<span class="min-w-0 flex-1 truncate text-sm font-medium" title={gear.name}
													>{gear.name}</span
												>
											</div>
											<Button
												variant="ghost"
												size="icon"
												class="text-muted-foreground"
												aria-label="{gear.name} 제외"
												onclick={() => selected.delete(gear)}
											>
												<TrashIcon />
											</Button>
										</div>
									{/each}
								</ScrollArea>
								<Drawer.Footer>
									<Drawer.Close class={buttonVariants({ variant: 'outline' })}>닫기</Drawer.Close>
									{#if selected.count > 0}
										<Button disabled={isAdding} onclick={handleAdd}>
											{#if isAdding}
												<Spinner />
											{/if}
											{selected.count}개 추가
										</Button>
									{/if}
								</Drawer.Footer>
							</div>
						</Drawer.Content>
					</Drawer.Root>
					<Button class="flex-1" disabled={selected.count === 0 || isAdding} onclick={handleAdd}>
						{#if isAdding}
							<Spinner />
						{/if}
						{selected.count}개 추가
					</Button>
				</div>
			</div>
		</div>
	</footer>
</div>
