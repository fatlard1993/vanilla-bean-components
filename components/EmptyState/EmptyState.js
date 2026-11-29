import { failureReason } from '@vanilla-bean/hypertether';

import { styled } from '../../styled';
import { Component } from '../../Component';
import { Button } from '../Button';
import { Icon } from '../Icon';
import { Elem } from '../../Elem';
import { radius } from '../../theme/tokens';

// Why a load failed, in words: as given, an Error's message, or what a request's result says
const reasonOf = failed => {
	if (typeof failed === 'string') return failed;
	if (failed instanceof Error) return failed.message;

	return failureReason(failed);
};

/**
 * What a list or view shows when it has nothing in it: an icon, a title, a line saying why or what to do, and
 * optionally the button that does it.
 * @param {object} [options={}] - EmptyState configuration
 * @param {string} [options.icon] - A Font Awesome icon name
 * @param {string} [options.title] - The headline, e.g. 'No fields yet'
 * @param {string} [options.message] - A line under it
 * @param {object|Component} [options.action] - Button options ({ textContent, onPointerPress }) or a Component
 * @param {boolean} [options.loading] - Show a turning ring in place of the icon, while what would fill the view is on its way
 * @param {('ring'|'augmented')} [options.loader='ring'] - What loading shows: a turning ring, or a cut-corner frame whose
 *   deepest cut travels round it, drawn by augmented-ui (the app loads augmented-ui's stylesheet; without it nothing shows)
 * @param {number} [options.progress] - How far a long load has come, from 0 to 1, shown as a bar under the message
 * @param {object|Error|string} [options.failed] - What failed to load: a request's result, an Error or the reason in
 *   words. While it's set the view says so (a warning icon, the title or "That didn't load", the reason as the message)
 *   in place of its other parts, and clearing it brings them back
 * @param {Function} [options.retry] - Tried again from a "Try again" button while the view shows a failure
 * @param {...(Component|HTMLElement|string)} children - Appended below the rest
 * @returns {EmptyState} EmptyState component instance
 * @example new EmptyState({ icon: 'seedling', title: 'No fields yet', message: 'Draw one on the map.' })
 * @example new EmptyState({ loading: true })
 * @example new EmptyState({ loading: true, loader: 'augmented' })
 * @example new EmptyState({ failed: result, retry: () => this.load() })
 */
