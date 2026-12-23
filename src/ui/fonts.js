let loading = null;

/** 按需加载中文书法字体；默认场景不打包进首屏 CSS。 */
export function loadCjkFont() {
  if (!loading) {
    loading = import('@fontsource/long-cang/400.css').catch(() => null);
  }
  return loading;
}
