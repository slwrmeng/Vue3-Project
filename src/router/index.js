import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'home',
            component: Home,
        },
        {
            path: '/member',
            name: 'member',
            component: () => import('../views/Member.vue'),
        },
        {
            path: '/ws-demo',
            name: 'ws-demo',
            component: () => import('../views/WsDemo.vue'),
        },
    ],
})

export default router
