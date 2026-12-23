// Minimal type declarations for IDE option-name recognition.
// These are a projection of the source - not a TypeScript implementation.
// VBC is plain JavaScript. These declarations exist so your IDE can suggest
// option names while you write. They do not constrain what the library can do.

// ── Theme ──────────────────────────────────────────────────────────────────────

export interface ThemeColor {
	toString(): string;
	setAlpha(alpha: number): ThemeColor;
	toRgbString(): string;
	toHexString(): string;
	[key: string]: any;
}

export interface ThemeColors {
	blue: ThemeColor;
	green: ThemeColor;
	red: ThemeColor;
	orange: ThemeColor;
	yellow: ThemeColor;
	gray: ThemeColor;
	purple: ThemeColor;
	pink: ThemeColor;
	teal: ThemeColor;
	white: ThemeColor;
	black: ThemeColor;
	// Roles: named for their job, each settable (`theme.colors.danger = myRed`), undefined hands it back to its hues
	/** Focused, selected, checked and pressed: the focus ring, a chosen tab, a checked box, a latched button */
	selected: ThemeColor;
	/** Anything that floats over the page: a dialog, popover, menu, sheet, toast or top bar */
	surface: ThemeColor;
	/** The lift of a card, or a group of fields, off whatever it sits on */
	raised: ThemeColor;
	/** The dimming behind a dialog or context menu */
	overlay: ThemeColor;
	/** A button's fill (blue); its text is whichever of white and black reads on it */
	action: ThemeColor;
	/** A link's text */
	link: ThemeColor;
	/** A visited link's text */
	visited: ThemeColor;
	/** The library's own accent (teal): a tag's outline, a collapsible group's border */
	accent: ThemeColor;
	/** The edge of whatever floats over the page, drawn from accent */
	edge: ThemeColor;
	success: ThemeColor;
	info: ThemeColor;
	warning: ThemeColor;
	danger: ThemeColor;
	/** Secondary text: meta lines, counts, hints, section labels */
	muted: ThemeColor;
	/** A hairline between things on the page */
	border: ThemeColor;
	superWhite: ThemeColor;
	vantablack: ThemeColor;
	dark(c: ThemeColor): ThemeColor;
	darker(c: ThemeColor): ThemeColor;
	darkest(c: ThemeColor): ThemeColor;
	light(c: ThemeColor): ThemeColor;
	lighter(c: ThemeColor): ThemeColor;
	lightest(c: ThemeColor): ThemeColor;
	blackish(c: ThemeColor): ThemeColor;
	whiteish(c: ThemeColor): ThemeColor;
	mostReadable(base: ThemeColor, candidates: ThemeColor[]): ThemeColor;
}

export interface Theme {
	colors: ThemeColors;
	fonts: {
		/** Font families by job, each assignable before the page loads; undefined hands one back */
		family: {
			/** The page's text */
			body: string;
			/** Code as plain text (the system's monospace), without the code look `code` carries */
			code: string;
			/** Headings and type set apart; follows body until given its own */
			display: string;
			readonly hasDisplay: boolean;
		};
		kodeMono: string;
		code: string;
		fontAwesome: string;
		fontAwesomeSolid: string;
		fontAwesomeBrands: string;
	};
	/** Screen insets a phone keeps for itself, as env() lengths, 0px elsewhere */
	safeArea: { top: string; right: string; bottom: string; left: string };
	space: { xs: string; sm: string; md: string; lg: string; xl: string };
	radius: { sm: string; md: string; lg: string; pill: string };
	media: { phone: string; wide: string; touch: string };
	/** The type scale, in em of the surrounding text */
	fontSize: { xs: string; sm: string; md: string; lg: string; xl: string; xxl: string };
	/** Shadows: sm under a popover, menu or toast, lg under a dialog or sheet */
	elevation: { sm: string; lg: string };
	duration: { fast: string; base: string; slow: string };
	/** The focus ring's declarations, for under :focus-visible; a negative offset draws it inside */
	focusRing(offset?: string): string;
	/** A Button's base look */
	button: string;
	input: string;
	page: string;
	/** Styles for bare elements; Page's themeElements: false turns them off */
	elements: string;
}

export declare const theme: Theme;

// ── Oxject ───────────────────────────────────────────────────────────────────

import type {
	OxjectInstance,
	DeriveInstance,
	DeriveOptions,
	Subscription,
	SubscriberSubscription,
} from '@vanilla-bean/oxject';
export type { OxjectInstance, DeriveInstance, DeriveOptions, Subscription, SubscriberSubscription };
export { Oxject } from '@vanilla-bean/oxject';

// ── hypertether ──────────────────────────────────────────────────────────────

import type { RequestOptions, RequestResult, Resource, ResourceOptions } from '@vanilla-bean/hypertether';
export type { RequestOptions, RequestResult, Resource, ResourceOptions };
export { GET, POST, PUT, PATCH, DELETE, resource, failureReason, resetRequest } from '@vanilla-bean/hypertether';

/** A versioned update refused because the record changed since the version it was made against */
export interface CrudConflict<T = Record<string, any>> {
	/** The stored record, from the 409's `current` */
	current: T;
	/** The body that was sent */
	changes: Partial<T> & { _v?: number };
	/** The fields sent that the stored record holds otherwise */
	fields: Array<{ key: string; ours: unknown; theirs: unknown }>;
}

export interface CrudUpdateOptions<T = Record<string, any>> extends RequestOptions<T> {
	/** Answer a conflict with the fields to send over the stored version, or nothing to leave it for the caller */
	onConflict?: (
		conflict: CrudConflict<T>,
	) => (Partial<T> | null | undefined | void) | Promise<Partial<T> | null | undefined | void>;
}

export interface CrudResource extends Omit<Resource, 'update'> {
	update: <T = Record<string, any>>(
		id: string | number,
		options?: CrudUpdateOptions<T>,
	) => Promise<RequestResult<T> & { conflict?: CrudConflict<T> }>;
}

/** The client half of crudRoutes: hypertether's `resource` for a collection crudRoutes serves, whose update comes back with a `conflict` when a versioned store refuses it */
export declare function crudResource(path: string, options?: ResourceOptions): CrudResource;

// ── Elem ───────────────────────────────────────────────────────────────────────

