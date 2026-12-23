# ContextMenu

> ./ContextMenu.js

A Menu in a Popover that opens at a point. The design decision is that the menu closes itself after a choice, on Escape and on a press outside, and returns focus to where it was, so every caller gets the same dismissal and keyboard behaviour instead of wiring document listeners of its own.

## A choice runs and closes

- choosing an item runs its handler and closes the menu, unless the menu is sticky
  - new Array() captures calls then new Subject({ items: [{ textContent: "a", onPointerPress: () => calls.push("a") }], appendTo: document.body }) captures menu then menu.open({ x: 10, y: 10 }) then menu.elem.querySelector("li").click() -> calls.join() === "a" && menu.isOpen === false
  - new Array() captures calls then new Subject({ sticky: true, items: [{ textContent: "a", onPointerPress: () => calls.push("a") }], appendTo: document.body }) captures menu then menu.open({ x: 10, y: 10 }) then menu.elem.querySelector("li").click() -> calls.join() === "a" && menu.isOpen === true

## Escape closes it

- Escape closes an open menu
  - new Subject({ items: [{ textContent: "a" }], appendTo: document.body }) captures menu then menu.open({ x: 10, y: 10 }) then document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })) -> menu.isOpen === false

## A button toggles the menu it opened

A menu under a button belongs to that button: pressing it again is how people expect to put the menu away, and the button says whether its menu is open, for assistive tech.

- opening it again from the same anchor closes it, and the anchor reports whether it's expanded
  - new Array() captures probe then document.body.appendChild(document.createElement("button")) captures anchor then new Subject({ items: [{ textContent: "a" }], appendTo: document.body }) captures menu then menu.open({ anchor }) then anchor.getAttribute("aria-expanded") captures opened then menu.open({ anchor }) -> opened === "true" && menu.isOpen === false && anchor.getAttribute("aria-expanded") === "false"

## It opens where it was asked to, and stays in the window

**browser:** true

A menu is placed by what it measures once open, so only a laid-out page can say where it ends up.

- opened at a point, it sits just below and right of it, or above and left where there's no room
  - new DOMRect(200, 200) captures point then new Subject({ items: [{ textContent: "Copy" }, { textContent: "Paste" }], appendTo: document.body }) captures menu then menu.open({ x: 200, y: 200 }) -> menu is just below point && menu is just right of point
  - new DOMRect(window.innerWidth - 10, window.innerHeight - 10) captures corner then new Subject({ items: [{ textContent: "Copy" }, { textContent: "Paste" }], appendTo: document.body }) captures menu then menu.open({ x: window.innerWidth - 10, y: window.innerHeight - 10 }) -> menu is just above corner && menu is just left of corner && menu is on screen
  - new DOMRect(200, window.innerHeight - 10) captures low then Object.assign(document.createElement("div"), { style: "height: 3000px" }) captures tall then document.body.append(tall) then new Subject({ items: [{ textContent: "Copy" }, { textContent: "Paste" }], appendTo: document.body }) captures menu then menu.open({ x: 200, y: window.innerHeight - 10 }) -> menu is just above low && menu is on screen
- opened again at no point, it goes back to its own
  - new DOMRect(200, 200) captures point then new Subject({ x: 200, y: 200, items: [{ textContent: "Copy" }, { textContent: "Paste" }], appendTo: document.body }) captures menu then menu.open({ x: 600, y: 400 }) then menu.close() then menu.open() -> menu is just below point && menu is just right of point
- under a button it hangs just below, or just above where there's more room, moved in from the screen's edges
  - new Array() captures held then Object.assign(document.createElement("button"), { textContent: "Save", style: "position: fixed; width: 60px; height: 30px; left: 400px; top: 300px" }) captures b then document.body.append(b) then new Subject({ items: [{ textContent: "Copy" }, { textContent: "Paste" }], appendTo: document.body }) captures menu then menu.open({ anchor: b }) -> menu is just below b
  - new Array() captures held then Object.assign(document.createElement("button"), { textContent: "Save", style: "position: fixed; width: 60px; height: 30px; left: 400px; bottom: 10px" }) captures b then document.body.append(b) then new Subject({ items: [{ textContent: "Copy" }, { textContent: "Paste" }], appendTo: document.body }) captures menu then menu.open({ anchor: b }) -> menu is just above b && menu is on screen
  - new Array() captures held then Object.assign(document.createElement("button"), { textContent: "Save", style: "position: fixed; width: 60px; height: 30px; right: 0; top: 300px" }) captures b then document.body.append(b) then new Subject({ items: [{ textContent: "Copy" }, { textContent: "Paste" }], appendTo: document.body }) captures menu then menu.open({ anchor: b }) -> menu is just below b && menu is on screen
- a menu with more items than fit is held to the window
  - new Array() captures held then Object.assign(document.createElement("button"), { textContent: "Save", style: "position: fixed; width: 60px; height: 30px; left: 400px; top: 300px" }) captures b then document.body.append(b) then new Subject({ items: Array.from({ length: 80 }, (_, i) => ({ textContent: `Item ${i}` })), appendTo: document.body }) captures menu then menu.open({ anchor: b }) -> menu is just below b && menu is on screen

## A heading is not an item

- a heading row is presentational and focus starts on the first real item
  - new Subject({ items: [{ heading: "Group" }, { textContent: "a" }], appendTo: document.body }) captures menu then menu.open({ x: 10, y: 10 }) -> menu.elem.querySelector("li").getAttribute("role") === "presentation" && document.activeElement.textContent === "a"

## The point it opened at is marked

A right-click or long press opens the menu away from anything that shows where it came from; a mark at the point ties the two together while the menu is open. A menu under a button already hangs from what opened it.

- a menu opened at a point marks it, and closing takes the mark away
  - new Subject({ items: [{ textContent: "a" }], appendTo: document.body }) captures menu then menu.open({ x: 10, y: 10 }) then Array.from(document.body.children) captures during then menu.close() -> during.at(-1) !== menu.elem && during.at(-1).isConnected === false && menu.elem.isConnected
- a menu under a button, or one told reticle: false, marks nothing
  - new Array() captures probe then document.body.appendChild(document.createElement("button")) captures anchor then new Subject({ items: [{ textContent: "a" }], appendTo: document.body }) captures menu then menu.open({ anchor }) -> document.body.lastElementChild === menu.elem
  - new Subject({ reticle: false, items: [{ textContent: "a" }], appendTo: document.body }) captures menu then menu.open({ x: 10, y: 10 }) -> document.body.lastElementChild === menu.elem

## An item's detail is a second line; without one the item is its text

- an item without a detail holds its text alone; one with a detail holds a label and a detail
  - new Subject({ items: [{ textContent: "Plain" }, { textContent: "Rich", detail: "more" }] }) captures m -> m.menu.elem.children[0].textContent === "Plain" && m.menu.elem.children[0].querySelector(".detail") === null && m.menu.elem.children[1].querySelector(".detail").textContent === "more"

## A menu not in the document does not open

- open() before the menu is in the page opens nothing
  - new Subject({ items: [{ textContent: "A" }], appendTo: null }) captures m then m.open({ x: 1, y: 1 }) -> m.isOpen === false && m._reticle === undefined && m.elem.style.maxWidth === ""
