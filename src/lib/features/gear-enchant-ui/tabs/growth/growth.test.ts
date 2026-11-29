import { describe, expect, it } from 'vitest';
import { cumulativeRanges, growthSteps, type GrowthRanges } from './growth.ts';

describe('growth settings', () => {
	const stages: GrowthRanges[] = [
		{ str: [1, 2], dex: [0, 2] },
		{},
		{ str: [3, 5], attackPower: [2, 2] }
	];

	it('sums only stages completed at the selected level', () => {
		expect(cumulativeRanges(stages, 1)).toEqual({ str: [0, 0], dex: [0, 0], attackPower: [0, 0] });
		expect(cumulativeRanges(stages, 3)).toEqual({ str: [1, 2], dex: [0, 2], attackPower: [0, 0] });
		expect(cumulativeRanges(stages, 4)).toEqual({ str: [4, 7], dex: [0, 2], attackPower: [2, 2] });
	});

	it('allocates valid increments even when a later stage requires a minimum', () => {
		expect(growthSteps(stages, 4, { str: 6, dex: 1, attackPower: 2 })).toEqual([
			{ str: 2, dex: 1 },
			{},
			{ str: 4, attackPower: 2 }
		]);
		expect(growthSteps(stages, 4, { str: 3, dex: 1, attackPower: 2 })).toBeUndefined();
		expect(growthSteps(stages, 5, { str: 6, dex: 1, attackPower: 2 })).toBeUndefined();
		expect(growthSteps(stages, 2, { str: 1, magicPower: 1 })).toBeUndefined();
	});
});
