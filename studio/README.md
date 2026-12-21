# Studio kit

The code all twelve apps share. Every repo carries the same copy in `studio/`.

- `store.js` keeps the shared collections in browser storage and tells every open tab about changes
- `api.js` answers `fetch('/api/…')` calls from that store, so apps talk to it like a normal server
- `react.jsx` has the top bar, the app switcher, the "How these apps connect" tour and the `useCollection` hook
- `people.js`, `org.js` and the `seed-*` files hold the fictional studio

It works because all twelve sites are published under one address (`terry-resume.github.io`), and a browser shares storage across pages on the same address. On a different address an app still runs, but with its own separate copy of the data.
