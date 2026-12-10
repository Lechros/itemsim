<script lang="ts">
	import { Button, buttonVariants } from '#lib/components/ui/button/index.ts';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import * as Select from '#lib/components/ui/select/index.ts';
	import SegmentedRadioGroup from '#lib/features/gear-enchant-ui/form/SegmentedRadioGroup.svelte';
	import { Gear } from '@malib/gear';
	import NumberStepper from '#lib/features/gear-enchant-ui/form/NumberStepper.svelte';
	import { toast } from 'svelte-sonner';
	import FormControl from '../../form/FormControl.svelte';
	import FormItem from '../../form/FormItem.svelte';
	import FormLabel from '../../form/FormLabel.svelte';
	import FormSection from '../../form/FormSection.svelte';
	import ShapeDialogContent from './components/ShapeDialogContent.svelte';
	import { isShapeChangeableGear } from './model/anvil';
	import {
		cuttableTypes,
		setTotalCuttableCount,
		totalCuttableCounts,
		validateCuttableCount
	} from './model/cuttable';
	import { validateItemTag } from './model/itemtag';
	import { reqLevelIncreases } from './model/req';
	import { tradeTypes } from './model/trade';

	let { gear }: { gear: Gear } = $props();

	const savedCuts = $derived(gear.attributes.cuttableCount ?? 0);
	let cuttableCount: number | undefined = $derived(savedCuts);
	const maxCuts = $derived(gear.attributes.totalCuttableCount);
	const cuttableCountError = $derived(
		maxCuts === undefined ? undefined : validateCuttableCount(maxCuts, cuttableCount)
	);

	function editCuttableCount(value: number | undefined) {
		cuttableCount = value;
		if (maxCuts !== undefined && value !== undefined && !validateCuttableCount(maxCuts, value)) {
			gear.data.attributes.cuttableCount = value;
		}
	}

	let itemTag = $state(gear.itemTag);
	let itemTagError = $state<string | undefined>(undefined);

	const canIncreaseLevelIncrease = $derived(80 <= gear.req.level && gear.req.level <= 110);
	const canShapeChange = $derived(isShapeChangeableGear(gear));

	const selectedTradeLabel = $derived(
		tradeTypes.find((t) => t.value === gear.attributes.trade)?.label ?? ''
	);
	const selectedCuttableLabel = $derived(
		cuttableTypes.find((c) => c.value === gear.attributes.cuttable)?.label ?? ''
	);

	let inputRef = $state<HTMLInputElement | null>(null);
</script>

