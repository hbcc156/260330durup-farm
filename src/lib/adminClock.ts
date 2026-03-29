/**
 * 다음 시각의 :00, :05, :10, … :55 정각까지 남은 ms (벽시계 기준).
 */
export function msUntilNextFiveMinuteMark(from = Date.now()): number {
  const cur = new Date(from);
  const t = cur.getTime();
  const d = new Date(cur);
  d.setSeconds(0, 0);
  const next = new Date(d);
  const m = next.getMinutes();
  const add = 5 - (m % 5);
  next.setMinutes(m + add, 0, 0);
  if (next.getTime() <= t) {
    next.setMinutes(next.getMinutes() + 5, 0, 0);
  }
  return next.getTime() - t;
}
