# Vgames Studios 官网

Vgames Studios 的官方主页，纯静态站点，无需构建即可运行。

## 目录结构

```
官网/
├── index.html            首页
├── 404.html              404 页面
├── assets/
│   └── favicon.svg       站点图标
├── css/
│   ├── reset.css         基础重置
│   ├── main.css          主样式（设计令牌 / 布局 / 组件 / 主题）
│   └── responsive.css    响应式断点适配
├── js/
│   └── main.js           交互逻辑
└── README.md
```

## 本地预览

直接双击 `index.html` 即可打开。

如需以 HTTP 方式预览（推荐，避免个别浏览器对本地文件的限制）：

```bash
# Python 3
python -m http.server 8080

# 或 Node.js
npx serve .
```

然后访问 <http://localhost:8080>。

## 样式说明

- **设计令牌**集中定义在 `main.css` 顶部的 `:root` 里，改配色、圆角、字体只需动这一处。
- **主题**通过 `html[data-theme="dark"|"light"]` 切换，默认深色，用户选择保存在 `localStorage` 的 `vgs-theme` 键。
- **响应式断点**：`1024px` / `820px` / `560px` / `380px`，统一放在 `responsive.css`。

## 脚本说明

`js/main.js` 按模块组织，全部挂在 IIFE 内，不污染全局：

| 模块 | 职责 |
| --- | --- |
| `Theme` | 深浅色主题切换与持久化 |
| `Nav` | 移动端菜单开合、Esc 关闭、宽度变化自动收起 |
| `ScrollEffects` | 头部滚动态、当前章节高亮、回到顶部按钮 |
| `Reveal` | 滚动进场动画（IntersectionObserver） |
| `Counters` | Hero 数字滚动（easeOutCubic） |
| `Toast` | 轻提示 |
| `Copy` | 复制邮箱，含 `execCommand` 回退 |
| `Footer` | 页脚年份自动更新 |

## 无障碍

- 提供「跳到主要内容」跳过链接
- 导航按钮带 `aria-expanded` / `aria-controls`
- Toast 使用 `role="status"` + `aria-live="polite"`
- 尊重 `prefers-reduced-motion`，开启后关闭所有动效
- 所有交互元素可通过键盘聚焦，`:focus-visible` 有明确描边

## 部署

站点无构建步骤，任何静态托管都能直接使用：GitHub Pages、Cloudflare Pages、
Netlify、Vercel 或自有服务器，把目录内容原样上传即可。

## 许可

© Vgames Studios. All rights reserved.
