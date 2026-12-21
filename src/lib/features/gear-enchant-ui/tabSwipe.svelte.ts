import { cubicOut } from 'svelte/easing';
import { prefersReducedMotion, Tween } from 'svelte/motion';
import type { TabStore } from './tab-selector/TabStore.svelte.ts';

export function createTabSwipe(
	store: TabStore,
	select: (value: string) => Promise<void>,
	signal: AbortSignal
) {
	const tabs = store.tabs.filter((tab) => !tab.disabled);
	const index = tabs.findIndex((tab) => tab.value === store.currentTab.value);
	const offset = new Tween(0, { easing: cubicOut });
	let side = $state(0);
	let scrollTop = $state(0);
	let start: PointerEvent | undefined;
	let last: PointerEvent;
	let velocity = 0;
	let width = 0;
	let settling = false;
	let vertical = false;

	function down(event: PointerEvent, main: HTMLElement) {
		if (event.pointerType !== 'touch' || !event.isPrimary || settling) return;
		start = last = event;
		velocity = 0;
		vertical = false;
		width = main.clientWidth;
		scrollTop = main.closest('[data-slot="scroll-area-viewport"]')?.scrollTop ?? 0;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}

	function move(event: PointerEvent) {
		if (start?.pointerId !== event.pointerId || vertical) return;
		const dx = event.clientX - start.clientX;
		if (!side) {
			const dy = event.clientY - start.clientY;
			if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
			if (Math.abs(dy) >= Math.abs(dx)) {
				vertical = true;
				return;
			}
		}
		side = dx < 0 ? 1 : -1;
		// Use recent motion so a pause before a flick doesn't dilute its speed.
		const elapsed = event.timeStamp - last.timeStamp;
		if (elapsed > 0) {
			const speed = (event.clientX - last.clientX) / Math.max(8, elapsed);
			if (elapsed > 80) velocity = 0;
			else if (speed * velocity < 0) velocity = speed;
			else velocity = speed * 0.7 + velocity * 0.3;
			last = event;
		}

		// At either end, pull against increasing resistance instead of wrapping around.
		const distance = tabs[index + side]
			? Math.min(Math.abs(dx), width)
			: 36 * Math.tanh(Math.abs(dx) / 120);
		void offset.set((-side * distance) / width, { duration: 0 });
	}

	async function end(event: PointerEvent) {
		if (event.pointerType !== 'touch') return;
		// Bits UI opens the menu on touch pointerup. Only a tap should reach it.
		if (start?.pointerId !== event.pointerId) {
			event.stopImmediatePropagation();
			return;
		}
		if (side || vertical) event.stopImmediatePropagation();
		const distance = -side * (event.clientX - start.clientX);
		start = undefined;
		if (!side) return;

		const speed = event.timeStamp - last.timeStamp > 80 ? 0 : -side * velocity;
		const next = tabs[index + side];
		const commit =
			event.type === 'pointerup' &&
			next &&
			speed > -0.5 &&
			(distance >= width * 0.3 || (distance >= 24 && speed > 0.5));
		const target = commit ? -side : 0;
		settling = true;
		try {
			await offset.set(target, {
				duration: prefersReducedMotion.current ? 0 : 130 + 140 * Math.abs(target - offset.current)
			});
			if (commit && !signal.aborted) await select(next.value);
		} finally {
			side = 0;
			settling = false;
			void offset.set(0, { duration: 0 });
		}
	}

	return {
		down,
		move,
		end,
		get preview() {
			return side ? tabs[index + side] : undefined;
		},
		get side() {
			return side;
		},
		get scrollTop() {
			return scrollTop;
		},
		get transform() {
			return side ? `translate3d(${offset.current * 100}%, 0, 0)` : undefined;
		}
	};
}