<div class="flex flex-col">
	<!-- 교환 가능 여부 -->
	<FormSection>
		<FormItem>
			<FormLabel title="교환 가능 여부" for="tradeType" />
			<FormControl>
				<Select.Root
					type="single"
					bind:value={
						() => String(gear.attributes.trade),
						(v) => {
							gear.data.attributes.trade = Number(v);
						}
					}
				>
					<Select.Trigger id="tradeType" class="w-full">
						{selectedTradeLabel}
					</Select.Trigger>
					<Select.Content>
						{#each tradeTypes as tradeType (tradeType.value)}
							<Select.Item value={String(tradeType.value)} label={tradeType.label}>
								{tradeType.label}
							</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
			</FormControl>
		</FormItem>
	</FormSection>

	<!-- 카르마의 가위 -->
	<FormSection>
		<FormItem>
			<FormLabel title="카르마의 가위" for="cuttableType" />
			<FormControl>
				<Select.Root
					type="single"
					bind:value={
						() => String(gear.attributes.cuttable),
						(v) => {
							gear.data.attributes.cuttable = Number(v);
						}
					}
				>
					<Select.Trigger id="cuttableType" class="w-full">
						{selectedCuttableLabel}
					</Select.Trigger>
					<Select.Content>
						{#each cuttableTypes as cuttableType (cuttableType.value)}
							<Select.Item value={String(cuttableType.value)} label={cuttableType.label}>
								{cuttableType.label}
							</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
			</FormControl>
		</FormItem>
		{#if gear.attributes.cuttable}
			<FormItem wrap>
				<FormLabel title="최대 가위 사용 횟수" variant="nested" />
				<SegmentedRadioGroup
					label="최대 가위 사용 횟수"
					options={totalCuttableCounts}
					value={maxCuts}
					onchange={(count: number | undefined) => {
						setTotalCuttableCount(gear, count);
						cuttableCount = count;
					}}
				/>
			</FormItem>
			{#if maxCuts}
				<div class="grid gap-1">
					<FormItem>
						<FormLabel title="가위 사용 잔여 횟수" variant="nested" for="cuttableCount" />
						<FormControl>
							<NumberStepper
								label="가위 사용 잔여 횟수"
								class="@form-wide/enchant:w-28"
								decrease={savedCuts > 0 ? () => editCuttableCount(savedCuts - 1) : undefined}
								increase={savedCuts < maxCuts ? () => editCuttableCount(savedCuts + 1) : undefined}
							>
								<InputGroup.Input
									id="cuttableCount"
									type="number"
									min={0}
									max={maxCuts}
									step={1}
									bind:value={() => cuttableCount, editCuttableCount}
									aria-invalid={!!cuttableCountError}
									aria-describedby={cuttableCountError ? 'cuttableCountError' : undefined}
									class="text-center [&::-webkit-inner-spin-button]:appearance-none"
								/>
							</NumberStepper>
						</FormControl>
					</FormItem>
					{#if cuttableCountError}
						<p
							id="cuttableCountError"
							class="text-destructive @form-wide/enchant:text-right text-sm"
						>
							{cuttableCountError}
						</p>
					{/if}
				</div>
			{/if}
		{/if}
	</FormSection>

	<FormSection>
		<FormItem wrap>
			<FormLabel
				title="착용 레벨 증가"
				description={canIncreaseLevelIncrease
					? '잠재능력 수치는 변경되지 않아요.'
					: '이 아이템에는 적용할 수 없어요.'}
				disabled={!canIncreaseLevelIncrease}
			/>
			<SegmentedRadioGroup
				label="착용 레벨 증가"
				options={reqLevelIncreases}
				value={gear.req.levelIncrease}
				onchange={(value: number) => (gear.data.req.levelIncrease = value)}
				disabled={!canIncreaseLevelIncrease}
			/>
		</FormItem>
	</FormSection>

	<FormSection>
		<FormItem>
			<FormLabel title="이름 새기기" for="itemTag" />
			<FormControl>
				<div class="flex flex-col gap-2">
					<div class="@form-wide/enchant:items-end flex flex-col gap-1">
						<Input
							type="text"
							id="itemTag"
							bind:ref={inputRef}
							bind:value={itemTag}
							aria-invalid={itemTagError !== undefined}
							aria-describedby={itemTagError ? 'itemTagError' : undefined}
							oninput={() => (itemTagError = undefined)}
							placeholder="캐릭터 이름"
							class="@form-wide/enchant:w-48"
						/>
						{#if itemTagError}
							<p id="itemTagError" class="text-destructive text-sm">{itemTagError}</p>
						{/if}
					</div>
					<FormControl buttons>
						<Button
							variant="outline"
							size="sm"
							disabled={!itemTag}
							onclick={() => {
								if (!itemTag) return;
								itemTagError = validateItemTag(itemTag);
								if (itemTagError === undefined) {
									gear.itemTag = itemTag;
									toast.success('이름 새기기를 적용했어요.', {
										description: itemTag,
										position: 'top-center',
										duration: 2000
									});
								} else {
									inputRef?.focus();
								}
							}}
						>
							적용
						</Button>
						<Button
							variant="danger"
							size="sm"
							disabled={!gear.itemTag}
							onclick={() => {
								itemTagError = undefined;
								if (gear.itemTag !== undefined) {
									gear.itemTag = undefined;
									itemTag = undefined;
									toast.success('이름 새기기를 제거했어요.', {
										position: 'top-center',
										duration: 2000
									});
								}
							}}
						>
							지우기
						</Button>
					</FormControl>
				</div>
			</FormControl>
		</FormItem>
	</FormSection>

	<FormSection>
		<FormItem wrap>
			<FormLabel
				title="신비의 모루"
				description={canShapeChange
					? '아이템의 외형을 설정하거나 되돌릴 수 있어요.'
					: '이 아이템의 외형은 변경할 수 없어요.'}
			/>
			<FormControl buttons>
				<Dialog.Root>
					<Dialog.Trigger
						class={buttonVariants({ variant: 'outline', size: 'sm' })}
						disabled={!canShapeChange}
					>
						외형 설정하기
					</Dialog.Trigger>
					<ShapeDialogContent {gear} />
				</Dialog.Root>
				<Button
					variant="danger"
					size="sm"
					disabled={!canShapeChange || gear.shape === undefined}
					onclick={() => {
						gear.shape = undefined;
						toast.success('외형을 초기화했어요.', {
							position: 'top-center',
							duration: 2000
						});
					}}
				>
					되돌리기
				</Button>
			</FormControl>
		</FormItem>
	</FormSection>
</div>
