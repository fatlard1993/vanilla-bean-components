# theme

Design tokens: colors, fonts, and component base styles, passed to every `styled()` call and available for direct use.

## The Default Aesthetic

VBC ships with an intentional design language: dark backgrounds, a monospace typographic voice, and a quiet surface. Controls are flat and filled, fields are translucent with a hairline border, headings are plain white, and cards lift off the page by a shade. This is a position, not a placeholder. It's the look the apps built on VBC each arrived at on their own, drawn back into the library.

The earlier, louder look is still there where it carries meaning: a Button with `variant: 'raised'` has the bevel that sinks as it's pressed (the on-screen Keyboard's keys use it), and rendered markdown marked with the `vbc-markdown` class keeps green headings with their `#` level markers.

That said, the theme system is layered. You can work at any layer depending on how much you want to change.

## Customizing the Theme

### Layer 1: Per-instance styles

For one-off overrides on a specific component instance, pass `styles` as an option:

```js
// Object form - applied as inline styles
new Button({ styles: { backgroundColor: '#your-brand', borderRadius: '4px' } });

// Function form - receives theme, generates scoped CSS
new Dialog({
	styles: ({ colors }) => `
        border-color: ${colors.purple};
        & .header { color: ${colors.purple}; }
    `,
});
```

### Layer 2: Per-class overrides with `styled()`

To apply a consistent override across all instances of a component type, create a styled subclass. The style function receives the VBC theme. Ignore it and use your own tokens if you prefer:

