import { Gear, GearType } from '@malib/gear';
import { QueryClient, QueryClientProvider } from '@tanstack/svelte-query';
import { fireEvent, render, screen, within } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import GearExceptionalUI from './GearExceptionalUI.svelte';

test('익셉셔널 강화가 적용된 장비에서만 초기화 확인창을 열 수 있다', async () => {
	const gear = new Gear({
		version: 5,
		id: 1130000,
		name: '벨트',
		icon: '1130000',
		type: GearType.belt,
		req: { level: 200 },
		attributes: {},
		exceptionalUpgradeableCount: 1
	});
	const client = new QueryClient({ defaultOptions: { queries: { enabled: false } } });
	const { rerender } = render(
		GearExceptionalUI,
		{ gear },
		{ wrapper: QueryClientProvider, wrapperProps: { client } }
	);
	const reset = screen.getByRole('button', { name: '초기화' });
	expect(reset).toBeDisabled();
	await fireEvent.click(reset);
	expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();

	await fireEvent.click(screen.getByRole('button', { name: '익셉셔널 해머 (벨트) 사용하기' }));
	await rerender({ gear: new Gear(gear.data) });
	expect(reset).toBeEnabled();
	await fireEvent.click(reset);
	const dialog = await screen.findByRole('alertdialog');
	await fireEvent.click(within(dialog).getByRole('button', { name: '초기화' }));
	await rerender({ gear: new Gear(gear.data) });
	expect(reset).toBeDisabled();
});
