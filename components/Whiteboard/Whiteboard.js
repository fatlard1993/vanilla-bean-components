import { pointerGesture } from '../../utils/gesture';
import { Component } from '../../Component';
import { radius } from '../../theme/tokens';

/**
 * Interactive drawing canvas component with multi-touch support and line rendering.
 *
 * Provides a drawing surface with pointer event handling, configurable drawing settings,
 * and the ability to render predefined lines. Supports multiple simultaneous drawing pointers.
 * @param {object} [options={}] - Whiteboard configuration options
 * @param {string} [options.tag='canvas'] - HTML tag, uses canvas element
 * @param {string} [options.background='#FFF'] - Canvas background color
 * @param {string} [options.color='#000'] - Default drawing color
 * @param {number} [options.lineWidth=3] - Default line width for drawing
 * @param {string} [options.width='200px'] - Canvas width
 * @param {string} [options.height='200px'] - Canvas height
 * @param {boolean} [options.readOnly=false] - Whether drawing is disabled
 * @param {boolean} [options.singlePointer=false] - One pen at a time: a second finger or a resting palm draws nothing
 *   while a stroke is under way
 * @param {Array<object>} [options.lines] - Predefined lines to render on the canvas
 * @param {number} [options.drawThrottle] - Custom throttle delay for draw events
 * @param {...(Component|HTMLElement|string)} children - Child elements to append
 * @returns {Whiteboard} Whiteboard component instance
 */
export default class Whiteboard extends Component {
	static schema = {
		tag: { default: 'canvas' },
		width: {
			default: '200px',
			set(value) {
				this.elem.width = Number.parseInt(value);
				this.elem.style.width = value;
				this._redrawLines();
			},
		},
		height: {
			default: '200px',
			set(value) {
				this.elem.height = Number.parseInt(value);
				this.elem.style.height = value;
				this._redrawLines();
			},
		},
		background: {
			default: '#FFF',
			set(value) {
				this.elem.style.background = value;
			},
		},
		lines: {
			// The set given is the picture: what was drawn before is cleared, so `[]` erases
			set(value) {
				this.canvas.clearRect(0, 0, this.elem.width, this.elem.height);
				(value ?? []).forEach(line => this.drawLine(line));
				this._redrawStrokes();
			},
		},
		// Drawing config read from this.options during draw interactions
		color: { default: '#000' },
		lineWidth: { default: 3 },
		readOnly: { default: false },
		singlePointer: { default: false },
		drawThrottle: {},
	};

	static events = ['line', 'draw'];

	static prepareOptions(options) {
		return {
			...options,
			style: {
				cursor: 'crosshair',
				touchAction: 'none',
				borderRadius: radius.sm,
				...options.style,
			},
		};
	}

	build() {
		this.canvas = this.elem.getContext('2d');

		this._gesture = pointerGesture({
			down: event => {
				const { x, y } = this.getPosition(event);

				return { x, y, line: [{ x, y }] };
			},
			move: event => {
				if (this.options.readOnly) return;

				event.preventDefault();
				this.drawEvent(event);
			},
			up: (event, { line }) => {
				// A tap, with no move between down and up, is a dot where it landed
				if (line.length === 1) this.drawEvent(event, true);

				this.emit('line', { event, color: this.options.color, width: this.options.lineWidth, line });
			},
			// `??`, not `||`: 0 is a legitimate throttle meaning "draw every move event", and `||`
			// discarded it in favour of the derived rate -- so the one value a caller reaching for
			// maximum fidelity would pass was the one value that silently did nothing.
			throttle: () => this.options.drawThrottle ?? Math.max(Math.min(this.options.lineWidth + 3, 24), 6),
		});

		this.elem.addEventListener('pointerdown', event => this.interactionInit(event), { signal: this.signal });
	}

	// Where a pointer is on the drawing, in the canvas's own pixels: measured against the canvas's box, since an event's
	// offsetX is relative to whatever it's over, and scaled where the canvas is drawn at another size than it holds
	getPosition({ clientX, clientY }) {
		const box = this.elem.getBoundingClientRect();
		const scaleX = box.width ? this.elem.width / box.width : 1;
		const scaleY = box.height ? this.elem.height / box.height : 1;
		const round = value => Math.round(value * 1000) / 1000;

		return { x: round((clientX - box.left) * scaleX), y: round((clientY - box.top) * scaleY) };
	}

	interactionInit(event) {
		if (this.options.readOnly) return;
		if (this.options.singlePointer && this._gesture.active) return;

		event.preventDefault();

		if (!this._gesture.active) this.replaceCleanup('gestureListeners', () => this._gesture.clear());

		this._gesture.start(event);
	}

	/** @returns {object} Each drawing pointer's position and line so far, by pointerId */
	get pointers() {
		return this._gesture.pointers;
	}

	drawEvent(event, cap = false) {
		const { pointerId } = event;

		if (!this.pointers[pointerId]) return;

		const to = this.getPosition(event);
		const { x, y } = this.pointers[pointerId];
		const from = { x, y };

		this.drawLine({ color: this.options.color, width: this.options.lineWidth, line: [from, to], cap });

		this.pointers[pointerId].line.push(to);

		this.emit('draw', { event, cap, from, to });

		this.pointers[pointerId].x = to.x;
		this.pointers[pointerId].y = to.y;
	}

	/**
	 * Draws a line on the canvas with specified properties.
	 * @param {object} options - Line drawing options
	 * @param {string} options.color - Line color
	 * @param {number} options.width - Line width
	 * @param {Array<object>} options.line - Array of {x, y} points defining the line
	 * @param {boolean} [options.cap] - Whether to close the path after drawing
	 */
	drawLine({ color, width, line, cap = true }) {
		if (line.length === 0) return;

		this.canvas.strokeStyle = color;
		this.canvas.lineWidth = width;
		this.canvas.lineJoin = 'round';
		this.canvas.lineCap = 'round';

		// A line that never left its first point is a dot: a stroke of no length draws nothing in some browsers
		if (line.every(({ x, y }) => x === line[0].x && y === line[0].y)) {
			this.canvas.fillStyle = color;
			this.canvas.beginPath();
			this.canvas.arc(line[0].x, line[0].y, width / 2, 0, Math.PI * 2);
			this.canvas.fill();

			return;
		}

		this.canvas.beginPath();
		this.canvas.moveTo(line[0].x, line[0].y);
		line.forEach(({ x, y }) => this.canvas.lineTo(x, y));
		this.canvas.stroke();
		if (cap) this.canvas.closePath();
	}

	// The strokes still under a pen, drawn again over a picture that was just replaced (the lines the others sent), so
	// what's being drawn doesn't vanish until it's lifted
	_redrawStrokes() {
		for (const { line } of Object.values(this._gesture?.pointers ?? {}))
			this.drawLine({ color: this.options.color, width: this.options.lineWidth, line, cap: false });
	}

	// Sizing the canvas blanks it; the lines it was given are drawn again
	_redrawLines() {
		if (this.rendered) (this.options.lines ?? []).forEach(line => this.drawLine(line));
	}

	/**
	 * Clears the entire canvas and discards any stroke currently being tracked.
	 */
	clearCanvas() {
		this.canvas.clearRect(0, 0, this.elem.width, this.elem.height);

		// Erasing the picture and forgetting the in-progress gesture are two separate jobs. Clearing
		// only the pixels left every active pointer still registered, so the next pointermove resumed
		// the old stroke and drew a line from wherever the pointer had been before the clear.
		this._gesture.clear();
	}
}
