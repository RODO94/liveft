// Joins class names, skipping anything falsy.
export const cx = (...names: (string | false | undefined)[]): string =>
  names.filter(Boolean).join(" ");
