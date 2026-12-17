<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.ts';
	import { ScrollArea } from '#lib/components/ui/scroll-area/index.ts';
	import * as Select from '#lib/components/ui/select/index.ts';
	import { Switch } from '#lib/components/ui/switch/index.ts';
	import FormControl from '#lib/features/gear-enchant-ui/form/FormControl.svelte';
	import FormItem from '#lib/features/gear-enchant-ui/form/FormItem.svelte';
	import FormLabel from '#lib/features/gear-enchant-ui/form/FormLabel.svelte';
	import FormSection from '#lib/features/gear-enchant-ui/form/FormSection.svelte';
	import DarkModeButton from '#lib/features/navigation/main-navbar/DarkModeButton.svelte';
	import { MainNavbar, MobileNavbar } from '#lib/features/navigation/main-navbar/index.ts';
	import type { SettingsStore } from '#lib/stores/settings.svelte.ts';
	import { ArrowLeft } from '@lucide/svelte';
	import { getContext } from 'svelte';

	const settingsStore = getContext<SettingsStore>('settingsStore');

	const tooltipVersions = [
		{ value: '2', label: '3 - 최신' },
		{ value: '1', label: '2 - 구버전 (베타)' }
	];
</script>

<svelte:head>
	<title>설정 - 아이템 시뮬레이터</title>
</svelte:head>

<ScrollArea class="h-dvh">
	<MainNavbar class="hidden md:block" />
	<MobileNavbar class="gap-4 border-b">
		<h1 class="flex-1 text-base font-semibold">설정</h1>
		<DarkModeButton />
	</MobileNavbar>

	<main class="mx-auto min-h-[calc(100%-3.5rem)] max-w-screen-sm sm:border-x">
		<div class="hidden md:block">
			<div class="px-4 py-3">
				<Button
					variant="ghost"
					size="sm"
					class="text-muted-foreground cursor-pointer"
					onclick={() => history.back()}
				>
					<ArrowLeft />
					돌아가기
				</Button>
			</div>
			<FormSection>
				<h1 class="text-2xl">설정</h1>
			</FormSection>
		</div>

		<FormSection class="max-md:gap-6 max-md:px-4">
			<FormItem class="flex-row flex-wrap items-center justify-between">
				<FormLabel for="tooltip-version" title="툴팁 버전" />
				<FormControl>
					<Select.Root type="single" bind:value={settingsStore.tooltipVersion}>
						<Select.Trigger id="tooltip-version" class="w-40">
							{tooltipVersions.find((version) => version.value === settingsStore.tooltipVersion)
								?.label}
						</Select.Trigger>
						<Select.Content>
							{#each tooltipVersions as version (version.value)}
								<Select.Item value={version.value}>{version.label}</Select.Item>
							{/each}
						</Select.Content>
					</Select.Root>
				</FormControl>
			</FormItem>
			{#if settingsStore.tooltipVersion === '2'}
				<FormItem class="flex-row items-center justify-between">
					<FormLabel
						for="tooltip-expand"
						title="강화 정보 상세 표시"
						description="스타포스·주문서·추가옵션을 기본으로 펼쳐서 표시해요. 툴팁을 빠르게 두 번 눌러 상세 정보를 펼치거나 접을 수 있어요."
						variant="nested"
						class="max-md:text-balance max-md:break-keep"
					/>
					<FormControl>
						<Switch
							id="tooltip-expand"
							class="relative after:absolute after:top-1/2 after:left-1/2 after:size-11 after:-translate-1/2"
							bind:checked={settingsStore.tooltip2Options.expand}
						/>
					</FormControl>
				</FormItem>
			{/if}
		</FormSection>
	</main>
</ScrollArea>
