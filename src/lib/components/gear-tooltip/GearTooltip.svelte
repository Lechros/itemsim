<script lang="ts">
	import {
		GearCapability,
		ReadonlyGear,
		type GearAddOption,
		type GearGrowthOption,
		type GearStarforceOption,
		type GearUpgradeOption
	} from '@malib/gear';
	import { josa } from 'es-hangul';
	import Attributes from './components/Attributes.svelte';
	import Description from './components/description/Description.svelte';
	import DescriptionsWrapper from './components/description/DescriptionsWrapper.svelte';
	import DetailCannotAdditionalPotential from './components/detail/DetailCannotAdditionalPotential.svelte';
	import DetailCannotPotential from './components/detail/DetailCannotPotential.svelte';
	import DetailCuttableCount from './components/detail/DetailCuttableCount.svelte';
	import DetailGearType from './components/detail/DetailGearType.svelte';
	import DetailOption from './components/detail/DetailOption.svelte';
	import DetailReqLevelDecrease from './components/detail/DetailReqLevelDecrease.svelte';
	import DetailSuperior from './components/detail/DetailSuperior.svelte';
	import DetailSuperiorDesc from './components/detail/DetailSuperiorDesc.svelte';
	import DetailUpgradeCount from './components/detail/DetailUpgradeCount.svelte';
	import DetailWrapper from './components/detail/DetailWrapper.svelte';
	import DotLine from './components/DotLine.svelte';
	import ExceptionalLabel from './components/exceptional/ExceptionalLabel.svelte';
	import ExceptionalOptions from './components/exceptional/ExceptionalOptions.svelte';
	import ExceptionalOptionsWrapper from './components/exceptional/ExceptionalOptionsWrapper.svelte';
	import ExceptionalUpgradeCount from './components/exceptional/ExceptionalUpgradeCount.svelte';
	import ExceptionalWrapper from './components/exceptional/ExceptionalWrapper.svelte';
	import Frame from './components/Frame.svelte';
	import Grade from './components/Grade.svelte';
	import JobReq from './components/JobReq.svelte';
	import PotentialLabel from './components/potential/PotentialLabel.svelte';
	import PotentialOption from './components/potential/PotentialOption.svelte';
	import PotentialOptionsWrapper from './components/potential/PotentialOptionsWrapper.svelte';
	import PotentialWrapper from './components/potential/PotentialWrapper.svelte';
	import ShapeRow from './components/shape/ShapeRow.svelte';
	import ShapeWrapper from './components/shape/ShapeWrapper.svelte';
	import SoulNameRow from './components/soul/SoulNameRow.svelte';
	import SoulOptionRow from './components/soul/SoulOptionRow.svelte';
	import SoulWrapper from './components/soul/SoulWrapper.svelte';
	import Spacer from './components/Spacer.svelte';
	import Stars from './components/Stars.svelte';
	import DiffExtra from './components/summary/diff/DiffExtra.svelte';
	import DiffExtraWrapper from './components/summary/diff/DiffExtraWrapper.svelte';
	import Icon from './components/summary/icon/Icon.svelte';
	import IconWrapper from './components/summary/icon/IconWrapper.svelte';
	import Incline from './components/summary/Incline.svelte';
	import ReqLevel from './components/summary/req/ReqLevel.svelte';
	import ReqRow from './components/summary/req/ReqRow.svelte';
	import ReqStat from './components/summary/req/ReqStat.svelte';
	import ReqWrapper from './components/summary/req/ReqWrapper.svelte';
	import SummaryDetailWrapper from './components/summary/SummaryDetailWrapper.svelte';
	import SummaryWrapper from './components/summary/SummaryWrapper.svelte';
	import NameTitle from './components/title/NameTitle.svelte';
	import SoulTitle from './components/title/SoulTitle.svelte';
	import TitleWrapper from './components/title/TitleWrapper.svelte';
	import { getSpecJobNames } from './model/job';
	import { getDescriptions, getTags } from './model/strings';
	import './tooltip.css';

	let {
		gear,
		cannot = {},
		incline,
		loadExclusiveEquips
	}: {
		gear: ReadonlyGear;
		cannot?: {
			level?: boolean;
			job?: boolean;
			gender?: boolean;
		};
		incline: { combat: number } | { attack: number } | { attack: number; combat: number };
		loadExclusiveEquips: (gearId: number) => string[];
	} = $props();

	const tags = $derived(
		getTags({
			only: gear.attributes.only,
			trade: gear.attributes.trade,
			onlyEquip: gear.attributes.onlyEquip,
			share: gear.attributes.share,
			canPotential: gear.attributes.canPotential
		})
	);

	const detailOptions = [
		['str'],
		['dex'],
		['int'],
		['luk'],
		['maxHp'],
		['maxMp'],
		['maxHpRate', true],
		['maxMpRate', true],
		['maxDemonForce'],
		['attackPower'],
		['magicPower'],
		['armor'],
		['speed'],
		['jump'],
		['bossDamage', true],
		['ignoreMonsterArmor', true],
		['damage', true],
		['allStat', true]
	] as const;

	const descriptions = $derived(
		getDescriptions({
			desc: gear.desc,
			trade: gear.attributes.trade,
			cuttable: gear.attributes.cuttable,
			accountShareTag: gear.attributes.accountShareTag,
			lucky: gear.attributes.lucky,
			yggdrasilScroll: gear.growth?.scroll,
			incline: gear.attributes.incline,
			starScroll: gear.starScroll
		})
	);

	const exclusiveEquips = $derived(loadExclusiveEquips(gear.id));
