# Vue3 Project

使用 JavaScript 构建的 Vue 3 项目，基于 Vite 构建工具，集成了 Vue Router 和 Pinia。

## 技术栈

- **Vue 3** - 使用 Composition API（`<script setup>`）
- **Vite 5** - 极速的现代前端构建工具
- **Vue Router 4** - 官方路由管理器
- **Pinia** - Vue 官方推荐的状态管理库
- **JavaScript** - 纯 JavaScript（不包含 TypeScript）

## 项目结构

```
Vue3-Project/
├── public/                # 公共静态资源
├── src/
│   ├── assets/            # 静态资源（被组件引用的图片、样式等）
│   ├── components/        # 公共组件
│   │   └── HelloWorld.vue
│   ├── router/            # 路由配置
│   │   └── index.js
│   ├── stores/            # Pinia 状态管理
│   │   └── counter.js
│   ├── views/             # 路由页面组件
│   │   ├── HomeView.vue
│   │   └── AboutView.vue
│   ├── App.vue            # 根组件
│   └── main.js            # 应用入口
├── index.html             # HTML 入口
├── vite.config.js         # Vite 配置
├── jsconfig.json          # JS 路径别名配置
└── package.json
```

## 安装依赖

```bash
npm install
```

> 💡 本环境默认 npm 源可能受限，建议使用国内镜像：
> ```bash
> npm install --registry https://registry.npmmirror.com
> ```

## 开发命令

| 命令         | 说明                       |
| ------------ | -------------------------- |
| `npm run dev`     | 启动开发服务器（默认 5173） |
| `npm run build`   | 生产环境构建到 `dist/`      |
| `npm run preview` | 本地预览生产构建产物        |

## 路由说明

| 路径       | 组件          |
| ---------- | ------------- |
| `/`        | `HomeView`    |
| `/about`   | `AboutView`   |

## 状态管理

`useCounterStore` 暴露 `count`、`doubleCount`、`increment`、`decrement`、`reset` 等，可作为 Pinia 用法示例。