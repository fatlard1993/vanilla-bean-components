# Dialog

> ./Dialog.js

Native `<dialog>` element wrapper. The decision to use the native element rather than a div with ARIA roles means focus trapping, ESC-to-close, and return values are handled by the platform. The component's job is structure and timing, not reimplementing dialog semantics.

## Auto-open delays until the element is in the DOM

- `autoOpen` defaults to a small delay so the dialog is guaranteed to be attached before `showModal()` is called; opening before attachment fails silently
  - does setting autoOpen: false prevent the dialog from opening on its own?

## Invalid sizes and intents fail loudly rather than rendering in an unknown state

- an unrecognized size or intent throws at the point of assignment, not later when layout breaks
  - does an unrecognized size value throw?

## Header, body, and footer are stable references - options update them in place

- the structural elements are created once in `build()` and persist across option updates; assigning a new `header` value changes the header's content, not the dialog's structure
  - does updating the header option change the header's content without replacing the dialog structure?

## Buttons are declared in the shorthand that fits

A dialog's buttons are usually just labels, so a string is enough; a button that needs more than a label carries its own options object. Both forms sit in the same array rather than in separate options.

- a button entry may be a label string or an options object, and both render as buttons in order
  - new Subject({ buttons: ["OK", { textContent: "Cancel", addClass: "cancel" }], appendTo: document.body }) captures d then Array.from(d.elem.querySelectorAll("button")) captures btns -> btns.map(b => b.textContent).join() === "OK,Cancel" && btns[1].classList.contains("cancel")
- a dialog exposes the region its content belongs in, so callers append there rather than to the frame
  - new Subject({ appendTo: document.body }) captures d -> !!d.body && d.body.elem.tagName === "DIV"

- a dialog with no explicit parent attaches to the document body, since a modal belongs to the page rather than to its opener
  - new Subject({}) captures d -> d.elem.parentElement === document.body
- a numeric `autoOpen` is the delay in milliseconds; `true` takes the small default instead of waiting
  - new Subject({ autoOpen: 400 }) captures slow -> slow opens after 400ms
  - new Subject({ autoOpen: true }) captures quick then wait 100ms -> quick is open

## A closed dialog leaves the page

Dialogs are made for one question and thrown away, so a closed one is destroyed once its fade-out ends rather than left in the document for every caller to remove. A dialog meant to be shown again says so.

- closing a dialog destroys it after its close animation, however it was closed
  - new Subject({ autoOpen: false, appendTo: document.body }) captures d then d.elem.getAnimations = () => [{ finished: new Promise(r => setTimeout(r, 200)) }] then d.open() then d.close() -> d leaves after 200ms
  - new Subject({ autoOpen: false, appendTo: document.body }) captures d then d.open() then d.elem.close() -> d is gone
- `removeOnClose: false` keeps a dialog to open again
  - new Subject({ autoOpen: false, removeOnClose: false, appendTo: document.body }) captures d then d.open() then d.close() then wait 50ms then d.open() -> d stays && d stays open
- a dialog opened again before it finished closing stays
  - new Subject({ autoOpen: false, appendTo: document.body }) captures d then d.elem.getAnimations = () => [{ finished: new Promise(r => setTimeout(r, 200)) }] then d.open() then d.close() then wait 100ms then d.open() -> d stays && d stays open

## A yes-or-no question is one call

The confirming button comes second: a dialog focuses its first button, so a reflexive Enter keeps things as they are. Every other way out is a no, so the answer never hangs.

- `confirm` resolves true for the confirming button, which follows the cancel button
  - new Array() captures answers then Subject.default.confirm({ header: "Delete it?", confirmLabel: "Delete" }).then(answer => answers.push(answer)) then wait 50ms then document.querySelector("dialog").open captures asked then Array.from(document.querySelectorAll("dialog button")) captures buttons then buttons[1].click() then wait 50ms -> asked === true && buttons.map(b => b.textContent).join() === "Cancel,Delete" && answers.join() === "true"
- `confirm` resolves false when the dialog is closed any other way
  - new Array() captures answers then Subject.default.confirm({ header: "Leave?", confirmLabel: "Leave" }).then(answer => answers.push(answer)) then wait 50ms then document.querySelector("dialog").close() then wait 50ms -> answers.join() === "false"
  - new Array() captures answers then Subject.default.confirm({ header: "Leave?", confirmLabel: "Leave" }).then(answer => answers.push(answer)) then wait 50ms then document.querySelector("dialog button").click() then wait 50ms -> answers.join() === "false"

## isOpen says whether the dialog is open

- closed by default, open after open()
  - new Subject({ autoOpen: false, appendTo: document.body }) captures d then d.isOpen captures before then d.open() -> before === false && d is open

## The Escape that closes a dialog stays the dialog's

Escape closes a modal dialog on its keydown, so its keyup lands on the page behind it, where Escape often opens something (a game's console, a menu) the moment the dialog went away. That one keyup is held back; the next Escape reaches the page as usual.

- the keyup of the Escape that closed the dialog doesn't reach the page, and a later one does
  - new Array() captures heard then window.addEventListener("keyup", e => heard.push(e.key)) then new Subject({ autoOpen: false, appendTo: document.body }) captures d then d.open() then d.elem.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })) then window.dispatchEvent(new KeyboardEvent("keyup", { key: "Escape" })) then heard.length captures afterClose then window.dispatchEvent(new KeyboardEvent("keyup", { key: "Escape" })) -> afterClose === 0 && heard.length === 1
