# Vue3 Project

基于 **Vue 3 + Vite** 构建的轻量级前端脚手架，使用纯 JavaScript（无 TypeScript）。
当前已收录一个 **3D Coverflow 轮播图** 组件，作为组件库的起点；后续会持续添加更多组件。

![Vue](https://img.shields.io/badge/Vue-3.4-42b883)
![Vite](https://img.shields.io/badge/Vite-5.4-646cff)
![License](https://img.shields.io/badge/license-MIT-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-%F0%9F%87%BA%F0%9F%87%B8-F7DF1E)

---

## ✨ 脚手架特性

- 🚀 **Vue 3.4** + **Vite 5** 极速开发体验（HMR / ESM）
- 🛣️ **Vue Router 4** (history 模式)
- 🎨 **Less 4** 预处理器，开箱即用
- 📁 **路径别名** `@/` → `src/`
- 📦 **JavaScript** — 无 TypeScript 依赖，更轻量
- 🧩 **组件化** — 收录在 `src/components/`，按需引入

---

## 🚀 快速开始

```bash
npm install
npm run dev        # 启动开发服务器 http://localhost:5173
npm run build      # 生产构建 → dist/
npm run preview    # 本地预览构建产物
```

> 💡 默认 npm 源（`registry.npmjs.org`）若返回 403，请使用国内镜像：
>
> ```bash
> npm install --registry https://registry.npmmirror.com
> ```

---

## 📂 项目结构

```
Vue3-Project/
├── public/                          # 不经打包的静态资源
├── src/
│   ├── assets/
│   │   └── carousel/                # 🖼️ 组件库用到的示例图片
│   ├── components/                  # 🧩 公共组件
│   │   ├── CoverflowCarousel.vue    # 3D Coverflow 轮播图
│   │   └── SimpleCarousel.vue       # 横向横幅轮播
│   ├── views/
│   │   └── Home.vue                 # 演示首页（两个组件）
│   ├── router/
│   │   └── index.js                 # 路由配置
│   ├── App.vue                      # 根组件 + 全局样式
│   └── main.js                      # 应用入口
├── index.html
├── vite.config.js                   # Vite + @/ 别名
├── jsconfig.json                    # JS 智能提示 + 别名
└── package.json
```

---

## 🧩 已收录组件

> 组件放在 `src/components/`，按需在页面中引入即可。
> 后续会持续添加更多组件，敬请期待。

### 1️⃣ CoverflowCarousel · 3D 翻页轮播图

纯 CSS `transform` 自实现的 iTunes 风格 3D Coverflow，无第三方轮播库依赖。

**特性：**

- 🎠 `rotateY` + `translateZ` + `scale` 组合，模拟 3D 翻页
- 🖱️ 鼠标拖拽切换（超过 1/4 slide 宽度即触发翻页）
- 📱 移动端触摸滑动
- 👆 点击非当前图直接跳转到该图
- ⏯️ 自动轮播（默认 10s），鼠标悬停暂停

**Props API：**

| Prop            | 类型     | 默认值          | 说明                                  |
| --------------- | -------- | --------------- | ------------------------------------- |
| `images`        | `Array`  | `[]` *(必填)*   | 图片列表，每项 `{ url, alt }`         |
| `initialSlide`  | `Number` | `0`             | 初始激活第几张（从 0 开始）           |
| `autoplayDelay` | `Number` | `10000`         | 自动轮播间隔（毫秒）                  |

**使用示例：**

````vue
<!-- filepath: src/views/Home.vue -->
<template>
    <CoverflowCarousel :images="images" :initial-slide="1" />
</template>

<script setup>
import CoverflowCarousel from '@/components/CoverflowCarousel.vue'

const images = Array.from({ length: 9 }, (_, i) => ({
    url: `https://picsum.photos/300/300?random=${i + 1}`,
    alt: `Slide ${i + 1}`,
}))
</script>
````

**实现要点：**

`````js
const rotateY    = effective * 50            // 邻近 ±50°，远端 ±100°
const translateX = effective * 90            // 横向拉开距离
const translateZ = -Math.abs(effective) * 150 // 远处更靠后
const scale      = offset === 0 ? 1 : Math.max(0.55, 1 - Math.abs(offset) * 0.25)
`````

| 关键 CSS                            | 作用                                              |
| ----------------------------------- | ------------------------------------------------- |
| `perspective: 1200px`               | 3D 透视深度                                       |
| `transform-style: preserve-3d`      | 保持子元素的 3D 空间                              |
| `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | 还原 iTunes 风格缓动                          |
| `touch-action: pan-y`               | 允许垂直滚动，禁用浏览器默认水平滑动手势          |
| `-webkit-user-drag: none`           | 防止图片被拖拽出"鬼影"                            |

通过将 `offset` wrap 到 `[-n/2, n/2]` 区间实现**视觉上的无限循环**。

---

### 2️⃣ SimpleCarousel · 横向横幅轮播

纯 CSS `transform` 自实现的极简单屏一张横向滑动轮播，**无第三方轮播库依赖**。
无箭头、无圆点，专注内容本身；自动播放、鼠标拖动 / 触摸滑动、键盘控制、可选循环。

**特性：**

- 🖼️ **常规横向滑动** — `translateX` 单维度变换
- ⏯️ **自动播放**（默认 5s）— 鼠标悬停暂停，hover 离开 / 拖动结束后延迟 1.5s 再恢复，避免误触
- 🖱️ **鼠标拖拽切换** — 滑动 ≥ 15% 宽度触发翻页
- 📱 **触摸滑动** — 移动端手势
- ⌨️ **键盘左右键** — 焦点在组件上时可用
- 🔁 **可选循环** — `loop: false` 则到尽头停止

**Props API：**

| Prop             | 类型      | 默认值       | 说明                          |
| ---------------- | --------- | ------------ | ----------------------------- |
| `images`         | `Array`   | `[]` *(必填)* | 图片列表，每项 `{ url, alt }` |
| `initialIndex`   | `Number`  | `0`          | 初始激活第几张                |
| `autoplayDelay`  | `Number`  | `5000`       | 自动播放间隔（毫秒，0 表示不自动播放） |
| `loop`           | `Boolean` | `true`       | 是否循环播放                  |

**使用示例：**

````vue
<!-- filepath: src/views/Home.vue -->
<template>
    <SimpleCarousel :images="bannerImages" :autoplay-delay="4000" />
</template>

<script setup>
import SimpleCarousel from '@/components/SimpleCarousel.vue'
import banner1 from '@/assets/carousel/mask-group-1.jpg'

const bannerImages = [
    { url: banner1, alt: 'Banner 1' },
    /* ... */
]
</script>
````

**实现要点：**

| 关键点                          | 说明                                          |
| ------------------------------- | --------------------------------------------- |
| `display: flex` + `flex: 0 0 100%` | 每张 slide 占满容器宽度，首尾相接成轨道       |
| `translateX(${-idx * 100 + offset}%)` | 切换 / 拖拽时实时计算位置                  |
| 拖拽 offset 转换为**百分比**（而非 px） | 拖拽距离与容器宽度挂钩，响应式更稳定 |
| **循环模式复制首尾**            | slides = `[last, ...images, first]`，track 偏移 +1；用 `@transitionend` 精准监听过渡结束，`isJumping` 状态禁用 transition 立即跳回真实索引 |
| **丝滑度参数**                  | `TRANSITION_MS = 400`（避免 500ms 偏慢）+ `cubic-bezier(0.25, 0.46, 0.45, 0.94)` + `will-change: transform` |
| **自动播放恢复延迟**            | hover 离开 / 拖动结束后延迟 1.5s 再启动，避免翻页后立刻又自动翻 |
| 触摸 `preventDefault()`         | 关闭浏览器默认左右滑切，避免页面后退（需 `addEventListener({ passive: false })` 才能生效） |
| `touch-action: pan-y`           | 允许垂直滚动，禁用浏览器默认水平滑动手势      |

---

## 🛠️ 技术栈

| 工具        | 版本     | 用途               |
| ----------- | -------- | ------------------ |
| Vue         | ^3.4.21  | 前端框架           |
| Vue Router  | ^4.3.0   | 路由               |
| Vite        | ^5.2.0   | 构建工具           |
| Less        | ^4.8.1   | CSS 预处理器       |

---

## 📄 License

[MIT](./LICENSE)
