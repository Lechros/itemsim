import { Gear, GearCapability, GearType, PotentialGrade, type GearData } from '@malib/gear';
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

		expect(transmit(src, dst)).toBe(true);
		expect(dst.soulWeapon).toEqual(src.soulWeapon);
	});
});
