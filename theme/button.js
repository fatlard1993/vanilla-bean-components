import focusRing from './focus';
import { duration, radius, space } from './tokens';

export default theme => {
	const { colors, fonts } = theme;

	return `
	display: inline-block;
	/* 32px tall at the page's size, from the line and the padding; a button with smaller text is smaller */
	line-height: 1.25;
	padding: var(--vbc-button-padding, ${space.sm} ${space.md});
	margin: 0;
	box-sizing: border-box;
	text-decoration: none;
	color: ${colors.mostReadable(colors.action, [colors.white, colors.black])};
	background-color: ${colors.action};
	border: none;
	border-radius: var(--vbc-button-radius, ${radius.md});
	font-weight: var(--vbc-button-weight, normal);
	box-shadow: var(--vbc-button-shadow, none);
	text-align: center;
	position: relative;
	white-space: nowrap;
	text-overflow: ellipsis;
	overflow: visible;
	cursor: pointer;
	touch-action: manipulation;
	transition: filter ${duration.fast}, background-color ${duration.fast}, color ${duration.fast};

	/* Lighter and darker by filter, so a button given a color of its own still answers the pointer */
	&:hover, &:focus-visible {
		filter: brightness(1.15);
	}

	&:focus-visible {
		${focusRing(theme)}
	}

	&:active {
		filter: brightness(0.88);
	}

	/* Selected, or latched down: filled in the selected role */
	&.selected, &.active, &.pressed, &[aria-pressed='true'] {
		background-color: ${colors.selected};
		color: ${colors.mostReadable(colors.selected, [colors.white, colors.black])};
	}

	/* Pressed once, waiting for the second press that acts: the danger role, and what a second press does above it */
	&.armed {
		background-color: ${colors.danger};
		color: ${colors.mostReadable(colors.danger, [colors.white, colors.black])};
	}

	&.armed[data-confirm]::after {
		content: attr(data-confirm);
		position: absolute;
		bottom: calc(100% + ${space.xs});
		left: 0;
		right: 0;
		width: max-content;
		margin: 0 auto;
		padding: ${space.xs} ${space.sm};
		border-radius: ${radius.sm};
		background: ${colors.surface};
		color: ${colors.white};
		font-size: 0.875em;
		white-space: nowrap;
		pointer-events: none;
	}

	&.disabled, &:disabled {
		background-color: ${colors.dark(colors.gray)};
		color: ${colors.alpha(colors.white, 0.6)};
		cursor: no-drop;
		filter: none;
	}

	&:before {
		${fonts.fontAwesomeSolid};

		position: relative;
		pointer-events: none;
		padding: 0 ${space.sm} 0 0;
	}

	/*
	 * An animated glyph turns about the center of its own box; even padding keeps it centered, and the same total
	 * width means starting an animation never shifts the label beside it.
	 */
	&[class*='icon-animation-']:before {
		padding: 0 ${space.xs};
	}

	&:empty, &.icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		padding: 0;

		&:before {
			padding: 0;
		}
	}
`;
};

/**
 * The raised look: a bevel that sinks as it's pressed. Button's variant 'raised', over the default's colors and shape,
 * selected and latched states included.
 * @returns {string} CSS
 */
export const raised = () => `
	padding: 4px 6px 6px 6px;
	border-radius: 0;
	filter: none;

	&:before {
		padding: 0 6px 0 3px;
	}

	&[class*='icon-animation-']:before {
		padding: 0 4.5px;
	}

	&:empty, &.icon {
		padding: 3px 0 8px 0;
	}

	&:after {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background-image: linear-gradient(to right, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.1) 0.05em, rgba(0, 0, 0, 0) 0.08em),
			linear-gradient(to left, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.2) 0.08em, rgba(0, 0, 0, 0) 0.16em),
			linear-gradient(to bottom, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.1) 0.05em, rgba(0, 0, 0, 0) 0.08em),
			linear-gradient(to top, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.2) 0.2em, rgba(0, 0, 0, 0) 0.25em);
		pointer-events: none;
	}

	/*
	 * The nudge is a translate rather than top: it moves what's painted without moving the box, so a button placed by
	 * bottom stays under the finger for the whole press instead of jumping, and no click lands on what was behind it.
	 */
	&:hover, &:focus {
		filter: none;
		translate: 0 -1px;

		&:after {
			background-image: linear-gradient(
					to right,
					rgba(0, 0, 0, 0.3),
					rgba(0, 0, 0, 0.1) 0.05em,
					rgba(0, 0, 0, 0) 0.08em
				),
				linear-gradient(to left, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.2) 0.08em, rgba(0, 0, 0, 0) 0.16em),
				linear-gradient(to bottom, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.1) 0.05em, rgba(0, 0, 0, 0) 0.08em),
				linear-gradient(to top, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.2) 0.24em, rgba(0, 0, 0, 0) 0.28em);
		}
	}

	&:active,
	&.active,
	&.pressed,
	&.disabled,
	&:disabled {
		filter: none;
		translate: 0 1px;

		&:before {
			top: 1px;
		}

		&:after {
			background-image: linear-gradient(
					to right,
					rgba(0, 0, 0, 0.5),
					rgba(0, 0, 0, 0.3) 0.05em,
					rgba(0, 0, 0, 0.2) 0.08em
				),
				linear-gradient(to left, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.2) 0.08em, rgba(0, 0, 0, 0) 0.16em),
				linear-gradient(to bottom, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.1) 0.05em, rgba(0, 0, 0, 0) 0.08em),
				linear-gradient(to top, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.2) 0.08em, rgba(0, 0, 0, 0) 0.16em);
		}
	}

	&.pressed {
		box-shadow: 0 0 7px 3px rgba(0, 0, 0, 40%), inset 0 0 7px 3px rgba(0, 0, 0, 40%);
	}
`;
