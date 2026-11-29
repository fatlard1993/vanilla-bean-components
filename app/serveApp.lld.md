# Serving an app

> ./serveApp.js

The pieces every app server repeats: the page, the error handler, and the check that keeps other sites out.

## A write or a socket comes only from this app's own pages

WebSockets get no CORS protection at all, and a cross-site form post needs no preflight, so a page the browser happens to visit can reach any server on the network unless the server looks at where the request came from. Reads are left alone: they change nothing, and a link to the app from anywhere has to work.

- a write sent by another site's page is refused
  - new Array() captures start then Subject.sameOrigin({ method: "POST", headers: { get: name => ({ origin: "http://evil.test", host: "me:8033" })[name] ?? null } }) captures allowed -> allowed === false
- a socket opened by another site's page is refused, though it arrives as a GET
  - new Array() captures start then Subject.sameOrigin({ method: "GET", headers: { get: name => ({ origin: "http://evil.test", host: "me:8033", upgrade: "websocket" })[name] ?? null } }) captures allowed -> allowed === false
- an origin of "null" (a sandboxed frame, a file: page) is never this host
  - new Array() captures start then Subject.sameOrigin({ method: "DELETE", headers: { get: name => ({ origin: "null", host: "me:8033" })[name] ?? null } }) captures allowed -> allowed === false
- the app's own pages, and a client outside any browser (which sends no Origin), get through
  - new Array() captures start then Subject.sameOrigin({ method: "POST", headers: { get: name => ({ origin: "http://me:8033", host: "me:8033" })[name] ?? null } }) captures allowed -> allowed === true
  - new Array() captures start then Subject.sameOrigin({ method: "POST", headers: { get: name => ({ host: "me:8033" })[name] ?? null } }) captures allowed -> allowed === true

## A request comes only by a name no other site can point here

A page on a public name its owner controls can rebind that name to this machine's address; its requests are then same-origin to the browser, Origin and Host both that name, so the origin check lets them through. What gives the page away is the name: an address, localhost, a machine's one-label name and the private suffixes are names public DNS never hands out, and anything else is the app's to list.

- a public name the app wasn't told it is served under is refused, whatever its case or trailing dot; one it was told passes
  - new Array() captures start then Subject.ownHost({ headers: { get: name => ({ host: "evil.example.com:8033" })[name] ?? null } }) captures rebound then Subject.ownHost({ headers: { get: name => ({ host: "EVIL.example.com." })[name] ?? null } }) captures shouting then Subject.ownHost({ headers: { get: name => ({ host: "studio.example.com" })[name] ?? null } }, ["studio.example.com"]) captures listed -> rebound === false && shouting === false && listed === true
- an address, localhost, a machine's own name and a private name pass
  - new Array() captures start then ["192.168.1.5:8033", "[::1]:8033", "localhost:8033", "htpc:8044", "htpc.local:8444", "arcade.home:8444", "box.home.arpa"].map(host => Subject.ownHost({ headers: { get: name => ({ host })[name] ?? null } })) captures passed -> passed.every(Boolean)
- a client outside any browser, which may send no Host, gets through
  - new Array() captures start then Subject.ownHost({ headers: { get: () => null } }) captures allowed -> allowed === true

## The page, a file, the API, or nothing

The root and index.html are the page; a file under the root is itself; a path under the API prefix is left for the API's
own router; a route with no extension is the page again, and a missing asset is a 404 rather than the page under its
name.

- the root and index.html are the page
  - new Array() captures start then await Subject.serveApp(new Request("http://me/"), { root: "app" }) captures root then await Subject.serveApp(new Request("http://me/index.html"), { root: "app" }) captures index -> root.headers.get("content-type").startsWith("text/html") && index.headers.get("content-type").startsWith("text/html")
- a file under the root is served as itself, not as the page
  - new Array() captures start then await Subject.serveApp(new Request("http://me/README.md"), { root: "app" }) captures file -> file instanceof Response && !(file.headers.get("content-type") ?? "").startsWith("text/html")
- a path under the API prefix, or the prefix itself, is left for the API
  - new Array() captures start then await Subject.serveApp(new Request("http://me/api/games"), { root: "app" }) captures under then await Subject.serveApp(new Request("http://me/api"), { root: "app" }) captures exact -> under === undefined && exact === undefined
- a route is the page; a missing asset is nothing
  - new Array() captures start then await Subject.serveApp(new Request("http://me/games/12"), { root: "app" }) captures route then await Subject.serveApp(new Request("http://me/chunk-old.js"), { root: "app" }) captures asset -> route.headers.get("content-type").startsWith("text/html") && asset === undefined
