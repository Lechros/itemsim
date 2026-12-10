import { Gear, GearCuttable } from '@malib/gear';

export const cuttableTypes = [
	{
		label: '사용 불가',
		value: GearCuttable.None
	},
	{
		label: '카르마의 가위',
		value: GearCuttable.Silver
	},
	{
		label: '플래티넘 카르마의 가위',
		value: GearCuttable.Platinum
	}
];

export const totalCuttableCounts = [
	{
		label: '없음',
		value: undefined
	},
	{
		label: '5회',
		value: 5
	},
	{
		label: '10회',
		value: 10
	},
	{
		label: '20회',
		value: 20
	}
];

export function setTotalCuttableCount(gear: Gear, count: number | undefined) {
	gear.data.attributes.cuttableCount = count;
	gear.data.attributes.totalCuttableCount = count;
}

export function validateCuttableCount(max: number, count: number | undefined) {
	if (count === undefined || !Number.isInteger(count) || count < 0 || count > max) {
		return `가위 사용 잔여 횟수는 0 이상, 최대 횟수(${max}) 이하의 정수로 입력해 주세요.`;
	}
}
