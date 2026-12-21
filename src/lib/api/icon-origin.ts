export async function getIconOrigin(url: string): Promise<[number, number]> {
	const response = await fetch(url, { cache: 'force-cache' });
	if (!response.ok) throw new Error(`아이콘 좌표를 불러오지 못했어요. (HTTP ${response.status})`);

	const origin: unknown = await response.json();
	if (!Array.isArray(origin) || origin.length !== 2 || !origin.every(Number.isFinite)) {
		throw new Error('아이콘 좌표가 올바르지 않아요.');
	}
	return [origin[0], origin[1]];
}
