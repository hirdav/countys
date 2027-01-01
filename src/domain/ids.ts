let counter = 0;

/** Locally unique, sortable-ish id. Entries never leave the device, so no UUID dependency is needed. */
export function newId(): string {
  counter = (counter + 1) % 1296;
  return (
    Date.now().toString(36) +
    counter.toString(36).padStart(2, '0') +
    Math.random().toString(36).slice(2, 8)
  );
}
