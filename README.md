# 星驰银河

**星驰银河** 是一个纯静态的 3D 星河粒子场景站点：19 个新能源车标、8 个主题场景、12 个特别节日场景，支持自定义两行文案、自适应字号、场景配色与全屏展示。

- 线上地址：<https://zkkbk.github.io/galaxy-nev-tree/>
- 技术栈：Vite + Three.js + WebGL2 + Canvas 2D + Web Audio
- 纯静态部署，不需要服务器、数据库或后端接口

## 界面预览

![星驰银河桌面版](./docs/images/interface.jpg)

[手机竖屏预览](./docs/images/portrait.jpg) · [横屏预览](./docs/images/landscape.jpg)

## 场景示例（早期界面）

| 圣诞 | 新年 |
| :---: | :---: |
| ![圣诞](./docs/images/preview-christmas.png) | ![新年](./docs/images/preview-newyear.png) |

| 春节 | 流星雨 |
| :---: | :---: |
| ![春节](./docs/images/preview-spring.png) | ![流星雨](./docs/images/preview-meteor.png) |

| 生日 | 提车 |
| :---: | :---: |
| ![生日](./docs/images/preview-birthday.png) | ![提车](./docs/images/preview-delivery.png) |

| 纪念日 | 求婚 / 表白 |
| :---: | :---: |
| ![纪念日](./docs/images/preview-anniversary.png) | ![求婚](./docs/images/preview-proposal.png) |

## 功能

### 品牌车标

- 19 个品牌：极氪、蔚来、小鹏、理想、小米、比亚迪、问界、零跑、深蓝、阿维塔、岚图、吉利、银河、领克、乐道、萤火虫、方程豹、鸿蒙智行、特斯拉。
- 默认无车标（进入提车场景时会自动选中极氪 Logo）；车标采用内联 SVG → CanvasTexture → Three.js Sprite 渲染，只显示徽标图形。
- 统一尺寸基准，可切换车标；车型车标菜单独立显示在顶部工具栏，不整合进设置面板。

### 场景

- 主场景（底部控制坞切换）：圣诞、新年、春节、流星雨、生日、提车、纪念日、求婚 / 表白。
- 特别节日：情人节、七夕节、元宵节、中秋节、端午节、儿童节、国庆节、重阳节、母亲节、父亲节、教师节、万圣节。
- 节日通过右上角的「节日场景」面板切换；二十四节气场景已取消。
- 新年：中心粒子 10-1 秒倒计时 → 2027 → 烟花秀循环播放；Happy New Year 使用苹果 hello 同款连笔手写字体。
- 该字体为社区复刻 Apple hello 的 Macintosh Skeletal Filled（个人非商用许可），字体文件位于 `src/assets/fonts/`，原始项目与许可文件已随源码保留。
- 春节：取消福字，中心改为粒子烟花；纪念日改为中心爱心气球；求婚改为中心戒指并隐藏星河/星点；生日改用更柔和的手写字体。
- 提车场景只显示中心品牌图形车标（未选品牌时默认极氪 Logo），顶部悬浮车标隐藏，不再提供英文文字车标选项。
- 流星雨速度更慢、方向/速度/大小/寿命更随机，3D 流星同步放慢；流星雨、提车、新年隐藏默认标题，保存自定义标题后显示。
- 祝福信件只在手动选择「保存并预览」时播放，不会在开场自动弹出。

### 交互与界面

- 场景栏支持方向键和 Home / End 切换。按 Esc 可退出编辑、弹窗或祝福预览。
- Great Vibes、龙藏体（Long Cang）和 Cormorant Garamond 由 Fontsource 提供，构建后随站点按需加载。字体授权文件位于 public/fonts/。

- 主标题、第二行文案、字号按场景分别保存；文案默认不显示第二行，可在「编辑文案」中手动开启。
- 主标题点击即可行内编辑，编辑时右上角有关闭按钮。
- 「文案」支持修改两行文案、显示开关与 28px–160px 偏好字号，空间不足时临时缩小，恢复默认后随屏幕调整。
- 场景配色可在右侧控制台切换；每个场景会记住自己的配色。
- 右上角按钮：音乐、节日场景、隐藏文字、沉浸模式、全屏、设置。
- 顶部独立车型车标按钮，设置面板改为折叠选项卡，菜单文案全部使用中文。
- 隐藏文字按钮可隐藏屏幕上的标题、提示和控制坞文字，保留图标操作。
- 全屏后默认不显示退出按钮；点击屏幕后，退出按钮会显示在屏幕底部居中。
- 手机端进入时不会弹出大型横屏按钮，横屏入口在设置面板中。
- 支持拖拽旋转、双指/滚轮缩放、点击撒星光、空格暂停旋转、`Esc` 关闭面板等操作。
- 不同场景使用不同主标题字体：苹果 hello 连笔手写体、手写体、节庆衬线、中文书法体、圆润现代体、浪漫斜体、现代无衬线、经典宋体等。
- 照片墙与手势模块已取消，不读取照片，不初始化摄像头，不加载手势资源。

### 性能

- 2D 特效逐帧 60fps 绘制，保持原有高分屏清晰度。
- 页面隐藏时暂停主循环；场景切换时按需构建和释放粒子。
- 车机模式关闭开销较大的背景模糊。
- 仅当帧率连续低于 28 时，自动小幅降低内部渲染分辨率作为保底机制。

## 本地开发

要求 Node.js 20+。

```bash
npm install
npm run dev      # 本地开发
npm test         # 运行测试
npm run build    # 生产构建
npm run preview  # 预览生产包
```

## 部署

站点使用 Vite 的相对路径构建（`base: './'`），`dist/` 可直接部署到 GitHub Pages 或任意静态托管：

1. 把仓库推送到 GitHub 的 `main` 分支。
2. 在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
3. 等待 `Deploy to GitHub Pages` 工作流完成。
4. 访问 `https://<用户名>.github.io/<仓库名>/`。

本项目的线上地址：<https://zkkbk.github.io/galaxy-nev-tree/>

## 配置入口

| 内容 | 文件 |
| --- | --- |
| 主场景配置 | `src/config/atmospheres.js` |
| 节日配置 | `src/config/festivals.js` |
| 品牌车标 | `src/config/brands.js` |
| 主题配色 | `src/config/themes.js` |
| 音乐曲目 | `src/config/tracks.js` |
| 界面与交互 | `src/ui/Controls.js` |
| 3D 场景与粒子 | `src/scene/` |
| 样式 | `src/style.css` |

## 署名

- 原项目：[Galaxy Christmas Tree · 星河粒子圣诞树](https://github.com/zwxll/galaxy-christmas-tree)，原作者 **Vvxxx1223**。
- 二次开发作者：抖音 **@克比克**。
