/* Today's date where the visitor is, as a date field wants it (2026-12-31): the earliest date the booking form accepts.
   Worked out in the browser, because "today" is the visitor's. */
export function today() {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
