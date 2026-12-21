import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import OriginIcon from './OriginIcon.svelte';

const props = { src: '/icon.png', alt: '아이템', showStatus: true };
const origin: [number, number] = [-1, 29];

beforeEach(() => {
	vi.useFakeTimers();
});
afterEach(() => {
	vi.useRealTimers();
});

test.each(['이미지', '좌표'])(
	'%s만 준비되면 200ms 후 로딩을 표시하고 둘 다 준비되면 아이콘을 표시한다',
	async (first) => {
		const { rerender } = render(OriginIcon, { props });
		const image = screen.getByAltText('아이템');
		if (first === '이미지') await fireEvent.load(image);
		else await rerender({ origin });

		await vi.advanceTimersByTimeAsync(199);
		expect(screen.queryByRole('status')).toBeNull();
		expect(image).toHaveClass('invisible');
		await vi.advanceTimersByTimeAsync(1);
		expect(screen.getByRole('status')).toBeInTheDocument();

		if (first === '이미지') await rerender({ origin });
		else await fireEvent.load(image);
		expect(screen.queryByRole('status')).toBeNull();
		expect(image).not.toHaveClass('invisible');
		expect(image).toHaveStyle({ marginLeft: '1px', marginTop: '3px' });
	}
);

test('좌표가 실패하면 뒤늦게 이미지가 도착해도 실패 아이콘을 유지한다', async () => {
	render(OriginIcon, { props: { ...props, originError: true } });
	const image = screen.getByAltText('아이템');
	await fireEvent.load(image);
	await vi.advanceTimersByTimeAsync(250);
	expect(image).toHaveClass('invisible');
	expect(screen.getByRole('img', { name: '아이콘 로드 실패' })).toBeInTheDocument();
	expect(screen.queryByRole('status')).toBeNull();
});

test('이미지 로딩에 실패하면 스피너를 실패 아이콘으로 교체한다', async () => {
	render(OriginIcon, { props: { ...props, origin } });
	await vi.advanceTimersByTimeAsync(200);
	expect(screen.getByRole('status')).toBeInTheDocument();
	const image = screen.getByAltText('아이템');
	await fireEvent.error(image);
	expect(image).toHaveClass('invisible');
	expect(screen.getByRole('img', { name: '아이콘 로드 실패' })).toBeInTheDocument();
	expect(screen.queryByRole('status')).toBeNull();
});

test('목록 외부에서는 로딩과 실패 표시를 생략한다', async () => {
	render(OriginIcon, { props: { src: props.src, alt: props.alt } });
	await vi.advanceTimersByTimeAsync(250);
	expect(screen.queryByRole('status')).toBeNull();
	await fireEvent.error(screen.getByAltText('아이템'));
	expect(screen.queryByLabelText('아이콘 로드 실패')).toBeNull();
});
