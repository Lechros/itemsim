import type {
	GearGrowthOption,
	ReadonlyGearGrowthData,
	ReadonlyGearGrowthLevelData
} from '@malib/gear';
import { gearOptionOrder } from '#lib/utils/option.ts';

type Key = keyof GearGrowthOption;
export type GrowthRanges = NonNullable<ReadonlyGearGrowthLevelData['option']>;

export function getGrowthStages(growth: ReadonlyGearGrowthData | undefined) {
	const stages: GrowthRanges[] = [];
	for (let i = 1; growth?.levels[i]; i++) stages.push(growth.levels[i].option ?? {});
	return stages;
}

export function rangeEntries(ranges: GrowthRanges) {
	return gearOptionOrder
		.filter((key): key is Key => Object.hasOwn(ranges, key))
		.map((key) => [key, ranges[key]!] as const);
}

export function cumulativeRanges(stages: GrowthRanges[], level: number): GrowthRanges {
	const totals: Partial<Record<Key, [number, number]>> = {};
	for (const [i, stage] of stages.entries()) {
		for (const [key, [min, max]] of rangeEntries(stage)) {
			const total = (totals[key] ??= [0, 0]);
			if (i < level - 1) {
				total[0] += min;
				total[1] += max;
			}
		}
	}
	return totals;
}

export function growthSteps(
	stages: GrowthRanges[],
	level: number,
	totals: Partial<GearGrowthOption>
) {
	if (!Number.isInteger(level) || level < 1 || level > stages.length + 1) return;
	const ranges = cumulativeRanges(stages, level);
	if (Object.entries(totals).some(([key, value]) => value !== 0 && !Object.hasOwn(ranges, key))) {
		return;
	}
	// Allocate every stage's minimum first, then distribute the remaining points within its range.
	const extra: Partial<GearGrowthOption> = {};
	for (const [key, [min, max]] of rangeEntries(ranges)) {
		const total = totals[key] ?? 0;
		if (!Number.isInteger(total) || total < min || total > max) return;
		extra[key] = total - min;
	}
	return stages.slice(0, level - 1).map((stage) => {
		const option: Partial<GearGrowthOption> = {};
		for (const [key, [min, max]] of rangeEntries(stage)) {
			const remaining = extra[key] ?? 0;
			const points = Math.min(remaining, max - min);
			option[key] = min + points;
			extra[key] = remaining - points;
		}
		return option;
	});
}
