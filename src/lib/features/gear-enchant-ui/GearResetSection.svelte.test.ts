import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte';
import { expect, test, vi } from 'vitest';
import GearResetSection from './GearResetSection.svelte';

test('취소와 Esc는 확인창만 닫고 초기화를 확인하면 한 번 실행한 뒤 닫는다', async () => {
	const onReset = vi.fn();
	render(GearResetSection, {
		props: {
			target: '장비 강화',
			description: '장비 강화 효과가 사라지고 강화 단계가 0성으로 변경돼요.',
			disabled: false,
			onReset
		}
	});

	const trigger = screen.getByRole('button', { name: '초기화' });
	async function openDialog() {
		await fireEvent.click(trigger);
		return screen.findByRole('alertdialog', { name: '장비 강화를 초기화할까요?' });
	}
	async function expectClosed() {
		await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
	}

	let dialog = await openDialog();
	const cancel = within(dialog).getByRole('button', { name: '취소' });
	await waitFor(() => expect(cancel).toHaveFocus());
	await fireEvent.click(cancel);
	await expectClosed();

	dialog = await openDialog();
	await fireEvent.keyDown(dialog, { key: 'Escape' });
	await expectClosed();
	expect(onReset).not.toHaveBeenCalled();

	dialog = await openDialog();
	await fireEvent.click(within(dialog).getByRole('button', { name: '초기화' }));
	await expectClosed();
	expect(onReset).toHaveBeenCalledTimes(1);
});