</script>

<Frame>
	{#if gear.itemTag}
		<div class="-mt-[2px] mb-[11px] flex">
			<div class="gt--tag gt--orange">{gear.itemTag}</div>
			<!-- eslint-disable-next-line svelte/no-useless-mustaches -->
			<div class="gt--tag gt--white">{' '}의</div>
		</div>
	{/if}
	<Stars star={gear.star} maxStar={gear.maxStar} color={gear.starScroll ? 'blue' : 'yellow'} />
	<TitleWrapper>
		<SoulTitle soulName={gear.soul?.name} />
		<NameTitle
			name={gear.name}
			gender={gear.req.gender}
			scrollUpgradeCount={gear.scrollUpgradeCount}
			color={gear.scrollUpgradeCount > 0 ? 'red' : 'white'}
		/>
	</TitleWrapper>
	<Spacer height={4} />
	<Grade grade={gear.potentialGrade} specialGrade={gear.attributes.specialGrade} />
	<Attributes {tags} />
	<Spacer height={10} />
	<DotLine />
	<SummaryWrapper>
		<IconWrapper>
			<Icon icon={gear.shapeIcon} grade={gear.potentialGrade} />
		</IconWrapper>
		<SummaryDetailWrapper>
			{#if 'attack' in incline && 'combat' in incline}
				<Incline label="공격력 증가량" diff={incline.attack} small />
				<Incline label="전투력 증가량" diff={incline.combat} small />
			{:else if 'attack' in incline}
				<Incline label="공격력 증가량" diff={incline.attack} />
			{:else if 'combat' in incline}
				<Incline label="전투력 증가량" diff={incline.combat} />
			{/if}
			<Spacer height={1} />
			<ReqWrapper>
				<ReqRow>
					<ReqLevel
						value={gear.req.level}
						vary={-gear.addOption.reqLevelDecrease}
						can={!cannot.level}
					/>
				</ReqRow>
				<Spacer height={9} />
				<ReqRow>
					<ReqStat type="str" value={0} can={true} />
					<ReqStat type="luk" value={0} can={true} />
				</ReqRow>
				<Spacer height={3} />
				<ReqRow>
					<ReqStat type="dex" value={0} can={true} />
					<ReqStat type="int" value={0} can={true} />
				</ReqRow>
			</ReqWrapper>
		</SummaryDetailWrapper>
	</SummaryWrapper>
	<Spacer height={5} />
	<DiffExtraWrapper>
		<DiffExtra type="pdd" value={0} />
		<DiffExtra type="bdr" value={0} percent />
		<DiffExtra type="igpddr" value={0} percent />
	</DiffExtraWrapper>
	<Spacer height={3} />
	<JobReq
		reqJob={gear.req.job.class}
		jobNames={getSpecJobNames(gear.type, gear.req.job)}
		can={!cannot.job}
	/>
	<Spacer height={9} />
	<DotLine />
	<Spacer height={4} />
	<DetailWrapper>
		<DetailSuperior superior={gear.attributes.superior} />
		<DetailGearType gearType={gear.type} attackSpeed={gear.attributes.attackSpeed} />
		{#if gear.maxGrowthLevel !== undefined && gear.attributes.growthLevel !== undefined}
			{@const max = gear.growthMax}
			<div class="gt--detail gt--orange2">
				성장 레벨 : {max ? 'MAX' : gear.attributes.growthLevel + ' / ' + gear.maxGrowthLevel}
			</div>
			<div class="gt--detail gt--orange2">
				성장 경험치 : {max ? 'MAX' : (gear.attributes.growthExp ?? 0) + '%'}
			</div>
		{/if}
		{#each detailOptions as [type, isPercent], index (index)}
			<DetailOption
				{type}
				base={gear.baseOption[type]}
				add={gear.addOption[type as keyof GearAddOption]}
				upgrade={gear.upgradeOption[type as keyof GearUpgradeOption] +
					gear.growthOption[type as keyof GearGrowthOption]}
				starforce={gear.starforceOption[type as keyof GearStarforceOption]}
				{isPercent}
			/>
		{/each}
		<DetailReqLevelDecrease reqLevelDecrease={gear.addOption.reqLevelDecrease} />
		<DetailUpgradeCount
			scrollTotalUpgradeableCount={gear.scrollTotalUpgradeableCount}
			scrollUpgradeableCount={gear.scrollUpgradeableCount}
			scrollResilienceCount={gear.scrollResilienceCount}
			cannotUpgrade={gear.attributes.canScroll !== GearCapability.Can}
		/>
		<DetailCuttableCount cuttableCount={gear.attributes.cuttableCount} />
		<DetailCannotPotential
			cannotPotential={gear.attributes.canPotential === GearCapability.Cannot}
		/>
		<DetailCannotAdditionalPotential
			cannotAdditionalPotential={gear.attributes.canAdditionalPotential === GearCapability.Cannot}
		/>
		<DetailSuperiorDesc superior={gear.attributes.superior} />
	</DetailWrapper>
	<Spacer height={8} />
	<PotentialWrapper grade={gear.potentialGrade}>
		{#snippet before()}
			<Spacer height={2} />
			<DotLine />
			<Spacer height={4} />
		{/snippet}
		<PotentialLabel grade={gear.potentialGrade} label="잠재옵션" />
		<PotentialOptionsWrapper>
			{#each gear.potentials as potential, index (index)}
				<PotentialOption summary={potential.summary} />
			{/each}
		</PotentialOptionsWrapper>
	</PotentialWrapper>
	<PotentialWrapper grade={gear.additionalPotentialGrade}>
		{#snippet before()}
			<Spacer height={2} />
			<DotLine />
			<Spacer height={4} />
		{/snippet}
		<PotentialLabel grade={gear.additionalPotentialGrade} label="에디셔널 잠재옵션" />
		<PotentialOptionsWrapper>
			{#each gear.additionalPotentials as potential, index (index)}
				<PotentialOption summary="+ {potential.summary}" />
			{/each}
		</PotentialOptionsWrapper>
	</PotentialWrapper>
	<ExceptionalWrapper exceptionalTotalUpgradeCount={gear.exceptionalTotalUpgradeableCount}>
		{#snippet before()}
			<Spacer height={12} />
			<DotLine />
			<Spacer height={4} />
		{/snippet}
		{#if gear.exceptionalUpgradeCount > 0}
			<ExceptionalLabel label="익셉셔널" />
			<Spacer height={4} />
			<ExceptionalOptionsWrapper>
				<ExceptionalOptions exceptionalOption={gear.exceptionalOption} />
			</ExceptionalOptionsWrapper>
		{/if}
		<ExceptionalUpgradeCount
			exceptionalUpgradeCount={gear.exceptionalUpgradeCount}
			exceptionalTotalUpgradeCount={gear.exceptionalTotalUpgradeableCount}
		/>
	</ExceptionalWrapper>
	<SoulWrapper soulEnchanted={gear.soulEnchanted}>
		{#snippet before()}
			<Spacer height={2} />
			<DotLine />
			<Spacer height={4} />
		{/snippet}
		<SoulNameRow name={gear.soul?.name} />
		<SoulOptionRow soulOption={gear.soul?.option} baseOption={gear.soulBaseOption} />
	</SoulWrapper>
	{#if descriptions.length > 0}
		<Spacer height={2} />
		<DotLine />
		<Spacer height={4} />
		<DescriptionsWrapper>
			{#each descriptions as description, index (index)}
				<Description {description} />
			{/each}
		</DescriptionsWrapper>
	{/if}
	{#if exclusiveEquips.length > 0}
		<Spacer height={descriptions.length > 0 ? 10 : 2} />
		<DotLine />
		<Spacer height={4} />
		<DescriptionsWrapper>
			<div class="gt--detail gt--orange">
				{josa(exclusiveEquips.join(', '), '은/는')} 중복 착용이 불가능합니다.
			</div>
		</DescriptionsWrapper>
	{/if}
	<ShapeWrapper shape={gear.shape}>
		{#snippet before()}
			<Spacer height={15} />
		{/snippet}
		<ShapeRow name={gear.shape!.name} />
	</ShapeWrapper>
</Frame>