```js
import { styled, Button } from '@vanilla-bean/components';

const MY_BRAND = '#3d7aed';

const BrandButton = styled(
	Button,
	() => `
    background: ${MY_BRAND};
    border: none;
    border-radius: 4px;
    color: white;

    &:hover { background: #2f62c4; }
`,
);

// BrandButton inherits all Button behavior; only the appearance changes
new BrandButton({ textContent: 'Save', onPointerPress: handleSave });
```

This pattern applies to any component, including the named shorthand:

```js
const BrandDialog = styled.Dialog`
	border-color: ${() => MY_BRAND};
	background: #1a1a2e;
`;
```

### Layer 3: Override theme tokens globally

The theme singleton is imported once and shared across all `styled()` calls. Mutate it before your components initialize and every component that uses that token picks up the change:

```js
import { theme } from '@vanilla-bean/components';
import { TinyColor } from '@ctrl/tinycolor';

// Give the library's accent role a color of its own (see Roles below); assigning a hue, colors.teal, recolors
// everything drawn from that hue instead
theme.colors.accent = new TinyColor('#3d7aed');

// Then import and use components as normal - they'll use your accent
import { Button, Dialog } from '@vanilla-bean/components';
```

Mutate as many tokens as your design system requires. Because colors are plain properties on the object, this is straightforward JavaScript.

### Layer 4: Skip the theme system entirely

`styled()` is optional. Every component works without it. If you want to use your own CSS pipeline (CSS modules, Tailwind, a design token library), just don't call `styled()`. Write plain CSS that targets the component's tag or a class you add:

```js
// Add your own class; target it in your stylesheet
new Button({ addClass: 'my-button', textContent: 'Save' });
```

```css
/* your-styles.css */
.my-button {
	background: var(--brand-primary);
	border-radius: var(--radius-md);
}
```

Or inject scoped styles directly via `appendStyles`:

```js
import { appendStyles } from '@vanilla-bean/components';

appendStyles(
	`
    .my-button { background: #3d7aed; border-radius: 4px; }
`,
	'my-button-styles',
);
```

The four layers compose freely. Per-instance `styles` always take precedence over class-level `styled()` CSS. Both are scoped and don't leak.

## Quick Start

### Basic Color Usage

Access colors directly or use within styled components:

```js
import { theme } from '@vanilla-bean/components';

// Direct color access
const primaryColor = theme.colors.blue;
console.log(primaryColor.toHexString()); // "#3475b2"

// With styled components
const StyledButton = styled.Button`
	background: ${({ colors }) => colors.blue};
	color: ${({ colors }) => colors.mostReadable(colors.blue, [colors.white, colors.black])};

	&:hover {
		background: ${({ colors }) => colors.darker(colors.blue)};
	}
`;
```

### Font Integration

Apply typography and iconography:

```js
// Typography in styled components (styled.X shortcuts exist for the library's components; a bare tag takes the long form)
const CodeBlock = styled(
	Component,
	({ fonts }) => `
	${fonts.code}
	${fonts.kodeMono}

  &.language-javascript {
		font-palette: --vbc-javascript-theme;
	}
`;

// Icons with Font Awesome
const IconButton = styled.Button`
	&:before {
		${({ fonts }) => fonts.fontAwesomeSolid}
		content: "\\f015"; /* Home icon */
		margin-right: 8px;
	}
`;
```

### Component Base Styles

Extend pre-built component styles:

```js
// Apply base button styles with customization
const CustomButton = styled.Button`
	${({ button }) => button}
	background: ${({ colors }) => colors.purple};
	border-radius: 8px;
`;

// Mix multiple base styles
const FormCard = styled.Component`
	background: ${({ colors }) => colors.darker(colors.gray)};
	border: 1px solid ${({ colors }) => colors.darkest(colors.gray)};
	padding: 24px;
	border-radius: 6px;

	input,
	select,
	textarea {
		${({ input }) => input}
	}
`;
```

### Theme Integration

Use theme in Component options:

```js
new Component({
	styles: ({ colors, fonts }) => ({
		color: colors.mostReadable(colors.blue, [colors.white, colors.black]),
		...fonts.kodeMono,
		background: colors.lighter(colors.gray),
		padding: '16px',
		borderRadius: '4px',
	}),
});
```

## Color System

### Base Colors

9 carefully chosen base colors for comprehensive UI design:

```js
const { colors } = theme;

// Every hue sits at the same saturation and lightness (hsl(h, 55%, 45%)), so they read as one set
colors.blue; // #3475b2 - Primary actions, links
colors.green; // #94b234 - Success states, positive actions
colors.red; // #b23436 - Errors, destructive actions
colors.orange; // #b27134 - Alerts, secondary warnings
colors.purple; // #5134b2 - Special features
colors.teal; // #34b290 - The library's own accent: the edge of what floats over the page
colors.yellow; // #b29034 - Selected, checked and pressed
colors.pink; // #b23494 - Creative, playful elements
colors.gray; // #737373 - Text, borders, backgrounds
```

### Lightness Variations

8 systematic lightness modifiers for consistent color relationships:

```js
// Light variations (for backgrounds, subtle elements)
colors.whiteish(color); // 45% lighter - Near white variants
colors.lightest(color); // 40% lighter - Very light backgrounds
colors.lighter(color); // 27% lighter - Light backgrounds
colors.light(color); // 17% lighter - Subtle highlights

// Dark variations (for text, emphasis)
colors.dark(color); // 15% darker - Subtle emphasis
colors.darker(color); // 25% darker - Strong emphasis
colors.darkest(color); // 30% darker - Maximum contrast
colors.blackish(color); // 35% darker - Near black variants
```

**Usage examples:**

```js
// Create color hierarchies
const buttonStyles = ({ colors }) => `
  background: ${colors.blue};
  border: 1px solid ${colors.darker(colors.blue)};
  color: ${colors.lightest(colors.blue)};

  &:hover {
    background: ${colors.light(colors.blue)};
  }

  &:active {
    background: ${colors.dark(colors.blue)};
  }
`;

// Semantic color mapping
const statusColors = {
	success: colors.green,
	successBg: colors.lightest(colors.green),
	warning: colors.orange,
	warningBg: colors.lightest(colors.orange),
	error: colors.red,
	errorBg: colors.lightest(colors.red),
};
```

### Utility Colors & Accessibility

Special utility colors and WCAG compliance helpers:

```js
// Utility colors
colors.white; // Near-white derived from gray (gray lightened 45%) - text on dark backgrounds
colors.black; // Near-black derived from gray (gray darkened 35%) - backgrounds, text on light surfaces
colors.superWhite; // #ffffff - pure white constant, independent of gray
colors.vantablack; // #000000 - pure black constant, independent of gray

// The "focused/selected/checked/pressed" role (the focus ring, ::selection, a chosen tab or chip, checked controls,
// latched buttons, scrollbar thumbs). Follows colors.yellow unless assigned its own color, as every role can be:
colors.selected;
theme.colors.selected = new TinyColor('#3d7aed'); // decouple from yellow

// Accessibility functions
colors.mostReadable(baseColor, [colors.white, colors.black]);
// Returns the highest contrast color for optimal readability
```

**Accessibility examples:**

```js
// Ensure accessible text contrast
const accessibleCard = ({ colors }) => {
	const bg = colors.darker(colors.gray);
	const textColor = colors.mostReadable(bg, [colors.white, colors.black]);

	return `
    background: ${bg};
    color: ${textColor};
  `;
};
```

## Typography & Fonts

### Primary Typography

Complete typography system with specialized fonts:

```js
// Interface typography
fonts.kodeMono; // Kode Mono Variable - Primary interface font
// Includes: font-family, font-weight variations, font-feature-settings

// Code and syntax highlighting
fonts.code; // FontWithASyntaxHighlighter + syntax highlighting setup
// Includes: monospace font, syntax color palettes, ligatures
```

**Font usage:**

```js
// Interface elements
const UIComponent = styled.Component`
	${({ fonts }) => fonts.kodeMono}
	font-weight: 400;
	font-size: 14px;
`;

// Code blocks with syntax highlighting
const CodeEditor = styled(
	Component,
	({ fonts }) => `
	${fonts.code}

	&.language-javascript {
		font-palette: --vbc-javascript-theme;
	}

	&.language-css {
		font-palette: --vbc-css-theme;
	}

	&.language-html {
		font-palette: --vbc-html-theme;
	}
`;
```

### Icon System

Complete Font Awesome 7 integration:

```js
// Base icon setup
fonts.fontAwesome; // Base Font Awesome styles and setup

// Icon weight variations
fonts.fontAwesomeSolid; // Solid icons (font-weight: 600)
fonts.fontAwesomeBrands; // Brand icons (font-weight: normal)
```

**Icon examples:**

```js
// Basic icons
const HomeButton = styled.Button`
	&:before {
		${({ fonts }) => fonts.fontAwesomeSolid}
		content: "\\f015"; /* Home icon */
		margin-right: 8px;
	}
`;

// Brand icons
const SocialLink = styled.Link`
	&:before {
		${({ fonts }) => fonts.fontAwesomeBrands}
		content: "\\f09b"; /* GitHub icon */
	}
`;

// Complex icon layouts
const IconGrid = styled.Component`
	.icon {
		${({ fonts }) => fonts.fontAwesome}

		&.solid {
			${({ fonts }) => fonts.fontAwesomeSolid}
		}

		&.brand {
			${({ fonts }) => fonts.fontAwesomeBrands}
		}
	}
`;
```

### Syntax Highlighting Themes

Built-in color palettes for code syntax highlighting:

```css
/* Available CSS custom properties */
--vbc-javascript-theme  /* JavaScript syntax colors */
--vbc-html-theme       /* HTML/markup syntax colors */
--vbc-css-theme        /* CSS syntax colors */
```

## Steps

`theme.space`, `theme.radius` and `theme.media` are the steps the library's own components use, so an app's own pieces line up with them:

| Token | Values |
| --- | --- |
| `theme.space` | `xs` 3px, `sm` 6px, `md` 12px, `lg` 18px, `xl` 24px |
| `theme.radius` | `sm` 4px (fields), `md` 6px (buttons, cards), `lg` 8px, `pill` 999px (chips) |
| `theme.media` | `phone` `(max-width: 767px)`, `wide` `(min-width: 768px)`, `sideways` (a phone on its side: landscape and at most 520px tall), `short` (`phone` or `sideways`: too small to stack a layout), `touch` `(pointer: coarse)`, for `@media` |
| `theme.fontSize` | `xs` 0.75em (counts, details, section labels), `sm` 0.875em (chips, tags, small headers), `md` 1em, `lg` 1.125em (a bar's heading, h3), `xl` 1.25em (h2), `xxl` 1.5em (h1) |
| `theme.duration` | `fast` 0.15s (hover, press), `base` 0.3s (opening), `slow` 0.6s (what eases in behind) |
| `theme.elevation` | `sm` under a popover, menu or toast; `lg` under a dialog or sheet (box-shadow values) |

```js
const Panel = styled.Component`
	padding: ${({ space }) => space.md};
	border-radius: ${({ radius }) => radius.md};

	@media ${({ media }) => media.phone} {
		padding: ${({ space }) => space.sm};
	}
`;
```

Sizes, times and shadows come in steps too, and the page stills every transition and animation, once and for everything, when the system asks for reduced motion.

## Roles

Colors also have names for their jobs. Reach for the job's name before the hue's, so a status reads the same in every app:

| Role | Drawn from | For |
| --- | --- | --- |
| `selected` | yellow | Focused, selected, checked and pressed: the focus ring, a chosen tab or chip, a checked box, a latched button |
| `surface` | gray, darker | Anything that floats over the page: a dialog, popover, menu, sheet, toast or top bar |
| `raised` | white at 0.05 | The lift of a card, or a group of fields, off whatever it sits on |
| `overlay` | black at 0.6 | The backdrop behind a dialog or context menu |
| `action` | blue | A button's fill; its text is whichever of white and black reads on it |
| `link`, `visited` | blue, light; purple, light | A link's text, and a visited link's |
| `accent` | teal | The library's own accent: a tag's outline, a collapsible group's border |
| `edge` | accent, light, at 0.6 | The edge of whatever floats over the page |
| `success`, `info`, `warning`, `danger` | green, blue, yellow, red | Status: Notify, Dialog's variants, quoted notes, a field's errors |
| `muted` | gray, light | Secondary text: meta lines, counts, hints, section labels |
| `border` | white at 0.12 | A hairline between things on the page |

Each follows its hues until it's given a color of its own, and assigning `undefined` hands it back. Assign before the page loads, when the components' styles are first drawn:

```js
theme.colors.danger = new TinyColor('#e5484d');
theme.colors.selected = new TinyColor('#3d7aed'); // focus rings and selections go blue
theme.colors.action = new TinyColor('#f3f0e7'); // paper buttons, their text turning dark to read on it
```

## Font roles

Fonts have job names too, in `theme.fonts.family`. Each is a CSS font-family list, following today's font until an app gives it one of its own, and assigning `undefined` hands it back. Assign before the page loads:

| Role | Default | For |
| --- | --- | --- |
| `body` | Kode Mono | The page's text |
| `code` | the system's monospace | Code as plain text: a textarea of markdown, a token, an ear tag. `fonts.code` is the whole code look (padding, colors), set in the syntax-highlighting font with this family behind it |
| `display` | `body` | Headings, and type set apart from the text: a game's title font. Headings take it once it's assigned |

```js
theme.fonts.family.display = "'Press Start 2P', monospace"; // headings, and anything styled with fonts.family.display
const Token = styled(Elem, ({ fonts }) => `font-family: ${fonts.family.code};`);
```

## A light page

The page is light text on a dark ground until it's told otherwise: `colors.white` is the page's text and `colors.black` its ground, and either takes a color of its own (assigning `undefined` hands it back). Everything drawn in them follows: the page, hairlines and lifts drawn in white, text that reads on a fill. `colors.color()` makes a theme color from any CSS color, frozen as the library's own are. The page's own `html` and `body` rules weigh nothing, so an app's `body` rule wins wherever it's written:

```js
theme.colors.white = '#26283b'; // ink
theme.colors.black = '#fbf6ea'; // paper
theme.colors.surface = theme.colors.color('#fffdf7');
```

## Hooks

A few looks an app restyles often are custom properties, set on `:root` (or any ancestor), so restyling them needs no selector into a component's parts, whose class names don't survive a production build:

| Property               | Default             | For                                                  |
| ---------------------- | ------------------- | ---------------------------------------------------- |
| `--vbc-button-radius`  | `radius.md`         | A button's corners                                   |
| `--vbc-button-padding` | `space.sm space.md` | A button's padding                                   |
| `--vbc-button-weight`  | `normal`            | A button's font weight                               |
| `--vbc-button-shadow`  | `none`              | A button's shadow                                    |
| `--vbc-heading-color`  | inherited           | A Toolbar's heading                                  |
| `--vbc-loader-color`   | `info`, light       | EmptyState's ring, cut-corner frame and progress bar |

```css
:root {
	--vbc-button-radius: 255px 18px 225px 18px / 18px 225px 18px 255px;
	--vbc-button-weight: 700;
	--vbc-heading-color: #ffc93c;
}
```

## Focus

Everything that takes keyboard focus shows one ring: a 2px line in the `selected` role, 2px outside the control, on `:focus-visible` only. The page gives it to any focused element at no specificity, and `theme.focusRing(offset)` hands out the same declarations for your own controls; a negative offset draws it inside something that clips:

```js
const Swatch = styled.Component`
	&:focus-visible {
		${({ focusRing }) => focusRing()}
	}
`;
```

## Safe Areas

`theme.safeArea` holds the screen insets a phone keeps for itself (a notch, rounded corners, the home indicator) as CSS lengths: `top`, `right`, `bottom` and `left`, each `env(safe-area-inset-*, 0px)`. They are `0px` on screens without them, and only take a value once the page lets content reach under them, in `index.html`:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

Then pad whatever sits at an edge:

```js
const BottomNav = styled.Component`
	position: fixed;
	bottom: 0;
	padding-bottom: calc(8px + ${({ safeArea }) => safeArea.bottom});
`;
```

## Component Styles

### Pre-Built Component Styles

Complete styling for standard UI elements:

```js
theme.button; // A Button's base look
theme.input; // Form input styling with validation states
theme.page; // Always-on page base and the library components' looks
theme.elements; // Bare-element styles; Page's themeElements turns them off
```

**Component style usage:**

```js
// Apply input styling with custom validation
const ValidatedInput = styled.Input`
	${({ input }) => input}

	&.error {
		border-color: ${({ colors }) => colors.danger};
		background: ${({ colors }) => colors.alpha(colors.danger, 0.2)};
	}

	&.success {
		border-color: ${({ colors }) => colors.success};
	}
`;
```

### Global Page Styling

The theme's page-wide CSS comes in two parts:

- **`theme.page`** is always on: the html and body base, the font, selection, scrollbars, highlighted code, and the looks of the library's own components. Those looks hang on classes at no specificity (`:where(.vbc-button)`, `:where(.vbc-input)`, `:where(.vbc-table)`, the typed `.vbc-input[type='number']` and `[type='checkbox']`, and the Button variants `flat`, `chip` and `raised`), so a rule an app writes always wins. Rendered markdown given the `vbc-markdown` class gets green headings with their level markers, and its tables scroll sideways inside themselves on a narrow screen.
- **`theme.elements`** styles bare elements wherever they appear: headings, links, code, `input`/`select`/`textarea`, checkboxes, `button`, `kbd` (as a key cap), tables and blockquotes.

An app that styles its own elements turns `theme.elements` off with Page's `themeElements: false`. The library's components keep their look either way. To keep the element styles inside one container, such as rendered markdown, give it the `vbc-elements` class:

```js
new Page({ themeElements: false });

// Bare elements inside get the theme's look, and headings their markdown markers; elsewhere they are the app's
new Component({ addClass: ['vbc-elements', 'vbc-markdown'], innerHTML: renderedMarkdown });
```

## API Reference

### Theme Object Structure

```typescript
interface Theme {
	colors: ColorSystem;
	fonts: FontSystem;
	safeArea: { top: string; right: string; bottom: string; left: string };
	space: { xs: string; sm: string; md: string; lg: string; xl: string };
	radius: { sm: string; md: string; lg: string; pill: string };
	media: { phone: string; wide: string; touch: string };
	fontSize: { xs: string; sm: string; md: string; lg: string; xl: string; xxl: string };
	duration: { fast: string; base: string; slow: string };
	elevation: { sm: string; lg: string };
	focusRing(offset?: string): string;

	// Component base styles (CSS strings)
	button: string;
	input: string;
	page: string;
	elements: string;
}
```

### ColorSystem Interface

```typescript
interface ColorSystem {
	// Base colors (TinyColor instances)
	orange: TinyColor;
	gray: TinyColor;
	yellow: TinyColor;
	green: TinyColor;
	teal: TinyColor;
	blue: TinyColor;
	purple: TinyColor;
	pink: TinyColor;
	red: TinyColor;

	// Utility colors
	white: TinyColor;
	black: TinyColor;
	superWhite: TinyColor;
	vantablack: TinyColor;

	// Roles, each settable
	selected: TinyColor;
	surface: TinyColor;
	raised: TinyColor;
	overlay: TinyColor;
	action: TinyColor;
	link: TinyColor;
	visited: TinyColor;
	accent: TinyColor;
	edge: TinyColor;
	success: TinyColor;
	info: TinyColor;
	warning: TinyColor;
	danger: TinyColor;
	muted: TinyColor;
	border: TinyColor;

	// Lightness modifiers
	whiteish(color: TinyColor): TinyColor;
	lightest(color: TinyColor): TinyColor;
	lighter(color: TinyColor): TinyColor;
	light(color: TinyColor): TinyColor;
	dark(color: TinyColor): TinyColor;
	darker(color: TinyColor): TinyColor;
	darkest(color: TinyColor): TinyColor;
	blackish(color: TinyColor): TinyColor;

	// Accessibility functions
	mostReadable(baseColor: TinyColor, candidates: TinyColor[]): TinyColor;
}
```

### FontSystem Interface

```typescript
interface FontSystem {
	kodeMono: string; // Primary interface font CSS
	code: string; // Code font with syntax highlighting setup
	fontAwesome: string; // Base Font Awesome styles
	fontAwesomeSolid: string; // Solid Font Awesome icons
	fontAwesomeBrands: string; // Brand Font Awesome icons
}
```
