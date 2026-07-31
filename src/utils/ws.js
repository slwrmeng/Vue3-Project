/**
 * 极简 WebSocket 封装 —— 整个项目只暴露这一个文件
 *
 *  3 个 API:
 *    createWS(url, options)   初始化全局单例, 返回 { status, send, on, close }
 *      .status                Vue ref: 'idle' | 'connecting' | 'open' | 'closed'
 *      .send(action, payload) 发业务请求, 返回 Promise<{ code, data, ... }>
 *      .on(event, handler)    订阅 push 事件, 返回 unsubscribe
 *      .close()               主动断开
 *
 *  业务侧只需要:
 *    const resp = await ws.send('PHONE_LOGIN', { phoneCode: '+86', phoneNumber: '138...', code: '1234' })
 *    ws.on('MACHINE_UPDATE', (msg) => console.log(msg.data))
 */
import { ref, readonly } from 'vue'
import protobuf from 'protobufjs'
import bundle from '../proto-bundle.json'

// ============================================================
// 1) 加载 proto
// ============================================================
const root = protobuf.Root.fromJSON(bundle)
root.resolveAll()
const T = (n) => root.lookupType(n)
const Envelope = T('slot.common.Envelope')
const Response = T('slot.common.Response')
const PushMessage = T('slot.common.PushMessage')

// 公共 toObject 选项: long 转 number, 字段全部转 camelCase
const toOpts = { bytes: Array, longs: Number, defaults: true }
const snakeToCamel = (s) => s.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase())
const camelKeys = (v) => {
  if (v == null || typeof v !== 'object') return v
  if (v instanceof Uint8Array || ArrayBuffer.isView(v)) return v
  if (Array.isArray(v)) return v.map(camelKeys)
  const out = {}
  for (const k of Object.keys(v)) out[snakeToCamel(k)] = camelKeys(v[k])
  return out
}

// ============================================================
// 2) 路由表: action -> [module_oneof_field, body_oneof_field]
//    一个 action 字符串就对应到 proto 的具体位置
//    (来自 protos-all/*.proto 文件里的注释, 与服务端 WsActionEnum 对齐)
// ============================================================
const R = {
  // pubsub (匿名可用)
  PING: ['pubsub', 'ping'],
  SUBSCRIBE: ['pubsub', 'subscribe'],
  UNSUBSCRIBE: ['pubsub', 'unsubscribe'],

  // auth
  GUEST_LOGIN: ['auth', 'guestLogin'],
  PHONE_LOGIN: ['auth', 'phoneLogin'],
  EMAIL_LOGIN: ['auth', 'emailLogin'],
  USERNAME_LOGIN: ['auth', 'usernameLogin'],
  TOKEN_LOGIN: ['auth', 'tokenLogin'],
  REGISTER: ['auth', 'register'],
  LOGOUT: ['auth', 'logout'],
  SEND_CODE: ['auth', 'sendCode'],
  CAPTCHA_GET: ['auth', 'captchaGet'],
  CAPTCHA_VERIFY: ['auth', 'captchaVerify'],
  REFRESH_TOKEN: ['auth', 'refreshToken'],

  // user
  GET_USER_INFO: ['user', 'getUserInfo'],
  UPDATE_USER_INFO: ['user', 'updateUserInfo'],
  BIND_EMAIL: ['user', 'bindEmail'],
  BIND_PHONE: ['user', 'bindPhone'],
  CHANGE_PASSWORD: ['user', 'changePassword'],
  UPLOAD_AVATAR: ['user', 'uploadAvatar'],

  // referral
  REFERRAL_MY_STATS: ['referral', 'referralMyStats'],

  // home
  GAME_LIST: ['home', 'gameList'],
  GET_BANNER_LIST: ['home', 'bannerList'],
  JACKPOT_LATEST: ['home', 'jackpotLatest'],
  GAME_BONUS_RANKING: ['home', 'gameBonusRanking'],
  GET_JUMP_URL: ['home', 'jumpUrl'],

  // game
  HALL_INFO: ['game', 'hallInfo'],
  ROOM_INFO: ['game', 'roomInfo'],

  // golden_century (oneof module 字段名是 'golden_century', package 是 slot.goldencentury)
  MACHINE_LOGIN: ['golden_century', 'machineLogin'],
  MACHINE_LOGOUT: ['golden_century', 'machineLogout'],
  SPIN: ['golden_century', 'spin'],
  SET_BET: ['golden_century', 'setBet'],
  SET_LINES: ['golden_century', 'setLines'],
  SET_MULTIPLIER: ['golden_century', 'setMultiplier'],

  // vip
  VIP_INFO: ['vip', 'vipInfo'],
  VIP_LEVEL_LIST: ['vip', 'vipLevelList'],
  VIP_CLAIM_BONUS: ['vip', 'vipClaimBonus'],
  VIP_REBATE_INFO: ['vip', 'vipRebateInfo'],
  VIP_REBATE_LIST: ['vip', 'vipRebateList'],
  VIP_REBATE_CLAIM: ['vip', 'vipRebateClaim'],
  VIP_REBATE_CLAIM_ALL: ['vip', 'vipRebateClaimAll'],
  INVITE_REBATE_LIST: ['vip', 'inviteRebateList'],

  // withdraw
  WITHDRAW_CHANNEL_LIST: ['withdraw', 'channelList'],
  WITHDRAW_APPLY: ['withdraw', 'apply'],
  WITHDRAW_INFO: ['withdraw', 'info'],

  // trans
  TRANSACTION_QUERY: ['trans', 'transactionQuery'],

  // wallet
  GET_WALLET_BALANCE: ['wallet', 'getWalletBalance'],
  DEPOSIT_RECORDS: ['wallet', 'depositRecords'],
  WITHDRAW_RECORDS: ['wallet', 'withdrawRecords'],
  DIAMOND_EXCHANGE: ['wallet', 'diamondExchange'],
  DIAMOND_EXCHANGE_RATE: ['wallet', 'diamondExchangeRate'],
  DIAMOND_EXCHANGE_RECORDS: ['wallet', 'diamondExchangeRecords'],
  WELFARE_RECORDS: ['wallet', 'welfareRecords'],

  // activity
  ACTIVITY_LIST: ['activity', 'activityList'],
  ACTIVITY_BANNER_LIST: ['activity', 'activityBannerList'],
  GET_REFERRAL_ACTIVITY_LINK: ['activity', 'referralActivityLink'],
  SIGN_ACTIVITY_INFO: ['activity', 'signActivityInfo'],
  SIGN_ACTIVITY_SIGN: ['activity', 'signActivitySign'],
  GET_ACTIVITY_DETAIL: ['activity', 'activityDetail'],

  // recharge
  RECHARGE_CHANNEL_LIST: ['recharge', 'channelList'],
  RECHARGE_APPLY: ['recharge', 'apply'],
}

