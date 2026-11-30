function radialPoint(
  index: number,
  count: number,
  radius: number,
  centerX: number,
  centerY: number,
) {
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
  return [centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius];
}

export function landscapeRadialPoint(index: number, count: number, radius: number) {
  return radialPoint(index, count, radius, 450, 270);
}

export function portraitRadialPoint(index: number, count: number, radius: number) {
  return radialPoint(index, count, radius, 180, 190);
}
