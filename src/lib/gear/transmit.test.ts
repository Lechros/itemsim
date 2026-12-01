import {
	Gear,
	GearCapability,
	GearType,
	getYggdrasilScroll,
	PotentialGrade,
	YggdrasilType,
	type GearData
} from '@malib/gear';
import { describe, expect, test } from 'vitest';
import { transmit } from './transmit';

describe('장비 강화 정보 복사', () => {
	test('기본 공격력이 변경되어도 놀장 보너스를 포함한 기존 강화 수치를 보존한다', () => {
		const dst: GearData = {
			version: 5,
			id: 1452000,
			name: '활',
			icon: '1452000',
			type: GearType.bow,
			req: { level: 120, job: { class: 4 } },
			attributes: { canStarforce: GearCapability.Can },
			baseOption: { attackPower: 49 }
		};
		const src = new Gear(structuredClone(dst));
		src.applyStarScroll(true);
		const earned = structuredClone(src.data.starforceOption);
		dst.baseOption = { attackPower: 149 };

		expect(transmit(src.data, dst)).toBe(true);
		const updated = new Gear(dst);
		expect(updated.star).toBe(1);
		expect(updated.starScroll).toBe(true);
		expect(dst.starforceOption).toEqual(earned);
		expect(updated.totalOption.attackPower).toBe(149 + src.starforceOption.attackPower);
	});

	test.each(['growth', 'scroll'] as const)(
		'%s 성장 스탯을 보존한 뒤 스타포스를 계산한다',
		(source) => {
			const dst: GearData = {
				version: 5,
				id: 1452000,
				name: '활',
				icon: '1452000',
				type: GearType.bow,
				req: { level: 120, job: { class: 4 } },
				attributes: { canScroll: GearCapability.Can, canStarforce: GearCapability.Can },
				baseOption: { attackPower: 49 },
				scrollUpgradeableCount: 7
			};
			if (source === 'growth') {
				dst.growth = { levels: { 1: { option: { str: [1, 3], attackPower: [1, 1] } } } };
				dst.attributes.growthLevel = 1;
			}
			const src = new Gear(structuredClone(dst));
			src.applyScroll({ name: '', option: { str: 3 } });
			if (source === 'scroll') src.applyScroll(getYggdrasilScroll(src, YggdrasilType.str));
			src.applyGrowth(source === 'growth' ? { str: 2, attackPower: 1 } : { str: 2 });
			src.attributes.growthExp = 31;
			src.applyStarforce();

			if (dst.growth) dst.growth.levels[1] = { option: { str: [0, 1] } };
			const { growth, growthOption, scrollUpgradeCount, starforceOption } = src.data;
			const totalStr = src.totalOption.str;
			expect(transmit(src.data, dst)).toBe(true);
			const updated = new Gear(dst);
			if (source === 'scroll') {
				expect(dst.growth).toBe(growth);
			} else {
				expect(updated.growth?.levels[1].option).toEqual({ str: [0, 1] });
			}
			expect(updated.attributes.growthLevel).toBe(2);
			expect(updated.attributes.growthExp).toBe(31);
			expect(updated.scrollUpgradeCount).toBe(scrollUpgradeCount);
			expect(dst.growthOption).toBe(growthOption);
			expect(updated.upgradeOption.str).toBe(3);
			expect(updated.totalOption.str).toBe(totalStr);
			expect(updated.starforceOption).toEqual(starforceOption);
			if (source === 'growth') expect(updated.starforceOption.attackPower).toBe(2);
		}
	);

	test('새 기본 성장 규칙이 있으면 이그드라실로 획득한 성장 수치만 이관한다', () => {
		const dst: GearData = {
			version: 5,
			id: 1000000,
			name: '모자',
			icon: '1000000',
			type: GearType.cap,
			req: { level: 120 },
			attributes: {},
			growth: { levels: { 1: { option: { dex: [1, 1] } } } }
		};
		const baseGrowth = dst.growth;
		const src: GearData = {
			...dst,
			attributes: { growthLevel: 2, growthExp: 29 },
			growth: { scroll: '힘의 이그드라실의 축복', levels: { 1: { option: { str: [1, 3] } } } },
			growthOption: { str: 3 }
		};

		expect(transmit(src, dst)).toBe(true);
		expect(dst.growth).toBe(baseGrowth);
		expect(dst.growthOption).toEqual({ str: 3 });
		expect(dst.attributes.growthLevel).toBe(2);
		expect(dst.attributes.growthExp).toBe(29);
	});

	test.each([true, false])(
		'업데이트 후에도 성장이 가능할 때만 누적 성장 스탯을 보존한다 (성장 가능: %s)',
		(canGrow) => {
			const dst: GearData = {
				version: 5,
				id: 1000000,
				name: '모자',
				icon: '1000000',
				type: GearType.cap,
				req: { level: 120 },
				attributes: {},
				baseOption: { str: 10 }
			};
			if (canGrow) dst.growth = { levels: { 1: { option: { str: [1, 1] } } } };
			const src: GearData = {
				...dst,
				attributes: { growthLevel: 3, growthExp: 29 },
				growthOption: { str: 6, dex: 2 },
				growth: {
					levels: {
						1: { option: { str: [3, 3], dex: [1, 1] } },
						2: { option: { str: [3, 3], dex: [1, 1] } }
					}
				}
			};
			expect(transmit(src, dst)).toBe(true);
			expect(dst.growthOption).toEqual(canGrow ? { str: 6, dex: 2 } : undefined);
			expect(new Gear(dst).totalOption.str).toBe(canGrow ? 16 : 10);
			expect(dst.attributes.growthLevel).toBe(canGrow ? 2 : undefined);
			expect(dst.attributes.growthExp).toBe(canGrow ? 29 : undefined);
		}
	);

	test.each([true, false])('소울웨폰 활성 여부 %s와 관계없이 소울 정보를 보존한다', (enchanted) => {
		const dst: GearData = {
			version: 5,
			id: 1212145,
			name: '데스티니 샤이닝로드',
			icon: '1212145',
			type: GearType.shiningRod,
			req: { level: 250 },
			attributes: {},
			baseOption: { magicPower: 439 }
		};
		const src: GearData = {
			...dst,
			attributes: {},
			soulWeapon: {
				enchanted,
				soul: { name: '위대한 루시드의 소울', magnificent: true, option: { magicPowerRate: 3 } },
				amplificationLevel: 1,
				potentialGrade: PotentialGrade.Rare,
				potentials: [
					{ grade: PotentialGrade.Rare, summary: '마력 : +10', option: { magicPower: 10 } }
				]
			}
		};

		const { soulWeapon } = src;
		expect(transmit(src, dst)).toBe(true);
		expect(dst.soulWeapon).toEqual(soulWeapon);
	});
});
