export function previewGesture(detail: HTMLElement, summary: HTMLButtonElement) {
	const dialog = detail.closest('dialog')!;
	const controller = new AbortController();
	const { signal } = controller;
	let height = 0;
	let distance = 0;
	let startTime = 0;
	let pointer: PointerEvent | undefined;
	let touch: Touch | undefined;
	let dragAllowedAt = 0;
	let scrolled = false;
	let dragged = false;

	function show() {
		dialog.showModal();
		detail.scrollTop = 0;
	}

	function reset() {
		pointer = undefined;
		touch = undefined;
		distance = 0;
		delete dialog.dataset.pulling;
		dialog.style.removeProperty('--progress');
	}

	function drag(dy: number, opening: boolean) {
		if (!dialog.hasAttribute('data-pulling')) {
			dialog.dataset.pulling = '';
			if (opening) show();
			height = detail.clientHeight - parseFloat(getComputedStyle(detail).paddingTop);
		}
		distance = Math.min(height, Math.max(0, dy));
		const progress = distance / height;
		dialog.style.setProperty('--progress', String(opening ? progress : 1 - progress));
	}

	function release(event: Event, opening: boolean) {
		const velocity = distance / Math.max(1, event.timeStamp - startTime);
		const complete = distance >= height * (opening ? 0.25 : 0.35) || velocity > 0.4;
		if (opening ? !complete : complete) dialog.close();
		reset();
	}

	function startOpen(event: PointerEvent) {
		if (!event.isPrimary || event.button !== 0 || dialog.open) return;
		dragged = false;
		pointer = event;
		startTime = event.timeStamp;
		summary.setPointerCapture(event.pointerId);
	}

	function moveOpen(event: PointerEvent) {
		if (pointer?.pointerId !== event.pointerId) return;
		const dy = pointer.clientY - event.clientY;
		if (!dragged) {
			const dx = Math.abs(pointer.clientX - event.clientX);
			if (Math.max(dx, Math.abs(dy)) < 6) return;
			dragged = true;
			if (dy <= dx) {
				pointer = undefined;
				return;
			}
			drag(dy, true);
			dialog.setPointerCapture(event.pointerId);
			return;
		}
		drag(dy, true);
	}

	function endOpen(event: PointerEvent) {
		if (pointer?.pointerId !== event.pointerId) return;
		if (!dragged) {
			pointer = undefined;
			return;
		}
		if (event.type === 'pointercancel') {
			dialog.close();
			reset();
		} else {
			release(event, true);
		}
	}

	function startClose(event: TouchEvent) {
		if (
			pointer ||
			event.touches.length !== 1 ||
			detail.scrollTop > 0 ||
			event.timeStamp < dragAllowedAt
		) {
			return;
		}
		touch = event.touches[0];
		startTime = event.timeStamp;
	}

	function moveClose(event: TouchEvent) {
		if (!touch) return;
		const current = event.touches[0];
		const dy = current.clientY - touch.clientY;
		const dx = Math.abs(current.clientX - touch.clientX);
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
		drag(dy, false);
	}

	summary.addEventListener(
		'click',
		(event) => {
			if (!dragged || event.detail === 0) show();
		},
		{ signal }
	);
	summary.addEventListener('pointerdown', startOpen, { signal });
	const targets: HTMLElement[] = [summary, dialog];
	for (const element of targets) {
		element.addEventListener('pointermove', moveOpen, { signal });
		element.addEventListener('pointerup', endOpen, { signal });
		element.addEventListener('pointercancel', endOpen, { signal });
	}
	detail.addEventListener(
		'scroll',
		(event) => {
			if (scrolled && detail.scrollTop <= 0) dragAllowedAt = event.timeStamp + 100;
			scrolled = detail.scrollTop > 0;
		},
		{ signal }
	);
	detail.addEventListener('touchstart', startClose, { passive: true, signal });
	detail.addEventListener('touchmove', moveClose, { passive: false, signal });
	detail.addEventListener(
		'touchend',
		(event) => {
			if (touch) release(event, false);
		},
		{ signal }
	);
	detail.addEventListener(
		'touchcancel',
		() => {
			if (touch) reset();
		},
		{ signal }
	);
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
