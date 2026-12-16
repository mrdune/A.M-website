/* What a visitor chose in the bar on the opening screen (occasion and date), handed on to the booking form
   at the foot of the page. The two are far apart on the page, so they meet here. */
const listeners = new Set();
let last = null;

/* the opening screen offers a choice */
export function offer(choice) { last = choice; listeners.forEach(fn => fn(choice)); }

/* the booking form listens; it is told at once if a choice was made before it was ready. Returns a function that stops listening. */
export function onOffer(fn) {
  listeners.add(fn);
  if (last) fn(last);
  return () => listeners.delete(fn);
}

/* today's date where the visitor is, as a date field wants it (2026-12-31): the earliest date either form accepts */
export function today() {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
