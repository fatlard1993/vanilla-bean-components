import { classEnum } from '../../Component';
import { intents } from '../../theme/tokens';
import { TooltipWrapper } from '../TooltipWrapper';

/**
 * Interactive button component with keyboard accessibility and tooltip support.
 *
 * Extends TooltipWrapper to provide button-specific behavior on a semantic button element, which activates on
 * Space/Enter by itself; a Button given another tag is made pressable (Component#pressable): the button role, a tab
 * stop, and Enter and Space pressing it as a click.
 * @param {object} [options={}] - Button configuration options
 * @param {string} [options.tag='button'] - HTML tag name, defaults to button for proper semantics
 * @param {Function} [options.onPointerPress] - Handler called when button is activated via click, touch, or keyboard
 * @param {string} [options.textContent] - Button label text
 * @param {string} [options.icon] - FontAwesome icon name (without 'fa-' prefix)
 * @param {string} [options.tooltip] - Tooltip text shown on hover
 * @param {boolean} [options.disabled] - Whether button is disabled
 * @param {('flat'|'chip'|'raised')} [options.variant] - 'flat' has no fill, for toolbars and icon buttons; 'chip' is a
 *   small outlined pill, for filters and choices; 'raised' is bevelled and sinks as it's pressed
 * @param {('info'|'success'|'warning'|'danger')} [options.intent] - What pressing it does, drawn in that status role:
 *   'danger' for a delete, 'success' for a confirm. A flat or chip button takes it as its text color
 * @param {boolean} [options.pressed] - Makes it a toggle, on (true) or off (false), announced as aria-pressed and drawn
 *   in the selected role; unset, it isn't a toggle. Pressing doesn't flip it: the app sets it from what it toggles
 * @param {('small')} [options.size] - 'small' is compact, for a row of minor actions; any variant takes it
 * @param {boolean|string|object} [options.confirm] - Pressed twice to act, for a delete or a surrender: the first press
 *   arms it (class `armed`, its label swapped for the confirm label, 'Sure?' unless given as a string or `{ label }`),
 *   and only a second press within `armedFor` milliseconds (3000) reaches onPointerPress; left alone, it disarms
 * @param {...(Component|HTMLElement|string)} children - Child elements to append
 * @returns {Button} Button component instance
 * @example
 * // Basic button
 * new Button({
 *   textContent: 'Click me',
 *   onPointerPress: () => console.log('clicked')
 * });
 *
 * // Button with tooltip
 * new Button({
 *   textContent: 'Save',
 *   tooltip: 'Save current changes',
 *   onPointerPress: handleSave
 * });
 */
export default class Button extends TooltipWrapper {
	static schema = {
		tag: { default: 'button' },
		variant: classEnum('variant', ['flat', 'chip', 'raised']),
		intent: classEnum('intent', intents),
		size: classEnum('size', ['small']),
		// Read at press time
		confirm: {},
		pressed: {
			set(value) {
				if (typeof value === 'boolean') this.elem.setAttribute('aria-pressed', String(value));
				else this.elem.removeAttribute('aria-pressed');
			},
		},
		// A <button> is disabled by the browser; any other tag is told so for assistive technology, and swallows its clicks
		disabled: {
			set(value, next) {
				if (this.elem.tagName === 'BUTTON') return next(value);

				this.toggleClass('disabled', !!value);

				if (value) this.elem.setAttribute('aria-disabled', 'true');
				else this.elem.removeAttribute('aria-disabled');
			},
		},
	};

	// The class the theme gives a Button's look to, whatever the page does for bare buttons
	static prepareOptions(options) {
		return { ...options, addClass: ['vbc-button', options.addClass] };
	}

	// A <button> presses by keyboard itself; on any other tag it's given the same
	build() {
		this.pressable();

		// Ahead of every other listener on the element, so a disabled non-button presses nothing
		this.elem.addEventListener(
			'click',
			event => {
				if (this.elem.tagName !== 'BUTTON' && this.elem.getAttribute('aria-disabled') === 'true') {
					event.preventDefault();
					event.stopImmediatePropagation();

					return;
				}

				if (!this.options.confirm || this._armed) return this._disarm();

				event.preventDefault();
				event.stopImmediatePropagation();
				this._arm();
			},
			{ capture: true, signal: this.signal },
		);
		this.addCleanup('confirm', () => clearTimeout(this._armed?.timer));
	}

	// The first press of a button that's pressed twice: it says what a second press does, for a while
	_arm() {
		const { confirm } = this.options;
		const label = typeof confirm === 'string' ? confirm : (confirm.label ?? 'Sure?');
		const armedFor = confirm.armedFor ?? 3000;

		this._armed = { label: this.elem.getAttribute('aria-label'), timer: setTimeout(() => this._disarm(), armedFor) };
		this.addClass('armed');
		this.elem.setAttribute('aria-label', label);
		this.elem.dataset.confirm = label;
	}

	_disarm() {
		if (!this._armed) return;

		clearTimeout(this._armed.timer);
		this.removeClass('armed');

		if (this._armed.label === null) this.elem.removeAttribute('aria-label');
		else this.elem.setAttribute('aria-label', this._armed.label);

		delete this.elem.dataset.confirm;
		this._armed = null;
	}
}
