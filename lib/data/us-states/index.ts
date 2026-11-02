import { california } from "./california";
import { florida } from "./florida";
import { georgia } from "./georgia";
import { illinois } from "./illinois";
import { newYork } from "./new-york";
import { ohio } from "./ohio";
import { pennsylvania } from "./pennsylvania";
import { texas } from "./texas";
import type { UsState } from "./types";

export type { UsState } from "./types";

/** States with their own paycheck page, most populous first. */
export const US_STATES: UsState[] = [
  california,
  texas,
  florida,
  newYork,
  pennsylvania,
  illinois,
  ohio,
  georgia,
];

export const US_STATE_SLUGS = US_STATES.map((s) => s.slug);

export function getUsState(slug: string): UsState | undefined {
  return US_STATES.find((s) => s.slug === slug);
}