export interface ElemOptions {
	tag?: string;
	style?: Record<string, string | number>;
	attributes?: Record<string, string | number | boolean>;
	className?: string;
	id?: string;
	textContent?: string | number | DeriveInstance<any>;
	innerText?: string;
	innerHTML?: string;
	content?: string | Elem | HTMLElement | DeriveInstance<any> | Array<Elem | HTMLElement>;
	appendTo?: Elem | HTMLElement;
	prependTo?: Elem | HTMLElement;
	append?: Array<Elem | HTMLElement | string | null | undefined> | Elem | HTMLElement;
	prepend?: Array<Elem | HTMLElement | string> | Elem | HTMLElement;
	before?: HTMLElement;
	disabled?: boolean;
	onclick?: (event: MouseEvent) => void;
	[key: string]: any;
}

export declare class Elem extends EventTarget {
	constructor(options?: ElemOptions, ...children: Array<Elem | HTMLElement | string>);
	readonly elem: HTMLElement;
	readonly options: ElemOptions;
	readonly tag: string;
	readonly parentElem: HTMLElement | null;
	readonly parent: Elem | undefined;
	readonly children: Array<Elem>;
	setOptions(options: Partial<ElemOptions>): this;
	addClass(...classes: Array<string | string[] | null | undefined>): this;
	removeClass(...classes: Array<string | RegExp>): this;
	toggleClass(name: string, condition: boolean): this;
	hasClass(...classes: Array<string | RegExp>): boolean;
	setStyle(style: Record<string, string | number>): this;
	setAttributes(attributes: Record<string, string | number | boolean>): this;
	append(...children: Array<Elem | HTMLElement | string | null | undefined>): this;
	prepend(...children: Array<Elem | HTMLElement | string>): this;
	appendTo(parent: Elem | HTMLElement): this;
	prependTo(parent: Elem | HTMLElement): this;
	content(value: string | Elem | HTMLElement | Array<Elem | HTMLElement>): this;
	empty(): this;
	_setOption(key: string, value: any): void;
}

// ── Component ──────────────────────────────────────────────────────────────────

export interface ComponentOptions extends ElemOptions {
	autoRender?: boolean | 'onload' | 'animationFrame';
	styles?: string | ((theme: Theme) => string) | Record<string, string | number>;
	uniqueId?: string;
	// Lifecycle
	onConnected?: (this: Component) => void;
	onDisconnected?: (this: Component) => void;
	onRendered?: (this: Component) => void;
	// Pointer
	onPointerPress?: (event: PointerEvent) => void;
	/** Presses like a button from the keyboard: a tab stop, the button role, Enter and Space as a click */
	pressable?: boolean;
	onHover?: (event: PointerEvent) => void;
	onPointerOver?: (event: PointerEvent) => void;
	onPointerEnter?: (event: PointerEvent) => void;
	onPointerDown?: (event: PointerEvent) => void;
	onPointerMove?: (event: PointerEvent) => void;
	onPointerUp?: (event: PointerEvent) => void;
	onPointerLeave?: (event: PointerEvent) => void;
	onPointerCancel?: (event: PointerEvent) => void;
	onContextmenu?: (event: PointerEvent) => void;
	// Input
	onChange?: (event: { value: string | number | boolean } & Event) => void;
	onKeydown?: (event: { value: string } & KeyboardEvent) => void;
	onKeyup?: (event: { value: string } & KeyboardEvent) => void;
	onInput?: (event: { value: string } & InputEvent) => void;
	onBlur?: (event: { value: string } & FocusEvent) => void;
	onSearch?: (event: { value: string } & Event) => void;
	[key: string]: any;
}

export interface SchemaDescriptor {
	/** The value the option starts at; a getter evaluates fresh per instance */
	default?: any;
	/** Runs on render and each change; call next() to continue down the chain */
	set?: (this: Component, value: any, next: (value?: any) => void) => void;
	/** The values it takes; anything else (but null and undefined) throws */
	enum?: ReadonlyArray<any> | null;
	/** Store-only: never routed to the element */
	data?: boolean;
	/** Routed to elem.setAttribute */
	attribute?: boolean;
	/** Processed before the other options */
	priority?: boolean;
}

export declare class Component extends Elem {
	constructor(options?: ComponentOptions, ...children: Array<Elem | HTMLElement | string>);
	readonly options: ComponentOptions & Record<string, any>;
	readonly rendered: boolean;
	/**
	 * The options a component takes, one descriptor per key, collected up the class chain. `set` functions chain
	 * deepest class first; call `next(value?)` to continue to the parent's, then standard routing, or leave it uncalled
	 * to own the key. Scalars (`default`, `enum`, `data`, `attribute`, `priority`) come from the nearest class that
	 * declares them. `classEnum()` builds the descriptor for an option drawn as one class of a set.
	 *
	 * Use shorthand methods so `this` is the component instance:
	 * `static schema = { size: { default: 'small', set(value, next) { ...; next(value); } } }`
	 */
	static schema?: Record<string, SchemaDescriptor>;
	/** Custom event names usable with on()/emit() and as on* options (`onKeyDown` hears `keyDown`); unioned up the chain */
	static events?: Array<string>;
	/** A pure transform of the merged (schema defaults + user) options, run leaf-first before they are processed */
	static prepareOptions?: (options: Record<string, any>, children: Array<any>) => Record<string, any>;
	readonly uniqueId: string;
	readonly parent: Component | undefined;
	readonly children: Array<Component>;
	build(): void;
	render(): void;
	empty(): this;
	destroy(): void;
	styles(value: string | ((theme: Theme) => string) | Record<string, string | number>): void;
	/** Aborts when the component is disconnected, destroyed or rendered again */
	readonly signal: AbortSignal;
	/** The values an option takes, from the nearest schema that declares them */
	optionEnum(key: string): Array<any> | undefined;
	onPointerPress(callback: (event: PointerEvent) => void): void;
	onLongPress(callback: (event: PointerEvent) => void): void;
	/** Presses like a button from the keyboard: a tab stop, the button role, Enter and Space as a click; false undoes it */
	pressable(enabled?: boolean): void;
	onHover(callback: (event: PointerEvent) => void): void;
	addCleanup(id: string, fn: () => void): void;
	replaceCleanup(id: string, fn: () => void): void;
	replaceDestroyCleanup(id: string, fn: () => void): void;
	processCleanup(): void;
	on(options: { targetEvent: string; callback: (event: Event) => void; id?: string }): boolean;
	emit(type: string, detail?: any): void;
	ancestry(): Array<object>;
	_setOption(key: string, value: any): void;
	_standardSetOption(key: string, value: any): void;
}

// ── styled / configured ────────────────────────────────────────────────────────

export declare function styled<T extends typeof Elem>(
	Base: T,
	styles?: string | ((theme: Theme) => string) | TemplateStringsArray,
	options?: Partial<ComponentOptions>,
): T;

export declare function configured<T extends typeof Elem>(Base: T, options: Partial<ComponentOptions>): T;