class EmptyState extends styled(
	Component,
	({ colors, fontSize, space }) => `
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: ${space.sm};
		flex: 1;
		padding: 40px ${space.lg};
		text-align: center;
		color: ${colors.muted};

		/* A part with nothing to show takes no room, whatever display an app's styling gives it */
		& > [hidden] {
			display: none !important;
		}

		& > .icon {
			font-size: 40px;
			opacity: 0.7;
		}

		/* Drawn, not a glyph: a font glyph turns about its text box, which is not its own center, and wobbles */
		& > .spinner {
			box-sizing: border-box;
			width: 40px;
			height: 40px;
			border-radius: 50%;
			background:
				conic-gradient(transparent 25%, var(--vbc-loader-color, ${colors.light(colors.info)})),
				${colors.alpha(colors.white, 0.12)};
			mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px));
			animation: empty-state-spin 0.9s linear infinite;
		}

		@keyframes empty-state-spin {
			to {
				transform: rotate(1turn);
			}
		}

		/* Registered so the cuts interpolate; augmented-ui's own --aug-* stay unregistered, or every frame in the app
		   would lose its default corner size */
		@property --empty-state-cut-tl {
			syntax: '<length>';
			inherits: false;
			initial-value: 4px;
		}

		@property --empty-state-cut-tr {
			syntax: '<length>';
			inherits: false;
			initial-value: 4px;
		}

		@property --empty-state-cut-br {
			syntax: '<length>';
			inherits: false;
			initial-value: 4px;
		}

		@property --empty-state-cut-bl {
			syntax: '<length>';
			inherits: false;
			initial-value: 4px;
		}

		& > .spinner.augmented {
			border-radius: 0;
			background: ${colors.alpha(colors.light(colors.info), 0.12)};
			mask: none;
			--aug-tl1: var(--empty-state-cut-tl);
			--aug-tr1: var(--empty-state-cut-tr);
			--aug-br1: var(--empty-state-cut-br);
			--aug-bl1: var(--empty-state-cut-bl);
			--aug-border-all: 2px;
			--aug-border-bg: var(--vbc-loader-color, ${colors.light(colors.info)});
			animation: empty-state-cut 1.6s ease-in-out infinite;
		}

		/* The deep cut goes round clockwise, one corner a beat, while the frame itself stays still */
		@keyframes empty-state-cut {
			0%,
			100% {
				--empty-state-cut-tl: 16px;
				--empty-state-cut-tr: 4px;
				--empty-state-cut-br: 4px;
				--empty-state-cut-bl: 4px;
			}

			25% {
				--empty-state-cut-tl: 4px;
				--empty-state-cut-tr: 16px;
				--empty-state-cut-br: 4px;
				--empty-state-cut-bl: 4px;
			}

			50% {
				--empty-state-cut-tl: 4px;
				--empty-state-cut-tr: 4px;
				--empty-state-cut-br: 16px;
				--empty-state-cut-bl: 4px;
			}

			75% {
				--empty-state-cut-tl: 4px;
				--empty-state-cut-tr: 4px;
				--empty-state-cut-br: 4px;
				--empty-state-cut-bl: 16px;
			}
		}

		& > .title {
			font-size: ${fontSize.lg};
			font-weight: 600;
			color: ${colors.white};
		}

		& > .message {
			max-width: 36em;
		}

		& > .action {
			margin-top: ${space.sm};
		}

		& > .progress {
			appearance: none;
			width: min(320px, 100%);
			height: 6px;
			margin-top: ${space.sm};
			border: none;
			border-radius: ${radius.pill};
			overflow: hidden;
			background: ${colors.alpha(colors.white, 0.12)};

			&::-webkit-progress-bar {
				background: transparent;
			}

			&::-webkit-progress-value {
				background: var(--vbc-loader-color, ${colors.light(colors.info)});
				transition: width 0.2s ease-out;
			}

			&::-moz-progress-bar {
				background: var(--vbc-loader-color, ${colors.light(colors.info)});
			}
		}

		& > :empty:not(.icon, .spinner, .progress) {
			display: none;
		}
	`,
) {
	static schema = {
		icon: {
			set() {
				this._showIcon();
			},
		},
		loading: {
			set(value) {
				this.toggleClass('loading', !!value);
				this._showIcon();
			},
		},
		loader: {
			default: 'ring',
			enum: ['ring', 'augmented'],
			set(value) {
				const augmented = value === 'augmented';

				this._spinner.toggleClass('augmented', augmented);

				if (augmented) this._spinner.elem.dataset.augmentedUi = 'tl-clip tr-clip br-clip bl-clip border';
				else delete this._spinner.elem.dataset.augmentedUi;
			},
		},
		progress: {
			set() {
				this._showProgress();
			},
		},
		title: {
			set(value) {
				this._title.options.textContent = this.options.failed ? value || EmptyState.failedTitle : (value ?? '');
				this._showProgress();
			},
		},
		message: {
			set(value) {
				if (!this.options.failed) this._message.options.textContent = value ?? '';
			},
		},
		failed: {
			set() {
				this._showFailure();
			},
		},
		retry: {
			set() {
				if (this.options.failed) this._showFailure();
			},
		},
		action: {
			set(value) {
				if (this.options.failed) return;

				this._action?.elem.remove();
				this._action = null;

				if (!value) return;

				this._action = value instanceof Component ? value : new Button(value);
				this._action.addClass('action');
				this.elem.insertBefore(this._action.elem, this._progress.elem.nextSibling);
			},
		},
	};

	build() {
		this._icon = new Icon({ addClass: 'icon', appendTo: this });
		this._icon.elem.hidden = true;
		this._spinner = new Elem({ addClass: 'spinner', appendTo: this });
		this._spinner.elem.hidden = true;
		this._title = new Component({ addClass: 'title', appendTo: this });
		this._message = new Component({ addClass: 'message', appendTo: this });
		this._progress = new Elem({ tag: 'progress', addClass: 'progress', appendTo: this });
		this._progress.elem.max = 1;
		this._progress.elem.hidden = true;
		this._action = null;
	}

	_showProgress() {
		const { progress, title } = this.options;
		const bar = this._progress.elem;

		bar.hidden = typeof progress !== 'number' || Number.isNaN(progress);
		bar.value = Math.min(Math.max(progress || 0, 0), 1);
		bar.setAttribute('aria-label', title || 'Loading');
	}

	_showIcon() {
		const { loading, icon, failed } = this.options;

		this._spinner.elem.hidden = !loading || !!failed;
		this._icon.options.icon = failed ? 'triangle-exclamation' : (icon ?? '');
		this._icon.elem.hidden = failed ? false : loading || !icon;
	}

	// A failure stands in for the view's own icon, message and action while it's set; cleared, they're shown again
	_showFailure() {
		const { failed, retry, title } = this.options;

		this.toggleClass('failed', !!failed);
		this._showIcon();
		this._title.options.textContent = failed ? title || EmptyState.failedTitle : (title ?? '');

		if (!failed) {
			this._message.options.textContent = this.options.message ?? '';
			this._setOption('action', this.options.action);

			return;
		}

		this._message.options.textContent = reasonOf(failed);
		this._action?.elem.remove();
		this._action = retry
			? new Button({ textContent: 'Try again', icon: 'rotate-right', onPointerPress: () => retry() })
			: null;

		if (this._action) {
			this._action.addClass('action');
			this.elem.insertBefore(this._action.elem, this._progress.elem.nextSibling);
		}
	}

	static failedTitle = "That didn't load";
}

export default EmptyState;