const pkg = (m) => m.replace(/_/g, '') // golden_century -> goldencentury
const cap = (s) => s[0].toUpperCase() + s.slice(1)

// ============================================================
// 3) 编码 Envelope
// ============================================================
function build(action, payload = {}) {
  const route = R[action]
  if (!route) throw new Error(`[ws] unknown action: ${action}`)
  const [module, body] = route

  // 内层模块 Request 消息
  const reqType = T(`slot.${pkg(module)}.${cap(module)}Request`)
  const inner = reqType.create({ [body]: payload })

  // 外层 Envelope
  return Envelope.encode(Envelope.create({
    action,
    request_id: `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    schema_version: 1,
    [module]: inner,
  })).finish()
}

// ============================================================
// 4) 解码 Response / PushMessage (输出 camelCase)
// ============================================================
function pickOneof(type, plain, name) {
  const o = type.oneofs?.[name]
  if (!o) return null
  for (const f of o.fieldsArray) if (Object.prototype.hasOwnProperty.call(plain, f.name)) return f.name
  return null
}

function decodeResponse(bytes) {
  const plain = Response.toObject(Response.decode(bytes), toOpts)
  const moduleRaw = pickOneof(Response, plain, 'module')
  let bodyRaw = null, data = null
  if (moduleRaw && plain[moduleRaw]) {
    const respType = T(`slot.${pkg(moduleRaw)}.${cap(moduleRaw)}Response`)
    const ip = respType.toObject(plain[moduleRaw], toOpts)
    bodyRaw = pickOneof(respType, ip, 'body')
    data = bodyRaw ? camelKeys(ip[bodyRaw]) : null
  }
  return {
    requestId: plain.request_id,
    action: plain.action,
    code: plain.code,
    message: plain.message,
    timestamp: Number(plain.timestamp) || 0,
    module: moduleRaw ? snakeToCamel(moduleRaw) : null,
    body: bodyRaw ? snakeToCamel(bodyRaw) : null,
    data,
  }
}

function decodePush(bytes) {
  const plain = PushMessage.toObject(PushMessage.decode(bytes), toOpts)
  const bodyRaw = pickOneof(PushMessage, plain, 'body')
  let data = null
  if (bodyRaw && plain[bodyRaw]) {
    const evtType = T(`slot.push.${cap(snakeToCamel(bodyRaw))}`)
    data = camelKeys(evtType.toObject(plain[bodyRaw], toOpts))
  }
  return {
    topic: plain.topic,
    event: plain.event,
    timestamp: Number(plain.timestamp) || 0,
    type: bodyRaw ? snakeToCamel(bodyRaw) : null,
    data,
  }
}

// ============================================================
// 5) Client 类
// ============================================================
class Client {
  constructor(url, { token = '', heartbeatMs = 25000, maxBackoffMs = 30000, timeoutMs = 15000 } = {}) {
    this._url = url
    this._token = token
    this._heartbeatMs = heartbeatMs
    this._maxBackoffMs = maxBackoffMs
    this._timeoutMs = timeoutMs

    this._ws = null
    this._status = ref('idle') // idle | connecting | open | closed
    this._backoff = 1000
    this._stopped = false
    this._pending = new Map() // requestId -> { resolve, reject, timer }
    this._listeners = new Map() // event -> Set<fn>
    this._heartbeatTimer = null
    this._reconnectTimer = null
  }

  get status() { return this._status }

  // ----- 订阅 push 事件 -----
  on(event, fn) {
    if (!this._listeners.has(event)) this._listeners.set(event, new Set())
    this._listeners.get(event).add(fn)
    return () => this._listeners.get(event)?.delete(fn)
  }
  _emit(event, msg) {
    const set = this._listeners.get(event)
    if (set) for (const fn of set) try { fn(msg) } catch (e) { console.error('[ws] handler err', e) }
  }

  // ----- 业务请求 -----
  send(action, payload = {}, { timeout } = {}) {
    if (this._status.value !== 'open') {
      return Promise.reject(new Error(`[ws] send "${action}" while status=${this._status.value}`))
    }
    const bytes = build(action, payload)
    return new Promise((resolve, reject) => {
      // 从编码里偷出 request_id 比较麻烦, 这里 decode 一次提取 (仅开发期, 高频场景自己缓存)
      const env = Envelope.decode(bytes)
      const requestId = env.request_id
      const timer = setTimeout(() => {
        if (this._pending.has(requestId)) {
          this._pending.delete(requestId)
          reject(new Error(`[ws] timeout: ${action}`))
        }
      }, timeout ?? this._timeoutMs)
      this._pending.set(requestId, { resolve, reject, timer, action })
      try { this._ws.send(bytes) } catch (e) {
        clearTimeout(timer)
        this._pending.delete(requestId)
        reject(e)
      }
    })
  }

  // ----- 关闭 -----
  close() {
    this._stopped = true
    this._clearTimers()
    if (this._ws) try { this._ws.close(1000, 'bye') } catch {}
  }

  // ----- 内部 -----
  _setStatus(s) {
    if (this._status.value === s) return
    this._status.value = s
    this._emit('status', s)
  }

  _connect() {
    this._stopped = false
    this._open()
  }

  _open() {
    this._setStatus('connecting')
    const sep = this._url.includes('?') ? '&' : '?'
    const url = this._token ? `${this._url}${sep}token=${encodeURIComponent(this._token)}` : this._url
    const ws = new WebSocket(url)
    ws.binaryType = 'arraybuffer'
    this._ws = ws
    ws.onopen = () => {
      this._backoff = 1000
      this._setStatus('open')
      this._startHeartbeat()
    }
    ws.onmessage = (ev) => this._onMessage(ev.data)
    ws.onerror = () => this._emit('error')
    ws.onclose = () => {
      this._clearTimers()
      this._setStatus('closed')
      this._rejectAll(new Error('ws closed'))
      if (!this._stopped) this._scheduleReconnect()
    }
  }

  _scheduleReconnect() {
    const delay = this._backoff
    this._setStatus('connecting')
    this._reconnectTimer = setTimeout(() => {
      this._reconnectTimer = null
      this._open()
    }, delay)
    this._backoff = Math.min(this._backoff * 2, this._maxBackoffMs)
  }

  _startHeartbeat() {
    this._clearHeartbeat()
    this._heartbeatTimer = setInterval(() => {
      if (this._status.value !== 'open') return
      this.send('PING', {}).catch(() => {}) // 心跳失败不抛
    }, this._heartbeatMs)
  }

  _clearHeartbeat() {
    if (this._heartbeatTimer) { clearInterval(this._heartbeatTimer); this._heartbeatTimer = null }
  }
  _clearTimers() {
    this._clearHeartbeat()
    if (this._reconnectTimer) { clearTimeout(this._reconnectTimer); this._reconnectTimer = null }
  }

  _rejectAll(err) {
    for (const [, p] of this._pending) { clearTimeout(p.timer); p.reject(err) }
    this._pending.clear()
  }

  _onMessage(data) {
    const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data)
    // 先按 Response 解, 失败再按 PushMessage 解
    try {
      const resp = decodeResponse(bytes)
      const p = this._pending.get(resp.requestId)
      if (!p) return // 没有对应的请求 (可能是 push), 忽略
      this._pending.delete(resp.requestId)
      clearTimeout(p.timer)
      if (resp.code === 200) p.resolve(resp)
      else {
        const e = new Error(resp.message || `code=${resp.code}`)
        e.code = resp.code; e.action = resp.action; e.response = resp
        p.reject(e)
      }
    } catch {
      try {
        const push = decodePush(bytes)
        this._emit(push.event, push)
      } catch (e) {
        console.error('[ws] decode failed', e)
      }
    }
  }
}

// ============================================================
// 6) 单例 + Vue 暴露
// ============================================================
let _instance = null
let _public = null

export function createWS(url, options) {
  if (_public) return _public
  if (!url) throw new Error('[ws] createWS: url is required')
  _instance = new Client(url, options)
  _public = {
    status: readonly(_instance.status),
    send: _instance.send.bind(_instance),
    on: _instance.on.bind(_instance),
    close: _instance.close.bind(_instance),
  }
  return _public
}

export function useWS() {
  if (!_public) throw new Error('[ws] useWS: 请先在 main.js 调 createWS()')
  return _public
}
