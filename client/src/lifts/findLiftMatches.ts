import { Lift } from "../types/lifts";
import { slugify } from "../utils";

export interface LiftMatches {
  exact: Lift | null;
  similar: Lift[]; // includes the exact match
}

const sameName = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase() || slugify(a) === slugify(b);

// Checks a typed name against every lift in the shared list, ignoring case
// (LIV-L3). Similar names are offered once three letters are typed.
export const findLiftMatches = (typed: string, lifts: Lift[]): LiftMatches => {
  const words = typed.trim().toLowerCase();
  const exact = words ? (lifts.find((lift) => sameName(lift.name, typed)) ?? null) : null;
  const similar =
    words.length > 2
      ? lifts.filter((lift) => {
          const name = lift.name.toLowerCase();
          return name.includes(words) || words.includes(name);
        })
      : [];
  return { exact, similar: exact && !similar.includes(exact) ? [exact, ...similar] : similar };
};
