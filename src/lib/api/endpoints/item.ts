import { env } from '#lib/config/env.ts';
import { join } from '#lib/api/url.ts';
import { getIconOrigin } from '#lib/api/icon-origin.ts';

export function getItemRawIconUrl(iconId: string) {
	return join(env.IMAGE_BASE_URL, `/items/iconRaw/${iconId}.png`);
}
export function getItemRawIconOriginUrl(iconId: string) {
	return join(env.API_BASE_URL, `/items/${iconId}/raw-icon/origin`);
}

export function getItemRawIconOrigin(iconId: string) {
	return getIconOrigin(getItemRawIconOriginUrl(iconId));
}
