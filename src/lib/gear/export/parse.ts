import lzs from 'lz-string';
import type { ExportPayload } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isExportPayload(value: unknown): value is ExportPayload {
	if (!isRecord(value) || value.version !== 2 || !Array.isArray(value.items)) return false;
	const { type } = value;
	if (type !== 'export' && type !== 'backup') return false;

	return value.items.every(
		(item: unknown) =>
			isRecord(item) &&
			isRecord(item.gear) &&
			typeof item.gear.name === 'string' &&
			(item.hash === undefined || typeof item.hash === 'string') &&
			(type === 'export' ||
				(typeof item.createdAt === 'string' && typeof item.updatedAt === 'string'))
	);
}

export function parseExportPayload(payloadStr: Uint8Array<ArrayBuffer>): ExportPayload {
	const parsed: unknown = JSON.parse(lzs.decompressFromUint8Array(payloadStr));
	if (!isExportPayload(parsed)) throw new TypeError('Invalid export payload');
	return parsed;
}
