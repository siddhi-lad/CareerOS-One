/**
 * Position for an item dropped into `list` (sorted ascending, dragged item already excluded):
 * just before `beforeId`, or at the end. Fractional positions avoid renumbering other rows.
 */
export function positionFor(list: { id: string; position: number }[], beforeId?: string): number {
  if (beforeId) {
    const i = list.findIndex((x) => x.id === beforeId);
    if (i >= 0) return i === 0 ? list[0].position - 1 : (list[i - 1].position + list[i].position) / 2;
  }
  return list.length ? list[list.length - 1].position + 1 : Date.now();
}
