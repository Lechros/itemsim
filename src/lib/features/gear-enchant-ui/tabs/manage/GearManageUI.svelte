<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Item from '#lib/components/ui/item/index.ts';
	import { Spinner } from '#lib/components/ui/spinner/index.ts';
	import { runTransmit, shouldTransmit } from '#lib/gear/index.ts';
	import { Gear, ReadonlyGear, type GearData } from '@malib/gear';
	import { isHTTPError } from 'ky';
	import { toast } from 'svelte-sonner';
	import FormControl from '../../form/FormControl.svelte';
	import FormItem from '../../form/FormItem.svelte';
	import FormLabel from '../../form/FormLabel.svelte';
	import FormSection from '../../form/FormSection.svelte';
	import ImageDialog from './components/ImageDialog.svelte';
	import { applyPatch, isPatchSatisfied } from './model/patch';
	import { getSpecialPatches } from './model/patches';

	let {
		gear,
		seq,
		onGearUpdated
	}: {
		gear: Gear;
		seq: number;
		onGearUpdated?: (newGear: GearData, newHash: string) => void | Promise<void>;
	} = $props();

	const descriptions = {
		checking: '아이템 버전을 확인하고 있어요.',
		current: '이미 최신 버전의 아이템이에요.',
		available: '아이템 버전을 업데이트할 수 있어요.',
		updating: '아이템 버전을 업데이트하고 있어요.',
		missing: '서버에 이 아이템의 정보가 없어요.',
		error: '아이템 버전을 확인하지 못했어요.'
	} as const;
	let updateState = $state<keyof typeof descriptions>('checking');
	const patches = $derived(getSpecialPatches(gear));
	let request: AbortController;

	$effect(() => {
		const controller = new AbortController();
		request = controller;
		void checkUpdate(seq, controller.signal);
		return () => controller.abort();
	});

	function isMissing(error: unknown) {
		return isHTTPError(error) && error.response.status === 404;
	}

	async function checkUpdate(id: number, signal: AbortSignal) {
		updateState = 'checking';
		try {
			const available = await shouldTransmit(id, signal);
			if (!signal.aborted) updateState = available ? 'available' : 'current';
		} catch (error) {
			if (!signal.aborted) updateState = isMissing(error) ? 'missing' : 'error';
		}
	}

	async function applyTransmit() {
		if (updateState !== 'available' || !onGearUpdated) return;
		const { signal } = request;
		updateState = 'updating';
		try {
			const result = await runTransmit(seq, signal);
			if (signal.aborted) return;
			if (result) {
				await onGearUpdated(result.gear, result.hash);
				if (signal.aborted) return;
				toast.success('아이템 버전을 업데이트했어요.', {
					description: result.gear.name,
					position: 'top-center'
				});
			}
			updateState = 'current';
		} catch (error) {
			if (signal.aborted) return;
			if (isMissing(error)) {
				updateState = 'missing';
				return;
			}
			updateState = 'available';
			toast.error('아이템 버전 업데이트에 실패했어요.', {
				description: error instanceof Error ? error.message : String(error),
				position: 'top-center'
			});
		}
	}
</script>

<FormSection>
	<FormItem>
		<FormLabel
			title="아이템 업데이트"
			description={descriptions[updateState]}
			disabled={updateState === 'current' || updateState === 'missing'}
		/>
		<FormControl>
			{#if updateState === 'error'}
				<Button size="sm" variant="outline" onclick={() => checkUpdate(seq, request.signal)}
					>다시 시도</Button
				>
			{:else}
				<Button
					size="sm"
					disabled={updateState !== 'available' || !onGearUpdated}
					onclick={applyTransmit}
				>
					{#if updateState === 'checking' || updateState === 'updating'}
						<Spinner aria-hidden="true" />
					{/if}
					업데이트
				</Button>
			{/if}
		</FormControl>
	</FormItem>
</FormSection>

<FormSection class="gap-5">
	<FormItem>
		<FormLabel
			title="아이템 프리셋"
			description={patches.length > 0
				? '아이템에 제공되는 프리셋이 있어요.'
				: '아이템에 제공되는 프리셋이 없어요.'}
			disabled={patches.length === 0}
		/>
	</FormItem>
	{#each patches as patch (patch.name)}
		{@const isSatisfied = isPatchSatisfied(new ReadonlyGear($state.snapshot(gear.data)), patch)}
		<Item.Root variant="muted" size="sm">
			<Item.Content>
				<Item.Title>{patch.name}</Item.Title>
				<Item.Description class="text-xs">{patch.desc}</Item.Description>
			</Item.Content>
			<Item.Actions>
				<Button
					variant="outline"
					size="sm"
					onclick={() => {
						applyPatch(gear, patch);
						toast.success(`선택한 프리셋을 적용했어요.`, {
							description: patch.name,
							position: 'top-center'
						});
					}}
					disabled={isSatisfied}
				>
					{#if isSatisfied}
						완료
					{:else}
						적용
					{/if}
				</Button>
			</Item.Actions>
		</Item.Root>
	{/each}
</FormSection>

<FormSection>
	<FormItem>
		<FormLabel title="이미지 다운로드" />
		<FormControl>
			<ImageDialog {gear} />
		</FormControl>
	</FormItem>
</FormSection>
