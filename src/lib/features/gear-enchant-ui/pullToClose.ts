export function pullToClose(detail: HTMLElement) {
	const dialog = detail.closest('dialog')!;
	const controller = new AbortController();
	const { signal } = controller;
	let start: Touch | undefined;
	let startTime = 0;
	let height = 0;
	let distance = 0;
	let dragAllowedAt = 0;
	let scrolled = false;

	function reset() {
		start = undefined;
		distance = 0;
		dialog.style.removeProperty('--settle');
		dialog.style.removeProperty('--pull-y');
		dialog.style.removeProperty('--shade-opacity');
	}

	function begin(event: TouchEvent) {
		reset();
		if (event.touches.length !== 1 || detail.scrollTop > 0 || event.timeStamp < dragAllowedAt) {
			return;
		}
		start = event.touches[0];
		startTime = event.timeStamp;
		height = detail.clientHeight - parseFloat(getComputedStyle(detail).paddingTop);
	}

	function move(event: TouchEvent) {
		if (!start) return;
		const touch = event.touches[0];
		const dy = touch.clientY - start.clientY;
		const dx = Math.abs(touch.clientX - start.clientX);
		if (!event.cancelable || event.touches.length !== 1 || detail.scrollTop > 0) {
			reset();
			return;
		}
		if (!distance) {
			if (Math.max(dx, Math.abs(dy)) < 6) return;
			if (dy <= dx) {
				reset();
				return;
			}
		}
		event.preventDefault();
		distance = Math.max(0, Math.min(dy, height));
		dialog.style.setProperty('--settle', '0s');
		dialog.style.setProperty('--pull-y', distance + 'px');
		dialog.style.setProperty('--shade-opacity', String(1 - distance / height));
	}

	function release(event: TouchEvent) {
		if (!start) return;
		const velocity = distance / Math.max(1, event.timeStamp - startTime);
		if (distance >= height * 0.35 || velocity > 0.4) dialog.close();
		reset();
	}

	detail.addEventListener(
		'scroll',
		(event) => {
			if (scrolled && detail.scrollTop <= 0) dragAllowedAt = event.timeStamp + 100;
			scrolled = detail.scrollTop > 0;
		},
		{ signal }
	);
	detail.addEventListener('touchstart', begin, { passive: true, signal });
	detail.addEventListener('touchmove', move, { passive: false, signal });
	detail.addEventListener('touchend', release, { signal });
	detail.addEventListener('touchcancel', reset, { signal });
	dialog.addEventListener(
		'close',
		() => {
			dragAllowedAt = 0;
			scrolled = false;
			reset();
		},
		{ signal }
	);
	return () => controller.abort();
}
