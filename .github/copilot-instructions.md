# Vue3 Project — Copilot Workspace Instructions

Vue 3 + Vite + Vue Router + Pinia 项目，使用纯 JavaScript。

## 技术栈
- Vue 3（Composition API + `<script setup>`）
- Vite 5
- Vue Router 4（history 模式）
- Pinia（setup store 风格）

## 常用命令
- `npm run dev` — 启动开发服务器（端口 5173）
- `npm run build` — 生产构建到 `dist/`
- `npm run preview` — 本地预览构建产物

## 路径别名
`@/` 指向 `src/`（已在 `vite.config.js` 与 `jsconfig.json` 中配置）。

## 安装依赖注意
本环境默认 npm 源（registry.npmjs.org）返回 403，需使用镜像：
```
npm install --registry https://registry.npmmirror.com --cache "$TMPDIR/npm-cache"
```

## 项目结构
```
src/
├── assets/         # 静态资源（含 logo.svg、main.css）
├── components/     # 公共组件（HelloWorld.vue）
├── router/         # 路由配置（index.js，懒加载 About）
├── stores/         # Pinia 状态（counter.js）
├── views/          # 页面组件（HomeView / AboutView）
├── App.vue
└── main.js
```