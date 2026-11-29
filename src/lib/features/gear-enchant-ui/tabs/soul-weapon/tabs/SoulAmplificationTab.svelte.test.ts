import { Gear, GearType } from '@malib/gear';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import SoulAmplificationTab from './SoulAmplificationTab.svelte';

beforeEach(() => {
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		}
	);
});
afterEach(() => vi.unstubAllGlobals());

function createGear(level: number, amplificationLevel: number) {
	return new Gear({
		version: 5,
		id: 1212145,
		name: '무기',
		icon: '1212145',
		type: GearType.shiningRod,
		req: { level },
		attributes: {},
		baseOption: {},
		soulWeapon: {
			enchanted: true,
			soul: { name: '위대한 소울', magnificent: true, option: {} },
			amplificationLevel
		}
	});
}

test('최대 증폭에서도 단계를 낮출 수 있다', async () => {
	const gear = createGear(250, 4);
	render(SoulAmplificationTab, { gear, currentTab: 'soulAmplification' });
	expect(screen.getByRole('button', { name: '소울 증폭 단계 증가' })).toBeDisabled();
	expect(screen.getByRole('spinbutton', { name: '소울 증폭 단계' })).toBeEnabled();
	expect(screen.getByRole('slider')).not.toHaveAttribute('aria-disabled', 'true');
	await fireEvent.click(screen.getByRole('button', { name: '소울 증폭 단계 감소' }));
	expect(gear.soulAmplificationLevel).toBe(3);
});

test('위대한 소울이 있어도 200레벨 미만이면 요구 레벨을 안내한다', () => {
	const gear = createGear(199, 0);
	render(SoulAmplificationTab, { gear, currentTab: 'soulAmplification' });
	expect(
		screen.getByText('요구 레벨 200 이상인 무기만 소울을 증폭할 수 있어요.')
	).toBeInTheDocument();
	expect(screen.getByRole('button', { name: '소울 증폭 단계 증가' })).toBeDisabled();
});

test('0단계에서도 증폭 조건을 충족하면 최초 증폭할 수 있다', async () => {
	const gear = createGear(250, 0);
	render(SoulAmplificationTab, { gear, currentTab: 'soulAmplification' });
	await fireEvent.click(screen.getByRole('button', { name: '소울 증폭 단계 증가' }));
	expect(gear.soulAmplificationLevel).toBe(1);
	expect(gear.soulPotentials).toHaveLength(3);
});