// ── Calendar support ───────────────────────────────────────────────────────────

export declare class CalendarEvent {
	constructor(data: Record<string, any>);
	/** The object the event was made from, handed back with a press */
	data: Record<string, any>;
	at: Date;
	label?: string;
	notes?: string;
	color?: string;
	duration?: number;
	recurring?: boolean;
	daily?: boolean;
	whitelist: Array<string | number | Date>;
	blacklist: Array<string | number | Date>;
	weekdays: Record<string, boolean>;
	year: number;
	month: number;
	day: number;
	hour: number;
	minute: number;
	fullDate: string;
}

// ── GENERATED: Built-in components ────────────────────────────────────────────
// This section is generated by devTools/buildTypes.js - do not edit manually.
// Run `bun run build:types` to regenerate from static schema declarations and JSDoc annotations.

export interface BottomSheetOptions extends ComponentOptions {
	/** Open a moment after rendering; a number is that moment in milliseconds (default: false) */
	autoOpen?: number | boolean;
	/** Hears `close`, however the sheet closed */
	onClose?: (...args: any[]) => any;
	/** Destroy the sheet once it has closed and slid out, for a sheet made for one use; left false, it stays to open again (default: false) */
	removeOnClose?: boolean;
	/** What the sheet is, for assistive technology; without one, the first heading in its body names it */
	label?: string;
}

