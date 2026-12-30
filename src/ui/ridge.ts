export type Point = readonly [x: number, y: number];

export function ridge(points: readonly Point[], floor: number): string {
  const [first, ...rest] = points;
  const curves = rest.slice(0, -1).map(([x, y], index) => {
    const [nextX, nextY] = rest[index + 1];
    return `Q${x} ${y} ${(x + nextX) / 2} ${(y + nextY) / 2}`;
  });
  const [lastX, lastY] = points[points.length - 1];
  return `M${first[0]} ${floor}V${first[1]}${curves.join('')}L${lastX} ${lastY}V${floor}Z`;
}
