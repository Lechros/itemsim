<script lang="ts">
	import Chip from '#lib/components/gear-tooltip2/parts/Chip.svelte';
	import EnhanceAdd from '#lib/components/gear-tooltip2/parts/enhance/EnhanceAdd.svelte';
	import EnhanceCannot from '#lib/components/gear-tooltip2/parts/enhance/EnhanceCannot.svelte';
	import EnhanceScroll from '#lib/components/gear-tooltip2/parts/enhance/EnhanceScroll.svelte';
	import EnhanceScrollSummary from '#lib/components/gear-tooltip2/parts/enhance/EnhanceScrollSummary.svelte';
	import EnhanceStarforce from '#lib/components/gear-tooltip2/parts/enhance/EnhanceStarforce.svelte';
	import Exceptional from '#lib/components/gear-tooltip2/parts/exceptional/Exceptional.svelte';
	import FrameBottom from '#lib/components/gear-tooltip2/parts/frame/FrameBottom.svelte';
	import FrameLine from '#lib/components/gear-tooltip2/parts/frame/FrameLine.svelte';
	import FrameMiddle from '#lib/components/gear-tooltip2/parts/frame/FrameMiddle.svelte';
	import FrameTop from '#lib/components/gear-tooltip2/parts/frame/FrameTop.svelte';
	import Icon from '#lib/components/gear-tooltip2/parts/icon/Icon.svelte';
	import InclineCannot from '#lib/components/gear-tooltip2/parts/incline/InclineCannot.svelte';
	import InclineEquipped from '#lib/components/gear-tooltip2/parts/incline/InclineEquipped.svelte';
	import InclineMinus from '#lib/components/gear-tooltip2/parts/incline/InclineMinus.svelte';
	import InclinePlus from '#lib/components/gear-tooltip2/parts/incline/InclinePlus.svelte';
	import InclineZero from '#lib/components/gear-tooltip2/parts/incline/InclineZero.svelte';
	import PotentialDetail from '#lib/components/gear-tooltip2/parts/potential/PotentialDetail.svelte';
	import PotentialTitle from '#lib/components/gear-tooltip2/parts/potential/PotentialTitle.svelte';
	import ReqLevel from '#lib/components/gear-tooltip2/parts/ReqLevel.svelte';
	import SoulWeapon from '#lib/components/gear-tooltip2/parts/soul/SoulWeapon.svelte';
	import Spacer from '#lib/components/gear-tooltip2/parts/Spacer.svelte';
	import Stars from '#lib/components/gear-tooltip2/parts/star/Stars.svelte';
	import StatLine from '#lib/components/gear-tooltip2/parts/stat/StatLine.svelte';
	import DetailText from '#lib/components/gear-tooltip2/parts/text/DetailText.svelte';
	import FormattedDetailText from '#lib/components/gear-tooltip2/parts/text/FormattedDetailText.svelte';
	import ItemNameText from '#lib/components/gear-tooltip2/parts/text/ItemNameText.svelte';
	import { UIImage2 } from '#lib/components/ui-image/index.ts';
	import { GearCapability, GearGender, GearType, isWeapon, ReadonlyGear } from '@malib/gear';
	import { getAttributeHtmlStrings, getTopAttributeHtmlStrings } from './model/attribute';
	import { getCategories, isEnhanceable } from './model/category';
	import { getReqJobNames } from './model/job';

	let {
		gear,
		cannot = {},
		incline,
		loadSetItemName,
		loadExclusiveEquips,
		onDetailClick,
		expand = false
	}: {
		gear: ReadonlyGear;
		cannot?: {
			level?: boolean;
			job?: boolean;
			gender?: boolean;
		};
		incline: { equipped: true } | { combat: number };
		expand?: boolean;
		onDetailClick?: (event: MouseEvent) => void;
		loadSetItemName: (setItemId: number) => string;
		loadExclusiveEquips: (gearId: number) => string[];
	} = $props();

	const topAttributeStrings = $derived(getTopAttributeHtmlStrings(gear.attributes));
	const attributeStrings = $derived(
		getAttributeHtmlStrings(gear.attributes, loadExclusiveEquips(gear.id))
	);
	const reqJobNames = $derived(getReqJobNames(gear.type, gear.req.job));
	const gender = $derived(
		gear.req.gender === GearGender.Male
			? '남'
			: gear.req.gender === GearGender.Female
				? '여'
				: undefined
	);

	function getSetItemLine(gear: ReadonlyGear) {
		const words: string[] = [];
		if (gear.attributes.setItemId) {
			words.push(loadSetItemName(gear.attributes.setItemId));
		}
		if (gear.attributes.lucky) {
			words.push('럭키 아이템');
		}
		return words.join(', ');
	}

	const stats = [
		'str',
		'dex',
		'int',
		'luk',
		'allStat',
		'maxHp',
		'maxMp',
		'maxHpRate',
		'maxMpRate',
		'maxDemonForce',
		'attackPower',
		'magicPower',
		'armor',
		'speed',
		'jump',
		'damage',
		'bossDamage',
		'ignoreMonsterArmor'
	] as const;
