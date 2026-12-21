/**
 * 二次开发说明：
 * 本项目核心体验（八种场景、13 款品牌车标、音乐、海报截图、手势交互等）全部是纯静态前端，
 * 可直接部署到 GitHub Pages，不需要任何服务器。
 *
 * 原项目自带的「云端二维码分享」是可选能力，需要部署 supabase/tree-share.sql 和
 * supabase/functions/tree-share 并在这里填入自己的 Supabase 项目地址与 Publishable Key。
 * 为避免占用原作者的云端额度，二次开发版本默认关闭该功能（留空即可）。
 */
export const SUPABASE_URL = '';
export const SUPABASE_PUBLISHABLE_KEY = '';

export const CLOUD_SHARE_ENABLED = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
