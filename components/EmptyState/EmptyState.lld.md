# EmptyState

> ./EmptyState.js

What an emptied list or view shows. The decision is that every part is optional and follows its option, so one EmptyState can change from "loading" to "nothing yet" to "nothing matches" without being rebuilt.

## Each part follows its option

- the title and icon change in place, and a cleared icon takes no room
  - new Subject({ title: "First", icon: "seedling", appendTo: document.body }) captures e then e.options.title = "Second" then e.options.icon = null -> e.elem.textContent.includes("Second") && e._icon.elem.hidden === true
- an action given as options becomes a button that runs it
  - new Array() captures pressed then new Subject({ title: "Empty", action: { textContent: "Add", onPointerPress: () => pressed.push(1) }, appendTo: document.body }) captures e then e.elem.querySelector("button").click() -> pressed.length === 1

## Loading is the same view, on its way

A view that's fetching shows where its content will be, then becomes the empty state or goes away, so loading is an option of the one EmptyState rather than another component.

- loading shows a turning ring in place of the icon, and the icon comes back when it's done
  - new Subject({ icon: "seedling", loading: true, appendTo: document.body }) captures e then e.elem.querySelector(".spinner").hidden captures ringHidden then e._icon.elem.hidden captures iconHidden then e.options.loading = false -> ringHidden === false && iconHidden === true && e.elem.querySelector(".spinner").hidden === true && e._icon.elem.hidden === false && e.elem.classList.contains("loading") === false

- an app with augmented-ui's sci-fi look loads in a cut-corner frame instead of the ring, and can switch back
  - new Subject({ loading: true, loader: "augmented", appendTo: document.body }) captures e then e.elem.querySelector(".spinner") captures ring then ring.dataset.augmentedUi captures during then (e.options.loader = "ring") -> typeof during === "string" && during.includes("border") && ring.classList.contains("augmented") === false && ring.dataset.augmentedUi === undefined

## No action is no button

- an action set to nothing takes the button away, rather than drawing an empty one
  - new Subject({ action: { textContent: "Add" }, appendTo: document.body }) captures e then e.elem.querySelector(".action") captures had then (e.options.action = null) -> had !== null && e.elem.querySelector(".action") === null

## A long load can say how far it has come

A spinner says something is coming, not when. A load long enough to wait through (a game's assets, a big import) shows a bar instead of leaving the spinner to turn, and the bar is named by the title so a screen reader hears what is loading.

- a progress from 0 to 1 shows a named bar at that value, and clearing it takes the bar away
  - new Subject({ loading: true, title: "Loading the map", progress: 0.4, appendTo: document.body }) captures e then e.elem.querySelector("progress") captures bar then bar.hidden captures hiddenDuring then bar.value captures during then (e.options.progress = undefined) -> hiddenDuring === false && Math.abs(during - 0.4) < 0.001 && bar.getAttribute("aria-label") === "Loading the map" && bar.hidden === true
- a value outside 0 to 1 is held to its ends
  - new Subject({ progress: 3, appendTo: document.body }) captures e -> e.elem.querySelector("progress").value === 1

## A failed load says why and offers to try again

Every view that loads can fail, and each one wrote the same block: a warning, the reason in words, a "Try again" button. The failure is an option of the one EmptyState, like loading, and it stands in for the view's own parts only while it's set, so a retry that succeeds clears it and the view is as it was.

- a failed request shows a warning, the title or "That didn't load", the server's reason, and a Try again that retries
  - new Array() captures tried then new Subject({ icon: "seedling", message: "Nothing yet", failed: { status: "error", body: { error: "The game server is down" } }, retry: () => tried.push(1), appendTo: document.body }) captures e then e.elem.querySelector(".action").click() -> tried.length === 1 && e.elem.textContent.includes("That didn't load") && e.elem.textContent.includes("The game server is down") && e._icon.options.icon === "triangle-exclamation" && e.elem.classList.contains("failed")
- clearing the failure brings back the view's own icon, message and action
  - new Subject({ icon: "seedling", title: "Empty", message: "Nothing yet", action: { textContent: "Add" }, failed: "Offline", appendTo: document.body }) captures e then (e.options.failed = null) -> e._icon.options.icon === "seedling" && e.elem.textContent.includes("Nothing yet") && !e.elem.textContent.includes("Offline") && e.elem.querySelector(".action").textContent.includes("Add") && !e.elem.classList.contains("failed")
- with no retry there's no button, and a loading view that fails stops turning
  - new Subject({ loading: true, appendTo: document.body }) captures e then (e.options.failed = new Error("Timed out")) -> e.elem.querySelector(".action") === null && e.elem.querySelector(".spinner").hidden === true && e.elem.textContent.includes("Timed out")
