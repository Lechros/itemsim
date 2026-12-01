import type { GearData, SoulData, SoulOption } from '@malib/gear';
import { josa } from 'es-hangul';
import type { SoulItemData } from '#lib/api/index.ts';
import { getGearOptionGroupedStrings } from '#lib/utils/index.ts';

export function getSoulDatas(data: SoulItemData): SoulData[] {
	const options = data.magnificent ? data.options : [data.option];
	return options.map((option) => ({
		name: data.name,
		magnificent: data.magnificent ?? false,
		option: { ...option }
	}));
}

export function getSoulOptionString(option: Partial<SoulOption>): string {
	return getGearOptionGroupedStrings(option)
		.map((summary) => summary.join(' '))
		.join(', ');
}

export function getSoulResetDescription(soulWeapon: GearData['soulWeapon']): string {
	const items: string[] = [];
	if (soulWeapon?.soul) items.push(soulWeapon.enchanted ? '장착한 소울' : '소울');
	if (soulWeapon?.amplificationLevel) items.push('증폭 단계');
	if (soulWeapon?.potentialGrade || soulWeapon?.potentials?.length) items.push('소울 잠재능력');

	if (items.length === 0) {
		return soulWeapon?.enchanted ? '소울 인챈트가 해제돼요.' : '저장된 소울 웨폰 정보가 사라져요.';
	}

	const subject =
		items.length === 1 ? items[0] : `${josa(items[0], '와/과')} ${items.slice(1).join(', ')}`;
	const prefix = soulWeapon?.enchanted ? '소울 인챈트가 해제되고, ' : '저장된 ';
	return `${prefix}${josa(subject, '이/가')} ${items.length > 1 ? '모두 ' : ''}사라져요.`;
}
