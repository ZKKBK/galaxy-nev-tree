/**
 * 品牌车标的视觉尺寸统一规则。
 * 基准：蔚来车标在原树顶展示框中按高度适配后再缩小 15%，得到约 381.8 × 357.0 的视觉面积。
 * 方形徽标与横向字标的宽高比差别很大，如果只统一最长边，横版字标会显得特别小；
 * 因此先按相同视觉面积求比例，再限制最大宽度/高度，避免宽字标撑满画面。
 */
export const BRAND_MARK_REFERENCE_AREA = 136300;
export const BRAND_MARK_TOP_MAX_WIDTH = 760;
export const BRAND_MARK_TOP_MAX_HEIGHT = 380;
export const BRAND_MARK_PARTICLE_MAX_WIDTH = 780;
export const BRAND_MARK_PARTICLE_MAX_HEIGHT = 380;

export function fitBrandMark(viewBox, {
  targetArea = BRAND_MARK_REFERENCE_AREA,
  maxWidth = BRAND_MARK_TOP_MAX_WIDTH,
  maxHeight = BRAND_MARK_TOP_MAX_HEIGHT,
} = {}) {
  const [, , vw, vh] = viewBox;
  let scale = Math.sqrt(targetArea / Math.max(1e-6, vw * vh));
  let width = vw * scale;
  let height = vh * scale;
  if (width > maxWidth) {
    scale *= maxWidth / width;
    width = maxWidth;
    height = vh * scale;
  }
  if (height > maxHeight) {
    scale *= maxHeight / height;
    height = maxHeight;
    width = vw * scale;
  }
  return { scale, width, height };
}
