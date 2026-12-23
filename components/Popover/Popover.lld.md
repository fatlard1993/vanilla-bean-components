# Popover

> ./Popover.js

Native popover element with edge-aware placement. The design decision: position is calculated at open time, not at construction; the popover adapts to wherever in the viewport it needs to appear, at the moment it appears.

## Placement adapts to viewport edges at the moment of opening

**browser:** true

- when the popover would overflow an edge, the position flips; this calculation runs on each `open()` call so it stays accurate as the page scrolls or resizes
  - new DOMRect(200, 200) captures point then new Subject({ autoOpen: false, appendTo: document.body }) captures p then p.open({ x: 200, y: 200 }) -> p is just right of point && p is just below point
  - new DOMRect(window.innerWidth - 10, window.innerHeight - 10) captures corner then new Subject({ autoOpen: false, appendTo: document.body }) captures p then p.open({ x: 200, y: 200 }) then p.close() then p.open({ x: window.innerWidth - 10, y: window.innerHeight - 10 }) -> p is just left of corner && p is just above corner && p is on screen
  - new DOMRect(200, window.innerHeight - 10) captures low then Object.assign(document.createElement("div"), { style: "height: 3000px" }) captures tall then document.body.append(tall) then new Subject({ autoOpen: false, appendTo: document.body }) captures p then p.open({ x: 200, y: window.innerHeight - 10 }) -> p is just above low && p is on screen
  - new DOMRect(250, 100) captures point then new DOMRect(0, 0, 1000, 600) captures box then { getBoundingClientRect: () => box } captures viewport then new Subject({ x: 250, y: 100, viewport, autoOpen: false, appendTo: document.body }) captures p then p.open() then p.elem.getBoundingClientRect().left captures before then p.close() then (box.width = 300) then p.open() -> before > 250 && p is just left of point && p is just below point
  - new DOMRect(250, 100) captures point then new Subject({ x: 250, y: 100, autoOpen: false, appendTo: document.body }) captures p then p.open({ x: 600, y: 400 }) then p.close() then p.open() -> p is just right of point && p is just below point
- a point off the viewport is pulled onto it, so the popover is never placed out of sight
  - new Array() captures held then new Subject({ content: "Hi", x: -500, y: -200, autoOpen: false, appendTo: document.body }) captures a then a.open() then new Subject({ content: "Hi", x: 5000, y: 5000, autoOpen: false, appendTo: document.body }) captures b then b.open() -> a is on screen && b is on screen
  - new Array() captures held then Object.assign(document.createElement("div"), { style: "height: 3000px" }) captures tall then document.body.append(tall) then window.scrollTo(0, 1000) then new Subject({ content: "Hi", x: -500, y: -200, autoOpen: false, appendTo: document.body }) captures a then a.open() then new Subject({ content: "Hi", x: 5000, y: 5000, autoOpen: false, appendTo: document.body }) captures b then b.open() -> a is on screen && b is on screen
  - new DOMRect(100, 100, 600, 400) captures box then new DOMRect(100, 100) captures start then new DOMRect(700, 500) captures end then { getBoundingClientRect: () => box } captures viewport then new Subject({ content: "Hi", viewport, x: -500, y: -200, autoOpen: false, appendTo: document.body }) captures a then a.open() then new Subject({ content: "Hi", viewport, x: 5000, y: 5000, autoOpen: false, appendTo: document.body }) captures b then b.open() -> a is just right of start && a is just below start && b is just left of end && b is just above end

## autoOpen fires after a short delay, not immediately

- `autoOpen: true` queues `open()` after 200ms; failing immediately would break when the popover's anchor isn't yet in the DOM
  - does a popover with autoOpen not open synchronously on construction?
  - new Subject({ autoOpen: true, appendTo: document.body }) captures p -> p opens after 200ms

## Manual and auto state are distinct dismiss models

- `state: 'auto'` delegates dismiss to the platform's native light-dismiss; `state: 'manual'` requires explicit `close()`; the choice belongs to the use site
  - new Subject({ state: "auto", autoOpen: false, uniqueId: true, maxWidth: 264, maxHeight: 132, outsideClose: false }) captures a then new Subject({ state: "manual", autoOpen: false, uniqueId: true, maxWidth: 264, maxHeight: 132, outsideClose: false }) captures m -> a.elem.getAttribute("popover") === "auto" && m.elem.getAttribute("popover") === "manual"

## Where a popover lives, and what opens it

- with no parent given, it is appended to the body
  - new Subject({ autoOpen: false }) captures p -> p.elem.parentElement === document.body
- autoOpen false opens nothing, however long it waits
  - new Subject({ autoOpen: false, appendTo: document.body }) captures p -> p stays closed
- the platform opening it (a popovertarget button) is known: isOpen follows the toggle
  - new Subject({ autoOpen: false, appendTo: document.body }) captures p then p.isOpen captures before then p.elem.dispatchEvent(Object.assign(new Event("toggle"), { newState: "open" })) -> before === false && p is open
  - new Subject({ autoOpen: false, appendTo: document.body }) captures p then p.open() then p.elem.dispatchEvent(Object.assign(new Event("toggle"), { newState: "closed" })) -> p is closed
- half a point places nothing
  - new Subject({ autoOpen: false, appendTo: document.body }) captures p then p.open({ x: 10 }) -> p.elem.style.left === "" && p is open

## A point given to open() places the popover

**browser:** true

- open({ x, y }) places it just below and right of the point
  - new DOMRect(100, 100) captures point then new Subject({ autoOpen: false, appendTo: document.body }) captures p then p.open({ x: 100, y: 100 }) -> p is just below point && p is just right of point

## An anchor given to open() ties the popover to its button

**browser:** true

A popover opened from a button hangs from it and answers to it: the same button closes it, and the button says the popover is open, so assistive tech knows what it does. ContextMenu inherits the same anchoring, saying menu where a popover says dialog.

- open({ anchor }) hangs it under the button and marks the button as opening a dialog, open
  - new Subject({ autoOpen: false, appendTo: document.body }) captures p then Object.assign(document.createElement("button"), { textContent: "Save", style: "position: fixed; left: 400px; top: 300px; width: 60px; height: 30px" }) captures b then document.body.append(b) then p.open({ anchor: b }) -> p is just below b && b.getAttribute("aria-haspopup") === "dialog" && b.getAttribute("aria-expanded") === "true"
- opened again from the same anchor, it closes, and the button says so
  - new Subject({ autoOpen: false, appendTo: document.body }) captures p then document.body.appendChild(document.createElement("button")) captures b then p.open({ anchor: b }) then p.open({ anchor: b }) -> p is closed && b.getAttribute("aria-expanded") === "false"
