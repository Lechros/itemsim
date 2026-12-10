import { PotentialGrade } from '@malib/gear';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, test, vi } from 'vitest';
import GearPotentialUIBase from './GearPotentialUIBase.svelte';

test('기존 잠재능력 UI는 없음 등급과 초기화 동작을 유지한다', () => {
	const onChange = vi.fn();
	render(GearPotentialUIBase, {
		getGradePotentials: () => [],
		gradeLabel: '잠재능력 등급',
		optionLabel: '잠재능력 옵션',
		onChange
	});
	expect(screen.getByRole('radio', { name: '없음' })).toBeInTheDocument();
	expect(onChange).toHaveBeenCalledWith(PotentialGrade.Normal, []);
});

test('등급을 변경해도 기존 잠재 옵션의 등급과 수치를 보존한다', async () => {
	const onChange = vi.fn();
	const legacy = {
		id: 40001,
		grade: PotentialGrade.Legendary,
		summary: 'STR +12%',
		option: { strRate: 12 }
	};
	render(GearPotentialUIBase, {
		initialGrade: PotentialGrade.Legendary,
		initialPotentials: [legacy],
		getGradePotentials: () => [],
		gradeLabel: '잠재능력 등급',
		optionLabel: '잠재능력 옵션',
		onChange
	});
	await fireEvent.click(screen.getByRole('radio', { name: '레어' }));
	expect(onChange).toHaveBeenLastCalledWith(PotentialGrade.Rare, [legacy]);
});
