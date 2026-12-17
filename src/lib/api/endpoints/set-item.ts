import ky from 'ky';
import { env } from '#lib/config/env.ts';
import { join } from '#lib/api/url.ts';
import type { GearOption } from '@malib/gear';

export interface SetItemData {
	[setItemId: number]: SetItem;
}

export interface SetItem {
	name: string;
	itemIds: number[];
	effects?: Record<string, GearOption>;
	jokerPossible?: boolean;
	zeroWeaponJokerPossible?: boolean;
}

export async function getSetItems(): Promise<SetItemData> {
	return await ky.get(join(env.API_BASE_URL, '/set-items')).json<SetItemData>();
}
