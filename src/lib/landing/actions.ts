const prefersReduced = () =>
	typeof matchMedia !== "undefined" &&
	matchMedia("(prefers-reduced-motion: reduce)").matches;

type RevealOptions = { delay?: number; y?: number };

/** Fade up when the element enters the viewport. Plain inline styles, no CSS needed. */
export function reveal(node: HTMLElement, options: RevealOptions = {}) {
	if (prefersReduced()) return;
	const { delay = 0, y = 20 } = options;
	node.style.opacity = "0";
	node.style.transform = `translateY(${y}px)`;
	node.style.transition = `opacity 400ms ease ${delay}ms, transform 400ms ease ${delay}ms`;

	let timer = 0;
	const io = new IntersectionObserver(
		(entries) => {
			if (!entries.some((e) => e.isIntersecting)) return;
			node.style.opacity = "1";
			node.style.transform = "none";
			io.disconnect();
			// Hand transitions back to CSS so hover effects stay smooth.
			timer = window.setTimeout(() => {
				node.style.transition = "";
			}, 400 + delay + 50);
		},
		{ threshold: 0.15 },
	);
	io.observe(node);
	return {
		destroy() {
			io.disconnect();
			clearTimeout(timer);
		},
	};
}

/** Calls fn once when the element becomes visible (immediately if reduced motion). */
export function inview(node: HTMLElement, fn: () => void) {
	if (prefersReduced()) {
		fn();
		return;
	}
	const io = new IntersectionObserver(
		(entries) => {
			if (entries.some((e) => e.isIntersecting)) {
				fn();
				io.disconnect();
			}
		},
		{ threshold: 0.4 },
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
}

/** Mouse-follow tilt. Only on devices with a real pointer. */
export function tilt(node: HTMLElement, max = 6) {
	if (prefersReduced() || !matchMedia("(hover: hover)").matches) return;
	let raf = 0;
	node.style.transition = "transform 150ms ease-out";
	node.style.willChange = "transform";

	const move = (e: PointerEvent) => {
		const r = node.getBoundingClientRect();
		const px = (e.clientX - r.left) / r.width - 0.5;
		const py = (e.clientY - r.top) / r.height - 0.5;
		cancelAnimationFrame(raf);
		raf = requestAnimationFrame(() => {
			node.style.transform = `perspective(900px) rotateY(${px * max * 2}deg) rotateX(${-py * max * 2}deg)`;
		});
	};
	const leave = () => {
		cancelAnimationFrame(raf);
		node.style.transform = "";
	};

	node.addEventListener("pointermove", move);
	node.addEventListener("pointerleave", leave);
	return {
		destroy() {
			cancelAnimationFrame(raf);
			node.removeEventListener("pointermove", move);
			node.removeEventListener("pointerleave", leave);
		},
	};
}