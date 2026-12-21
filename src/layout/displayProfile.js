/**
 * 屏幕形态判断：
 * - 手机（小屏或竖屏触控设备）按移动端降采样；
 * - 车机/平板等大尺寸触控横屏按桌面级画质渲染，并启用放大的触控 UI；
 * - 普通桌面显示器不受影响。
 */
export function classifyDisplay({ width, height, coarsePointer }) {
  const safeWidth = Math.max(1, Number(width) || 1);
  const safeHeight = Math.max(1, Number(height) || 1);
  const shortSide = Math.min(safeWidth, safeHeight);
  const longSide = Math.max(safeWidth, safeHeight);
  const largeLandscapeTouch =
    Boolean(coarsePointer) &&
    longSide >= 1024 &&
    shortSide >= 480 &&
    longSide / shortSide > 1.5;
  const mobile =
    !largeLandscapeTouch &&
    (shortSide < 650 || (Boolean(coarsePointer) && longSide < 1024));
  return { mobile, carDisplay: largeLandscapeTouch };
}
