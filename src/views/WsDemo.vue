<template>
    <div class="ws-demo">
        <h2>WebSocket 极简 demo</h2>
        <p>
            状态:
            <b :style="{ color: ws.status.value === 'open' ? 'green' : 'red' }">{{
                ws.status.value
            }}</b>
        </p>

        <fieldset>
            <legend>PHONE_LOGIN</legend>
            <input v-model="phone.code" placeholder="区号" />
            <input v-model="phone.number" placeholder="手机号" />
            <input v-model="phone.sms" placeholder="验证码" />
            <button @click="login" :disabled="ws.status.value !== 'open'">登录</button>
        </fieldset>

        <button @click="ping" :disabled="ws.status.value !== 'open'">PING</button>

        <h3>事件流</h3>
        <ul>
            <li v-for="(l, i) in log" :key="i">
                <code>[{{ l.ts }}] {{ l.tag }}</code>
                <pre>{{ JSON.stringify(l.data, null, 2) }}</pre>
            </li>
        </ul>
    </div>
</template>

<script setup>
// 极简 demo: 状态 + 登录 + push
import { ref } from 'vue'
import { useWS } from '@/utils/ws'

const ws = useWS()
const phone = ref({ code: '+86', number: '13800000000', sms: '1234' })
const log = ref([])

function addLog(tag, data) {
    log.value.unshift({ tag, data, ts: new Date().toLocaleTimeString() })
    if (log.value.length > 20) log.value.length = 20
}

ws.on('MACHINE_UPDATE', (msg) => addLog('PUSH', msg))
ws.on('status', (s) => addLog('STATUS', s))

async function login() {
    try {
        const r = await ws.send('PHONE_LOGIN', {
            phoneCode: phone.value.code,
            phoneNumber: phone.value.number,
            code: phone.value.sms,
        })
        addLog('LOGIN ✅', r)
    } catch (e) {
        addLog('LOGIN ❌', e.message)
    }
}

async function ping() {
    try {
        const r = await ws.send('PING', {})
        addLog('PING ✅', r)
    } catch (e) {
        addLog('PING ❌', e.message)
    }
}
</script>

<style scoped>
.ws-demo {
    max-width: 600px;
    margin: 20px auto;
    padding: 0 16px;
    font-family: -apple-system, sans-serif;
}
fieldset {
    margin: 12px 0;
    padding: 12px;
}
input {
    display: block;
    margin: 4px 0;
    padding: 6px;
    width: 100%;
    box-sizing: border-box;
}
button {
    padding: 8px 16px;
    margin: 4px 0;
    background: #3b82f6;
    color: #fff;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
}
button:disabled {
    background: #ccc;
    cursor: not-allowed;
}
ul {
    list-style: none;
    padding: 0;
}
li {
    padding: 8px 0;
    border-bottom: 1px dashed #eee;
}
pre {
    background: #1e293b;
    color: #e2e8f0;
    padding: 8px;
    border-radius: 4px;
    font-size: 11px;
    overflow-x: auto;
}
code {
    font-size: 12px;
    color: #666;
}
</style>