</script>

<div class="relative" class:w-fit={!!onDetailClick}>
	<FrameTop>
		<Stars
			star={gear.star}
			maxStar={gear.attributes.canStarforce === GearCapability.Fixed ? gear.star : gear.maxStar}
			color={gear.starScroll ? 'blue' : 'yellow'}
			class="mx-auto mt-[10px] pr-px"
		/>
		{#if gear.star >= 23}
			<UIImage2 image="particleStar" class="absolute top-px left-0" />
		{/if}
		<Spacer height={8} />
		{#if gear.itemTag}
			<DetailText color="gray" class="mt-px self-center" value="{gear.itemTag}의" />
		{/if}
		<ItemNameText
			class="self-center pl-[3px]"
			value={gear.name + (gender ? ` (${gender})` : ' ')}
		/>
		{#if gear.attributes.specialGrade}
			<DetailText value="스페셜 아이템" class="self-center pr-[2px]" />
		{/if}
		{#if topAttributeStrings.length > 0}
			{#each topAttributeStrings as html (html)}
				<FormattedDetailText value={html} class="self-center pr-[2px]" />
			{/each}
		{/if}
		<Spacer height={2} />
	</FrameTop>
	<FrameLine />
	<FrameMiddle class="px-[15px]">
		<div class="flex w-full justify-between">
			<div>
				<Spacer height={2} />
				<Icon icon={gear.shapeIcon} />
			</div>
			<div class="flex flex-col items-end">
				<Spacer height={1} />
				<DetailText color="darkGray" value="전투력 증가량" />
				<Spacer height={13} />
				{#if 'equipped' in incline}
					<InclineEquipped />
				{:else if cannot.job || cannot.level}
					<InclineCannot />
				{:else}
					<div class="pr-[2px]">
						{#if incline.combat > 0}
							<InclinePlus incline={incline.combat} />
						{:else if incline.combat < 0}
							<InclineMinus incline={incline.combat} />
						{:else}
							<InclineZero />
						{/if}
					</div>
				{/if}
				<Spacer height={19} />
				<div class="flex gap-[3px]">
					{#each getCategories(gear.type) as category (category)}
						<Chip value={category} />
					{/each}
				</div>
			</div>
		</div>
		<Spacer height={1} />
		<div class="flex flex-col items-start">
			{#if gear.shape}
				<div class="flex">
					<DetailText color="gray" class="w-[85px]" value="현재 외형" />
					<DetailText value={gear.shape.name} maxWidth={208} />
				</div>
			{/if}
			<div class="flex">
				<DetailText color="gray" class="w-[85px]" value="착용 직업" />
				<div class="flex max-w-[200px] flex-wrap gap-x-1">
					{#each reqJobNames as jobName, i (jobName)}
						<DetailText value={i === reqJobNames.length - 1 ? jobName : jobName + ','} />
					{/each}
				</div>
			</div>
			{#if gear.req.level > 0 || gear.req.levelIncrease > 0 || gear.req.gender !== undefined}
				<div class="grid grid-cols-[217px_1fr]">
					{#if gear.req.level > 0 || gear.req.levelIncrease > 0}
						<div class="flex">
							<DetailText color="gray" class="w-[84px]" value="요구 레벨" />
							<ReqLevel
								level={gear.req.level}
								increase={gear.req.levelIncrease}
								decrease={gear.baseOption.reqLevelDecrease + gear.addOption.reqLevelDecrease}
							/>
						</div>
					{/if}
					{#if gender}
						<div class="flex">
							<DetailText color="gray" class="w-[66px]" value="착용 성별" />
							<DetailText value={gender} />
						</div>
					{/if}
				</div>
			{/if}
		</div>
		<Spacer height={2} />
	</FrameMiddle>
	<FrameLine />
	<FrameMiddle class="px-[15px]">
		<Spacer height={1} />
		{#if gear.attributes.setItemId || gear.attributes.lucky}
			<div class="flex">
				<UIImage2 image="setGuide" class="mt-px ml-px w-[84px]!" />
				<DetailText color="gray" value={getSetItemLine(gear)} />
			</div>
		{/if}
		{#if gear.attributes.skills.length > 0}
			<div class="flex">
				<DetailText color="gray" class="w-[85px]" value="사용 가능 스킬" />
				<DetailText color="gray" value={gear.attributes.skills.join(', ')} maxWidth={209} />
			</div>
		{/if}
		{#if gear.maxGrowthLevel !== undefined && gear.attributes.growthLevel !== undefined}
			{@const max = gear.growthMax}
			<div class="flex">
				<DetailText color="gray" class="w-[84px]" value="성장 레벨" />
				<DetailText
					color="gray"
					value="Lv : {max ? 'MAX' : gear.attributes.growthLevel}   EXP : {max
						? 'MAX'
						: (gear.attributes.growthExp ?? 0) + '%'}"
				/>
			</div>
			{#if gear.growth?.scroll}
				<DetailText color="gray" class="ml-[85px]" value={gear.growth.scroll} />
			{/if}
		{/if}
		{#if gear.attributes.attackSpeed || isWeapon(gear.type) || gear.type === GearType.katara}
			<div class="flex">
				<DetailText color="gray" class="w-[85px]" value="공격 속도" />
				<DetailText color="gray" value="{10 - (gear.attributes.attackSpeed ?? 6)}단계" />
			</div>
		{/if}
		<div class="flex flex-col">
			{#each stats as stat (stat)}
				<StatLine {gear} key={stat} />
			{/each}
		</div>
		{#if gear.desc}
			<Spacer height={4} />
			<FormattedDetailText value={gear.desc} maxWidth={294} />
		{/if}
		{#if gear.attributes.superior}
			<Spacer height={4} />
			<DetailText value="아이템 강화 성공시 더욱 높은 효과를 받을 수 있습니다." />
		{/if}
	</FrameMiddle>
	{#if isEnhanceable(gear)}
		<FrameMiddle class="px-[15px]">
			<Spacer height={4} />
			{#if expand}
				<EnhanceStarforce
					can={gear.attributes.canStarforce}
					superior={gear.attributes.superior}
					star={gear.star}
					maxStar={Math.max(gear.star, gear.maxStar)}
				/>
				<EnhanceScroll
					can={gear.attributes.canScroll}
					upgrade={gear.scrollUpgradeCount}
					upgradeable={gear.scrollUpgradeableCount}
					resile={gear.scrollResilienceCount}
				/>
				<EnhanceAdd can={gear.attributes.canAddOption} addOptions={gear.addOptions} />
			{:else}
				<EnhanceCannot
					canStarforce={gear.attributes.canStarforce}
					canScroll={gear.attributes.canScroll}
					canAddOption={gear.attributes.canAddOption}
				/>
				{#if gear.attributes.canScroll !== GearCapability.Cannot}
					<EnhanceScrollSummary
						can={gear.attributes.canScroll}
						upgrade={gear.scrollUpgradeCount}
						upgradeable={gear.scrollUpgradeableCount}
						resile={gear.scrollResilienceCount}
					/>
				{/if}
				<DetailText color="darkGray" value="NPC/채집키를 통해 강화 정보 상세 확인 가능" />
			{/if}
			<Spacer height={2} />
		</FrameMiddle>
		<FrameLine />
		<FrameMiddle class="px-[15px]">
			{#if isEnhanceable(gear)}
				<Spacer height={1} />
				<PotentialTitle
					can={gear.attributes.canPotential}
					grade={gear.potentialGrade}
					label="잠재능력"
				/>
				{#if gear.potentials.length > 0}
					{#each gear.potentials as potential, index (index)}
						<PotentialDetail {potential} />
					{/each}
					<Spacer height={4} />
				{/if}
				<PotentialTitle
					can={gear.attributes.canAdditionalPotential}
					grade={gear.additionalPotentialGrade}
					label="에디셔널 잠재능력"
				/>
				{#if gear.additionalPotentials.length > 0}
					{#each gear.additionalPotentials as additionalPotential, index (index)}
						<PotentialDetail potential={additionalPotential} />
					{/each}
				{/if}
				{#if gear.exceptionalTotalUpgradeableCount > 0}
					<Spacer height={4} />
					<Exceptional
						upgrade={gear.exceptionalUpgradeCount}
						total={gear.exceptionalTotalUpgradeableCount}
						option={gear.exceptionalOption}
					/>
				{/if}
				{#if isWeapon(gear.type)}
					<Spacer height={3} />
					<SoulWeapon {gear} />
				{/if}
			{/if}
		</FrameMiddle>
	{/if}
	{#if attributeStrings.length > 0}
		<FrameMiddle class="px-[15px]">
			<Spacer height={4} />
			{#each attributeStrings as html (html)}
				<FormattedDetailText value={html} maxWidth={294} />
			{/each}
		</FrameMiddle>
	{/if}
	<FrameBottom />
	{#if onDetailClick && isEnhanceable(gear)}
		<button
			type="button"
			class="absolute inset-0 touch-manipulation"
			aria-label="강화 정보 상세 표시"
			aria-expanded={expand}
			onclick={onDetailClick}
		></button>
	{/if}
</div>
