import { GearType } from '@malib/gear';

import type { Gear } from '@malib/gear';
import { exceptionalHammerData } from './hammerData';

export function getExceptionalHammer(gear: Gear) {
	switch (gear.type) {
		case GearType.belt:
			return exceptionalHammerData['익셉셔널 해머 (벨트)'];
		case GearType.earrings:
			return exceptionalHammerData['익셉셔널 해머 (귀고리)'];
		case GearType.faceAccessory:
			return exceptionalHammerData['익셉셔널 해머 (얼굴장식)'];
		case GearType.eyeAccessory:
			return exceptionalHammerData['익셉셔널 해머 (눈장식)'];
		case GearType.medal:
			return exceptionalHammerData['익셉셔널 해머 (훈장)'];
		case GearType.pocket:
			return exceptionalHammerData['익셉셔널 해머 (포켓)'];
		case GearType.pendant:
			return exceptionalHammerData['익셉셔널 해머 (펜던트)'];
		default:
			return null;
	}
}
