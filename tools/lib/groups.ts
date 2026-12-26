// The group a skill sits in: on the site and in the README.
export type Placed = { group?: string; stack?: boolean };

/** The group the catalog entry of `name` gives it. A skill that names none goes with the stack, or under "More skills". */
export function groupOf<G extends { id: string }>(name: string, entry: Placed | undefined, groups: G[]): G {
  const id = entry?.group ?? (entry?.stack ? 'stack' : 'more');
  const group = groups.find((g) => g.id === id);
  if (!group) throw new Error(`shared/catalog.json: "${name}" is in the group "${id}", which shared/site/groups.json does not have. Use one of: ${groups.map((g) => g.id).join(', ')}. Or leave "group" out`);
  return group;
}
