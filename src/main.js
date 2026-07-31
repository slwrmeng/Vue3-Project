import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createWS } from '@/utils/ws'

const app = createApp(App)

// 初始化 WS (3 行)
createWS(
    import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws',
    { token: localStorage.getItem('token') || '' }
)

app.use(router)
app.mount('#app')