export declare class BottomSheet extends Component {
	constructor(options?: BottomSheetOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Content area for child components. Append children here for scrollable content. */
	readonly body: Component;
	/** Whether the sheet is open. */
	readonly isOpen: boolean;
	/** Slides the sheet into view, moves focus into it, and closes it if the page navigates away. */
	open(): void;
	/** Slides the sheet out. Announces `close` only if it was open: closing a closed sheet dismisses nothing. */
	close(): void;
}

export interface ButtonOptions extends TooltipWrapperOptions {
	/** FontAwesome icon name (without 'fa-' prefix) */
	icon?: string;
	/** Tooltip text shown on hover */
	tooltip?: string;
	/** 'flat' has no fill, for toolbars and icon buttons; 'chip' is a small outlined pill, for filters and choices; 'raised' is bevelled and sinks as it's pressed */
	variant?: 'flat' | 'chip' | 'raised';
	/** What pressing it does, drawn in that status role: 'danger' for a delete, 'success' for a confirm. A flat or chip button takes it as its text color */
	intent?: 'info' | 'success' | 'warning' | 'danger';
	/** Makes it a toggle, on (true) or off (false), announced as aria-pressed and drawn in the selected role; unset, it isn't a toggle. Pressing doesn't flip it: the app sets it from what it toggles */
	pressed?: boolean;
	/** 'small' is compact, for a row of minor actions; any variant takes it */
	size?: 'small';
	/** Pressed twice to act, for a delete or a surrender: the first press arms it (class `armed`, its label swapped for the confirm label, 'Sure?' unless given as a string or `{ label }`), and only a second press within `armedFor` milliseconds (3000) reaches onPointerPress; left alone, it disarms */
	confirm?: boolean | string | Record<string, any>;
}

export declare class Button extends TooltipWrapper {
	constructor(options?: ButtonOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface CalendarOptions extends ComponentOptions {
	/** Initial calendar view mode (default: "month") */
	view?: 'month' | 'week' | 'day';
	/** Calendar component height (default: "420px") */
	height?: string;
	/** Initial year to display, defaults to current year */
	year?: number;
	/** Initial month to display (0-11), defaults to current month */
	month?: number;
	/** Initial day to display, defaults to current day */
	day?: number;
	/** Day-of-week index (0-6, Sunday first) as returned by Date.getDay(); set from the selected date and read by the week view */
	weekday?: number;
	/** Available view modes for toolbar */
	views?: Array<string>;
	/** Whether to display time in 24-hour format in day view (default: false) */
	display24h?: boolean;
	/** Hears `dayPress`, a day pressed in the month or week view; `event.detail` is { date, target, isTitle } (isTitle when its title was pressed) */
	onDayPress?: (...args: any[]) => any;
	/** Hears `timePress`, a half hour pressed in the day view; `event.detail` is { date, target } */
	onTimePress?: (...args: any[]) => any;
	/** Hears `eventPress`, an event pressed; `event.detail` is { calendarEvent, data, target }, data being the object it was given as */
	onEventPress?: (...args: any[]) => any;
	/** Hears `newEvent` when addEvent() adds one; `event.detail` is what was added */
	onNewEvent?: (...args: any[]) => any;
	events?: Array<any>;
}

export declare class Calendar extends Component {
	constructor(options?: CalendarOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Draws one event into a day: pressable, by pointer or keyboard, announcing `eventPress` with the event. A press on an event is the event's, not also its day's. */
	renderEvent(calendarEvent: CalendarEvent, container: Component | HTMLElement): HTMLElement;
	/** Whether a date is today. */
	isToday(date: Date): boolean;
	/** Sets the calendar to display a specific date. */
	setDate(year: number, month: number, day: number, reRender?: boolean): void;
	/** Navigates the calendar to today's date and re-renders. */
	today(): void;
	/** Navigates to the previous time period based on current view (day/week/month). */
	previous(): void;
	/** Navigates to the next time period based on current view (day/week/month). */
	next(): void;
	/** Navigates to a specific day and switches to day view. */
	goToDay(position: number | Date): void;
	/** Changes the calendar view mode and updates the display. */
	setView(view: string): this;
	/** Clears the wrapper and renders the current view. */
	renderView(): void;
	/** Retrieves all events occurring on a specific date. */
	eventsAt(date: string | Date): Array<CalendarEvent>;
	/** Adds a new event to the calendar and re-renders. */
	addEvent(eventItem: Record<string, any>): this;
}

export interface CardOptions extends ComponentOptions {
	/** A color for the left edge (a CSS color or a theme color) */
	accent?: string | Record<string, any>;
	/** Answer hover and focus, and Enter or Space like a press; on by default when onPointerPress is given */
	interactive?: boolean;
}

export declare class Card extends Component {
	constructor(options?: CardOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface CodeOptions extends ComponentOptions {
	/** Programming language for syntax highlighting class (default: "javascript") */
	language?: string;
	/** Whether to render as multiline block ('auto' follows the code: a block while it has a newline) (default: "auto") */
	multiline?: string | boolean;
	/** Code content to display */
	code?: string;
	/** Whether to show copy-to-clipboard button (default: false) */
	copyButton?: boolean;
}

export declare class Code extends Component {
	constructor(options?: CodeOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface ColorPickerOptions extends InputOptions {
	/** Initial color value (CSS color, 'random' for random color) (default: "#666") */
	value?: string;
	/** Array of predefined color values for swatch buttons */
	swatches?: Array<string>;
}

export declare class ColorPicker extends Input {
	constructor(options?: ColorPickerOptions, ...children: Array<Elem | HTMLElement | string>);
	/** The part a Label belongs on: the text box, the one control here that takes a label. */
	readonly labelTarget: Input;
	/** Changes the color value and triggers change event. */
	change(value: string | Record<string, any>): void;
	/** Parses color value into HSL components and TinyColor instance. */
	parseValue(value: string | Record<string, any>): Record<string, any>;
}

export interface ContentOptions extends ComponentOptions {
	/** Inner padding (a number is pixels); unset, a subclass's own CSS padding applies */
	padding?: number | string;
	/** Keep what scrolls to a centered column, for reading on a wide screen: true is 960px wide, or give the width (a number is pixels). The sides keep at least a 12px gutter. */
	column?: boolean | number | string;
}

export declare class Content extends Component {
	constructor(options?: ContentOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface ContextMenuOptions extends PopoverOptions {
	/** Menu items, e.g. { textContent, detail, onPointerPress }, and headings, { heading } */
	items?: Array<Record<string, any>>;
	/** Stay open after an item is chosen (default: false) */
	sticky?: boolean;
	/** Widest the menu may be (default: 240) */
	maxWidth?: number;
	/** Mark the point a menu opened at; false leaves it unmarked (default: true) */
	reticle?: boolean;
	/** default: false */
	autoOpen?: boolean;
	/** default: true */
	outsideClose?: boolean;
}

export declare class ContextMenu extends Popover {
	constructor(options?: ContextMenuOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Opens the menu at a point, or under an element; opening it again from the same element closes it. */
	open(options?: Record<string, any>): void;
	/** Closes the menu and hands focus back to where it was. */
	close(): void;
}

export interface DialogOptions extends ComponentOptions {
	/** Dialog size; 'fit' is as tall as its content (default: "small") */
	size?: 'small' | 'standard' | 'large' | 'fit';
	/** What the dialog is about, drawn in that status role */
	intent?: 'info' | 'success' | 'warning' | 'danger';
	/** Open a moment after rendering; a number is that moment in milliseconds, false waits for open() (default: true) */
	autoOpen?: number | boolean;
	/** Whether to open as modal dialog (default: true) */
	modal?: boolean;
	/** Header text content */
	header?: string;
	/** Body content */
	body?: string | Component;
	/** Custom footer components */
	footer?: Array<Component>;
	/** Button configurations for default footer */
	buttons?: Array<string | Record<string, any>>;
	/** Hears a press on any of `buttons`, with { button, event, dialog, closeDialog }; a button's own onPointerPress runs first */
	onButtonPress?: (...args: any[]) => any;
	/** Custom close function */
	closeDialog?: (...args: any[]) => any;
	/** Hears `close`, however it closed: close(), Escape, a button */
	onClose?: (...args: any[]) => any;
	/** Destroy the dialog once it has closed and faded out; false keeps it to open again (default: true) */
	removeOnClose?: boolean;
}

export declare class Dialog extends Component {
	constructor(options?: DialogOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Content container - primary injection point for subclass and consumer content. */
	readonly body: Component;
	/** Whether the dialog is open. */
	readonly isOpen: boolean;
	/** Ask a yes-or-no question. The confirming button comes second: the dialog focuses its first button, so a reflexive Enter keeps things as they are. Any other way out (Escape, the backdrop) is a no. */
	static confirm(options: Record<string, any>): Promise<boolean>;
	/** Opens the dialog, either as modal or non-modal */
	open(options?: Record<string, any>): void;
	/** Closes the dialog with optional return value */
	close(returnValue?: string): void;
}

export interface EmptyStateOptions extends ComponentOptions {
	/** A Font Awesome icon name */
	icon?: string;
	/** The headline, e.g. 'No fields yet' */
	title?: string;
	/** A line under it */
	message?: string;
	/** Button options ({ textContent, onPointerPress }) or a Component */
	action?: Record<string, any> | Component;
	/** Show a turning ring in place of the icon, while what would fill the view is on its way */
	loading?: boolean;
	/** What loading shows: a turning ring, or a cut-corner frame whose deepest cut travels round it, drawn by augmented-ui (the app loads augmented-ui's stylesheet; without it nothing shows) (default: "ring") */
	loader?: 'ring' | 'augmented';
	/** How far a long load has come, from 0 to 1, shown as a bar under the message */
	progress?: number;
	/** What failed to load: a request's result, an Error or the reason in words. While it's set the view says so (a warning icon, the title or "That didn't load", the reason as the message) in place of its other parts, and clearing it brings them back */
	failed?: Record<string, any> | Error | string;
	/** Tried again from a "Try again" button while the view shows a failure */
	retry?: (...args: any[]) => any;
}

export declare class EmptyState extends Component {
	constructor(options?: EmptyStateOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface FormOptions extends ComponentOptions {
	/** Field and group definitions */
	inputs?: Array<Record<string, any>>;
	/** Initial form data */
	data?: Record<string, any>;
}

export declare class Form extends Component {
	constructor(options?: FormOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Says why a save failed, in a line under the fields that's read out as it changes; nothing clears it. A Form placed in a page has it here; FormDialog keeps its own beside its buttons. */
	showFailure(message?: string): void;
	/** Commits the value being typed in the focused field, as leaving the field would. A field reports its value on change, which an edit only fires when the field loses focus; a Save pressed by keyboard, or on a device whose buttons take no focus, would otherwise judge the form by what the field held before. */
	commitPendingEdit(): void;
	/** Validates all visible form inputs and returns whether errors were found, showing each field's below it. Hidden conditional fields are excluded. */
	hasErrors(options?: Record<string, any>): boolean;
}

export interface FormDialogOptions extends DialogOptions {
	/** Form field definitions, as Form takes them */
	inputs?: Array<Record<string, any>>;
	/** Initial values, as Form takes them */
	data?: Record<string, any>;
	/** Content shown above the form */
	intro?: string | Component | Array<any>;
	/** Further options for the Form */
	formOptions?: Record<string, any>;
	/** The Form class to build, for a form with fields and behaviour of its own */
	FormComponent?: (...args: any[]) => any;
	/** Called with (data, dialog) when the form is valid; false, a message, a failed request or a throw keeps it open */
	onSave?: (...args: any[]) => any;
	/** Called with (data, dialog); its presence adds the Delete button */
	onDelete?: (...args: any[]) => any;
	/** Ask before deleting: a message, or Dialog.confirm options */
	confirmDelete?: string | Record<string, any> | boolean;
	/** Label of the save button (default: "Save") */
	saveLabel?: string;
	/** Label of the delete button (default: "Delete") */
	deleteLabel?: string;
	/** Label of the cancel button (default: "Cancel") */
	cancelLabel?: string;
	/** default: "fit" */
	size?: 'small' | 'standard' | 'large' | 'fit';
}

export declare class FormDialog extends Dialog {
	constructor(options?: FormDialogOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface IconOptions extends ComponentOptions {
	/** FontAwesome icon name (without 'fa-' prefix) */
	icon?: string;
	/** FontAwesome animation name (without 'fa-' prefix), run on the whole element */
	animation?: string;
	/** FontAwesome animation name (without 'fa-' prefix), run on the glyph alone */
	iconAnimation?: string;
}

export declare class Icon extends Component {
	constructor(options?: IconOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface InputOptions extends ComponentOptions {
	/** Input type, auto-detected from value type if not specified */
	type?:
		| 'button'
		| 'checkbox'
		| 'color'
		| 'date'
		| 'datetime-local'
		| 'email'
		| 'file'
		| 'hidden'
		| 'image'
		| 'month'
		| 'number'
		| 'password'
		| 'radio'
		| 'range'
		| 'reset'
		| 'search'
		| 'submit'
		| 'tel'
		| 'text'
		| 'time'
		| 'url'
		| 'week';
	/** Initial input value (default: "") */
	value?: any;
	/** Placeholder text */
	placeholder?: string;
	/** Autocomplete behavior */
	autocomplete?: string;
	/** Auto-capitalization behavior */
	autocapitalize?: string;
	/** Auto-correction behavior */
	autocorrect?: string;
	/** Height for textarea ('auto' for dynamic sizing) (default: "auto") */
	height?: string | number;
	/** Values the browser offers while typing, as a datalist */
	suggestions?: Array<string>;
	/** For type 'file': (files, event) with the files picked, dropped or pasted that accept allows */
	onFiles?: (...args: any[]) => any;
	/** For type 'file': an area that takes dropped and pasted files, and opens the picker when pressed */
	dropZone?: Component | HTMLElement;
	/** Enable syntax highlighting for textarea */
	syntaxHighlighting?: boolean;
	/** Programming language for syntax highlighting */
	language?: string;
	/** `value => message`: what's wrong with the value, or nothing when it's fine; or a list of them. Checked when the value changes (what's typed is checked once the change is made, and rechecked as it's typed only to clear what's shown) and by validate(), the message shown below the field */
	validate?: ((...args: any[]) => any) | Array<(...args: any[]) => any>;
}

export declare class Input extends Component {
	constructor(options?: InputOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Checks if the input value has changed from its initial value */
	readonly isDirty: boolean;
	/** Checks the value against the `validate` option, showing what's wrong below the field (or clearing it), and marking the field invalid for assistive technology. */
	validate(options?: Record<string, any>): Array<string> | undefined;
}

export interface KeyboardOptions extends ComponentOptions {
	/** Initial keyboard layout name (default: "simple") */
	layout?: string;
	/** Whether to provide haptic feedback on key press (default: true) */
	tactileResponse?: boolean;
	/** Key configuration object mapping key names to definitions, merged over the defaults: an entry given replaces that key's definition */
	keyDefinitions?: Record<string, any>;
	/** Layout configuration object mapping layout names to key arrays */
	layouts?: Record<string, any>;
	/** Hears `keyDown`: a key pressed down; `event.detail` holds key, keyDefinition, target and event */
	onKeyDown?: (...args: any[]) => any;
	/** Hears `keyUp`: a key let go */
	onKeyUp?: (...args: any[]) => any;
	/** Hears `keyPress`: a key pressed and let go. The three are declared events, so on() and addEventListener hear them too */
	onKeyPress?: (...args: any[]) => any;
}

export declare class Keyboard extends Component {
	constructor(options?: KeyboardOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Switches the keyboard to the specified layout and rebuilds the keys. */
	setLayout(name: string): void;
}

export interface LabelOptions extends TooltipWrapperOptions {
	/** Label display variant; 'bare' has no panel, a small muted caption over the field, for a form on the app's own ground (default: "simple") */
	variant?: 'overlay' | 'collapsible' | 'inline' | 'inline-after' | 'simple' | 'bare';
	/** Label text content or label component options */
	label?: string | Record<string, any>;
	/** Input component or ID to associate label with; a component with a `labelTarget` (a field made of parts) is labelled at that part. Unset, it's the first element child or appended */
	for?: Component | string;
	/** Whether collapsible variant starts collapsed */
	collapsed?: boolean;
	/** Tooltip text for the label; it also describes the field the label is for */
	tooltip?: string;
}

export declare class Label extends TooltipWrapper {
	constructor(options?: LabelOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface LinkOptions extends TooltipWrapperOptions {
	/** 'link', or a Button's look: 'button', 'flat', 'chip' or 'raised' (default: "link") */
	variant?: 'link' | 'button' | 'flat' | 'chip' | 'raised';
	/** URL to link to */
	href?: string;
	/** Link target attribute */
	target?: string;
	/** Tooltip configuration or text; false or null for none, as on a nav bar's links */
	tooltip?: Record<string, any> | string | false | null;
}

export declare class Link extends TooltipWrapper {
	constructor(options?: LinkOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface ListOptions extends ComponentOptions {
	/** Array of list items to render */
	items?: Array<any>;
	/** Custom component class for rendering items */
	ListItemComponent?: Component;
	/** Whether to apply no-style class for plain list */
	noStyle?: boolean;
}

export declare class List extends Component {
	constructor(options?: ListOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface MenuOptions extends ListOptions {
	/** Array of menu items to render */
	items?: Array<any>;
	/** Hears `itemPress`, an item pressed by pointer or keyboard; `event.detail` holds the item (its li) and the press's event */
	onItemPress?: (...args: any[]) => any;
	/** Custom component class for rendering menu items */
	ListItemComponent?: Component;
	/** default: "menu" */
	role?: string;
}

export declare class Menu extends List {
	constructor(options?: MenuOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface NotifyOptions extends PopoverOptions {
	/** What the message is about, drawn in that status role (default: "success") */
	intent?: 'info' | 'success' | 'warning' | 'danger';
	/** Auto-dismiss timeout in milliseconds; defaults to 4000 for info and success, and 0 (stay until tapped) for warning and danger */
	timeout?: number;
	/** Custom icon name, defaults to the intent's icon */
	icon?: string;
	/** What the message is about; the toast shows beside it. Left out, it is the control pressed in the last few seconds, if any; false stacks it in the corner regardless */
	anchor?: Element | Component | false;
	/** X position for the notification; with no point and no anchor it stacks in the bottom-right corner */
	x?: number;
	/** Y position for the notification */
	y?: number;
	/** Buttons on the toast, e.g. { textContent: 'Undo', onPointerPress }; its onPointerPress gets (notify, event) and may be async, and the toast closes once it settles unless it returns false */
	actions?: Array<Record<string, any>>;
}

export declare class Notify extends Popover {
	constructor(options?: NotifyOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Counts the same message said again: the count shows on the toast, and its clock starts over. */
	repeat(): void;
}

export interface PageOptions extends ComponentOptions {
	/** false leaves bare elements (headings, links, form fields) to the app (default: true) */
	themeElements?: boolean;
	styleSheets?: Array<any>;
}

export declare class Page extends Component {
	constructor(options?: PageOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface PopoverOptions extends IconOptions {
	/** Popover state ('auto', 'manual') (default: "manual") */
	state?: 'auto' | 'manual';
	/** Open a moment after it's added to the page; a number is that moment in milliseconds, false waits for open() (default: true) */
	autoOpen?: boolean | number;
	/** Hears `close`, however it closed: close(), a light dismiss, a press outside */
	onClose?: (...args: any[]) => any;
	/** X of its own point, with `y`: where an open() given no point or anchor places it */
	x?: number;
	/** Y of its own point */
	y?: number;
	/** Maximum width in pixels (default: 264) */
	maxWidth?: number;
	/** Maximum height in pixels (default: 132) */
	maxHeight?: number;
	/** Viewport element for edge detection */
	viewport?: HTMLElement;
	/** Icon to display in the popover */
	icon?: string;
	/** default: false */
	outsideClose?: boolean;
}

export declare class Popover extends Icon {
	constructor(options?: PopoverOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Whether the popover is open. */
	readonly isOpen: boolean;
	/** Opens the popover: hung from an anchor when one is given (opening it again from the same anchor closes it), or placed at a point: the one given, or else its own `x` and `y`. */
	open(options?: Record<string, any>): void;
	/** Closes the popover, announcing `close` if it was open. */
	close(): void;
}

export interface RadioButtonOptions extends ComponentOptions {
	/** The group's name, shown above the options and tying the group to it (`aria-labelledby`). A Label around the group names it too */
	label?: string;
	/** Array of radio button options */
	options?: Array<string | Record<string, any>>;
	/** Currently selected value */
	value?: any;
}

export declare class RadioButton extends Component {
	constructor(options?: RadioButtonOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface RouterOptions extends ComponentOptions {
	/** Object mapping route patterns to component classes */
	views?: Record<string, any>;
	/** Default route path, uses first view key if not specified */
	defaultPath?: string;
	/** Component class for 404/not found routes */
	notFound?: Component;
	/** Callback fired when rendering a new view */
	onRenderView?: (...args: any[]) => any;
	/** Routing mode: 'hash' uses URL fragments, 'history' uses pushState; in history mode a plain click on a same-site link to one of its routes is routed, not reloaded (default: "hash") */
	mode?: 'hash' | 'history';
	/** In history mode, route plain clicks on same-site links; false for an app that follows its own links (default: true) */
	routeLinks?: boolean;
}

export declare class Router extends Component {
	constructor(options?: RouterOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Gets the current path from the URL. */
	readonly path: string;
	/** Gets the matched route for the current path. */
	readonly route: string;
	/** Extracts route parameters from a path, decoded. */
	parseRouteParameters(path?: string): Record<string, any>;
}

export interface SectionLabelOptions extends ComponentOptions {
	/** The heading level announced (default: 3) */
	level?: number;
	/** It shares a line with other things (a header row with a total or a button), which space it: no margin of its own */
	inRow?: boolean;
}

export declare class SectionLabel extends Component {
	constructor(options?: SectionLabelOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface SelectOptions extends InputOptions {
	/** Array of select options */
	options?: Array<string | Record<string, any>>;
	/** Currently selected value (default: "") */
	value?: any;
	/** default: "off" */
	autocomplete?: string;
}

export declare class Select extends Input {
	constructor(options?: SelectOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Gets the currently selected value with enhanced option handling. */
	readonly value: any;
}

export interface TableOptions extends ComponentOptions {
	/** Column definitions with keys and optional configurations */
	columns?: Array<string | Record<string, any>>;
	/** Array of data objects to display in table rows */
	data?: Array<Record<string, any>>;
	/** Footer row data */
	footer?: Array<string | Record<string, any>>;
	/** Custom sort function, defaults to built-in sorting */
	onSort?: (...args: any[]) => any;
	/** Currently sorted column key */
	sortProperty?: string;
	/** Sort direction ('asc' or 'desc') */
	sortDirection?: 'asc' | 'desc';
	/** Caller-owned selection state. The table stores it and re-renders when it is reassigned, but never interprets it; `dataColumn` functions read it back off `table.options.selection` to render per-row state. Mutating a property of it deliberately does not re-render, so toggling one row's checkbox does not rebuild the table under the pointer */
	selection?: any;
}

export declare class Table extends Component {
	constructor(options?: TableOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface TabsOptions extends ComponentOptions {
	/** The tabs, e.g. { id, label, icon, count, disabled }; reactive */
	tabs?: Array<Record<string, any>>;
	/** The selected tab's id; defaults to the first usable tab, and a disabled one isn't shown */
	selected?: string;
	/** Each tab's panel, by id: an element or a Component, shown only while selected */
	panels?: Record<string, any>;
	/** 'segmented' is a pill split into its choices, for switching between a few views of the same thing */
	variant?: 'segmented';
	/** default: "tablist" */
	role?: string;
}

export declare class Tabs extends Component {
	constructor(options?: TabsOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Selects a tab, showing its panel and announcing `change`, with the id as `event.value`, if it wasn't already selected. */
	select(id: string): void;
	/** Sets the count shown beside a tab's label; zero or nothing clears it. */
	count(id: string, count?: number): void;
}

export interface TagListOptions extends ComponentOptions {
	/** The tags; follows every one added or removed */
	value?: Array<string>;
	/** Whether tags can be added/removed (default: false) */
	readOnly?: boolean;
	/** (value, tagList) => the tag to add (true keeps it as typed), or false to refuse it */
	accept?: (...args: any[]) => any;
	/** `tags => message`: what's wrong with the list, or nothing; or a list of them. Checked as it changes and by validate(), the message shown below it */
	validate?: ((...args: any[]) => any) | Array<(...args: any[]) => any>;
	/** Values offered while typing a new tag */
	suggestions?: Array<string>;
}

export declare class TagList extends Component {
	constructor(options?: TagListOptions, ...children: Array<Elem | HTMLElement | string>);
	/** The part a Label belongs on: the box new tags are typed into, or the list itself when there is none. */
	readonly labelTarget: Component;
	/** Checks the tags against the `validate` option, showing what's wrong below the list (or clearing it), and marking the new-tag field invalid for assistive technology. */
	validate(): Array<string> | undefined;
}

export interface ToolbarOptions extends ComponentOptions {
	/** Space between controls (a number is pixels) (default: 12) */
	gap?: number | string;
	/** Wrap onto more lines when there isn't room (default: true) */
	wrap?: boolean;
	/** A title at the start, truncated to fit; it stays through empty() */
	heading?: string;
	/** The heading's level: 1 for the page's own bar, deeper for a section's (default: 1) */
	level?: number;
	/** 'bar' is a page's top bar: flush, on a surface, ruled off from what's below */
	variant?: 'bar';
}

export declare class Toolbar extends Component {
	constructor(options?: ToolbarOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Removes the controls, keeping the heading. */
	empty(): this;
}

export interface TooltipOptions extends PopoverOptions {
	/** Where it sits against the element it explains (its parent), when opened with no point of its own (default: "topRight") */
	position?: 'center' | 'top' | 'bottom' | 'left' | 'right' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';
	/** Open a moment after it's added to the page, as a Popover does (default: false) */
	autoOpen?: boolean | number;
	/** Icon to display in tooltip */
	icon?: string;
}

export declare class Tooltip extends Popover {
	constructor(options?: TooltipOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Opens the tooltip: at a point when given one, otherwise at its `position` against the element it explains. */
	open(options?: Record<string, any>): void;
}

export interface TooltipWrapperOptions extends IconOptions {
	/** Tooltip text or configuration object; false or null for none. It names an element that has no name of its own (an icon-only button) and describes one that has */
	tooltip?: string | Record<string, any> | false | null;
	/** Icon to display in the component */
	icon?: string;
}

export declare class TooltipWrapper extends Icon {
	constructor(options?: TooltipWrapperOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface WhiteboardOptions extends ComponentOptions {
	/** Canvas background color (default: "#FFF") */
	background?: string;
	/** Default drawing color (default: "#000") */
	color?: string;
	/** Default line width for drawing (default: 3) */
	lineWidth?: number;
	/** Canvas width (default: "200px") */
	width?: string;
	/** Canvas height (default: "200px") */
	height?: string;
	/** Whether drawing is disabled (default: false) */
	readOnly?: boolean;
	/** One pen at a time: a second finger or a resting palm draws nothing while a stroke is under way (default: false) */
	singlePointer?: boolean;
	/** Predefined lines to render on the canvas */
	lines?: Array<Record<string, any>>;
	/** Custom throttle delay for draw events */
	drawThrottle?: number;
}

export declare class Whiteboard extends Component {
	constructor(options?: WhiteboardOptions, ...children: Array<Elem | HTMLElement | string>);
	/** Draws a line on the canvas with specified properties. */
	drawLine(options: Record<string, any>): void;
	/** Clears the entire canvas and discards any stroke currently being tracked. */
	clearCanvas(): void;
}

// ── END GENERATED ────────────────────────────────────────────────────────────

// ── GENERATED: Functions, constants and the rest ─────────────────────────────
// This section is generated by devTools/buildTypes.js - do not edit manually.

export interface ColorSwatchOptions extends ButtonOptions {
	/** A CSS color, or 'random' */
	color?: string;
}

export declare class ColorSwatch extends Button {
	constructor(options?: ColorSwatchOptions, ...children: Array<Elem | HTMLElement | string>);
}

export interface TagOptions extends ComponentOptions {
	/** Tab order for the chip (default: 0) */
	tabIndex?: number;
	/** Omits the remove button and applies the readOnly class (default: false) */
	readOnly?: boolean;
	/** Called when the remove button is pressed; its TagList takes the tag out of its value */
	onRemove?: (...args: any[]) => any;
}

export declare class Tag extends Component {
	constructor(options?: TagOptions, ...children: Array<Elem | HTMLElement | string>);
}

export declare class View extends Component {
	constructor(options?: ComponentOptions, ...children: Array<Elem | HTMLElement | string>);
}

export type StyleConfig = Record<string, any>;

/** Inject CSS directly into the document head via a style element */
export declare function appendStyles(css: string, id?: string): HTMLStyleElement | undefined;

/** Convert any number of strings or arrays into a single array with no duplicates */
export declare function buildClassList(...classNames: Array<any>): Array<any>;

/** Capitalize the string */
export declare function capitalize(string: string, recursive: boolean, split?: string): string;

/** A schema descriptor for an option drawn as one class from a set: `variant: 'flat'` on an element marked `variant-flat`. Setting it takes away the class of the value before and validates the new one against the set; null or undefined leaves no class. */
export declare function classEnum(
	prefix: string,
	values: Array<string>,
	config?: Record<string, any>,
): Record<string, any>;

/** Generate secure unique ID that is safe to use as a class name or id */
export declare function classSafeNanoid(size?: number): string;

/** Builds array from conditional item descriptors, supporting conditional inclusion and arrays. */
export declare function conditionalList(conditionalItems: Record<string, any>[]): any[];

/** A WebSocket that comes back. A lost connection is retried for as long as it's open, backing off to every 10 seconds, and at once when the page comes back into view or the network comes back. Listeners carry over to each new connection. */
export declare function connectSocket(path?: string, options?: Record<string, any>): Record<string, any>;

/** Converts number from source range to equivalent value in target range using linear interpolation. */
export declare function convertRange(
	value: number,
	sourceRange: [number, number],
	targetRange: [number, number],
): number;

/** Copy a piece of text to the clipboard */
export declare function copyToClipboard(text: string): Promise<boolean>;

/** How many days a month has, leap years counted. */
export declare function daysInMonth(year: number, month: number): number;

/** Creates debounced version of function that delays execution until after delay period of inactivity. */
export declare function debounce(callback: (...args: any[]) => any, delay?: number): (...args: any[]) => any;

/** Creates promise that resolves after specified delay. */
export declare function delay(ms: number): Promise<void>;

/** Whether a file is one an accept list allows, as an `<input type="file" accept>` reads it: extensions (.csv), exact types (application/json) and type families (image/*). An empty list allows anything. */
export declare function fileAccepted(file: File, accept?: string): boolean;

/** The first element inside a root that takes keyboard focus, for an overlay to move focus into as it opens. */
export declare function firstFocusable(root: HTMLElement): HTMLElement | null;

/** Keep the page to the part a phone's keyboard leaves showing. The keyboard covers the bottom of the page rather than shrinking it (on iOS always, on Android unless the viewport asks), which hides whatever sits at the bottom. The visible height goes to `--visible-height`, and to the document's height unless setHeight is false; while pinch-zoomed the visible part is a magnified piece of the page, so the page is left alone. */
export declare function fitToKeyboard(options?: Record<string, any>): (...args: any[]) => any;

/** Format a date for reading, in the reader's locale. A date-only string keeps its day; text that isn't a date is returned as it was. */
export declare function formatDate(value: Date | number | string, options?: Record<string, any>): string;

/** A length of time, briefly, in hours and minutes: '1h 30m', '45m', '2h'. Less than a minute is ''. */
export declare function formatDuration(milliseconds: number): string;

/** Format a time of day for reading, in the reader's locale: hours and minutes unless told otherwise. Text that isn't a date is returned as it was. */
export declare function formatTime(value: Date | number | string, options?: Record<string, any>): string;

/** Reformat a camelCase or PascalCase string with a custom joiner */
export declare function fromCamelCase(string: string, joiner?: string): string;

/** Finds elements containing specified text using XPath evaluation. Uses XPath contains() function with optional case-insensitive matching. Returns deepest matching elements to avoid duplicate parent/child results. */
export declare function getElementsContainingText(text: string, options?: Record<string, any>): Node[];

/** Determines if element is a descendant of specified parent element. */
export declare function isDescendantOf(element: HTMLElement, parentElement: HTMLElement): boolean;

/** Whether the current runtime is in development mode. Checks process.env.NODE_ENV (Node/Bun, or a bundler's define of it) and import.meta.env (Vite/ESBuild). Defaults to false (production-safe) when neither is set. */
export declare const isDev: boolean;

/** Check if the current device is a Mac, an iPhone or an iPad: the ones whose shortcuts use ⌘ */
export declare function isMac(): boolean;

/** Observe DOM connection/disconnection of an element via a shared MutationObserver. All registrations share one observer; the observer is torn down when no targets remain. Fires when the target itself or any ancestor is added or removed; a move within the document is not a disconnect. */
export declare function observeElementConnection(config: Record<string, any>): { disconnect: (...args: any[]) => any };

/** Creates multi-level sorting function for Array.sort() with locale-aware comparison. */
export declare function orderBy(orders: Record<string, any> | Record<string, any>[]): (...args: any[]) => any;

/** Read a date from a Date, a timestamp or a string. A date-only string (2026-10-18) is that day where the reader is, not midnight UTC, which is the day before anywhere west of Greenwich. */
export declare function parseDate(value: Date | number | string): Date | null;

/** @type {(min?: number, max?: number) => number} Generate a random number from a range (min inclusive, max exclusive) */
export declare const rand: (min?: number, max?: number) => number;

/** Choose a random item from an array */
export declare const randFromArray: <T>(array: Array<T>) => T;

/** @type {(min?: number, max?: number) => number} Generate a random integer from a range (min & max inclusive), given either way round */
export declare const randInt: (min?: number, max?: number) => number;

/** Get the current text from the clipboard */
export declare function readClipboard(): Promise<string | false>;

/** Read a file's contents. */
export declare function readFile(
	file: File | Blob,
	as?: 'text' | 'json' | 'dataURL' | 'arrayBuffer',
): Promise<string | Record<string, any> | ArrayBuffer>;

/** A value kept in localStorage as JSON, or `fallback` when there is none, it won't parse, or storage is refused (a private window, blocked site data) */
export declare function readStorage(key: string, fallback?: any): any;

/** How long ago (or how far ahead) a time is, briefly: 'just now', '5m ago', '3h ago', '2d ago', 'in 10m'. */
export declare function relativeTime(value: Date | number | string, now?: number): string;

/** Strip all excess newline and indentation whitespace from the source string */
export declare function removeExcessIndentation(string: string): string;

/** Keep the screen awake (a game in play, a remote in hand), taking the lock again whenever the page comes back into view, since the browser lets it go when the page is hidden. Best-effort: where it isn't supported or is refused, nothing happens. */
export declare function requestWakeLock(): (...args: any[]) => any;

/** Executes function with automatic retry on failure, with configurable delay and attempt limits. */
export declare function retry(callback: (...args: any[]) => any, options?: Record<string, any>): Promise<any>;

/** Get the delta between 2 rgb colors */
export declare function rgbDelta(rgbA: [number, number, number], rgbB: [number, number, number]): number;

/** Runs a field's validators against a value. A validator is `value => message`: what's wrong, in words, or nothing (null, undefined, false, '') when the value is fine. The same function checks a field on the server, as a createStore field's `validate`. */
export declare function runValidators(
	validate: ((...args: any[]) => any) | Array<(...args: any[]) => any> | undefined,
	value: any,
): Array<string>;

/** CSS pipeline: theme hydration → DOM injection. Batches configs queued before document load and flushes them on window load. */
export declare function shimCSS(styleConfig: StyleConfig): void;

/** Shows what's wrong with a field, or clears it: the field is marked invalid (`aria-invalid`, the `validation-errors` class), and the messages are written below it in the danger color, read out with the field (`aria-describedby`). One display for every field: Input, Select, TagList, and whatever else a Form holds. */
export declare function showFieldError(options?: Record<string, any>): void;

/** @type {(array: Array) => Array} Shuffle an array in place (Fisher-Yates), returning it */
export declare const shuffleArray: (array: Array<any>) => Array<any>;

/** Vibrate the device for a short burst to serve as a tactile response (if supported) */
export declare function tactileResponse(): void;

/** Process a theme function into CSS string with optional scoping Handles both CSS string and style object returns from theme functions */
export declare function themeStyles(styleConfig: StyleConfig): string | Record<string, any>;

/** Creates throttled version of function that limits execution to once per delay period. */
export declare function throttle(callback: (...args: any[]) => any, delay?: number): (...args: any[]) => any;

/** Reformat string to a camelCase */
export declare function toCamelCase(string: string, splitter?: string): string;

/** Vibrate the device (if supported) */
export declare function vibrate(durationPattern?: number | Array<number>): void;

/** Keep a value in localStorage as JSON, or remove it when `undefined`. Refused storage is ignored: the value lasts until the page goes. */
export declare function writeStorage(key: string, value: any): void;

// ── END GENERATED MODULES ────────────────────────────────────────────────────
