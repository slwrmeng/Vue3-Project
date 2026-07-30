<template>
    <div ref="rootEl" class="simple-carousel" tabindex="0" @mouseenter="onMouseEnter" @mouseleave="onMouseLeave"
        @mousedown="onDragStart" @mousemove="onDragMove" @mouseup="onDragEnd" @touchstart="onDragStart"
        @touchend="onDragEnd" @touchcancel="onDragEnd">
        <div class="sc-track" :style="trackStyle" @transitionend="onTrackTransitionEnd">
            <div v-for="(img, i) in slides" :key="i" class="sc-slide">
                <img :src="img.url" :alt="img.alt" draggable="false" />
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
    images: { type: Array, required: true },
    initialIndex: { type: Number, default: 0 },
    autoplayDelay: { type: Number, default: 5000 },
    loop: { type: Boolean, default: true },
})

const TRANSITION_MS = 800 // 过渡时长（加长到 0.6s，更有质感）
const DRAG_THRESHOLD = 0.15 // 15% 容器宽度
const AUTOPLAY_RESUME_DELAY = 1500 // hover 离开 / 拖动结束后延迟启动自动播放

const rootEl = ref(null)
const activeIndex = ref(props.initialIndex)
const isDragging = ref(false)
const isJumping = ref(false) // 循环模式：动画结束后立即跳回真实索引
const dragOffsetPct = ref(0)
let timer = null
let resumeTimer = null // 延迟重启自动播放的 timer
let dragStartX = 0
let dragMoved = false
let rootWidth = 0

// 循环模式时复制首尾，做无缝循环
const slides = computed(() => {
    if (!props.loop || props.images.length < 2) return props.images
    return [
        props.images[props.images.length - 1],
        ...props.images,
        props.images[0],
    ]
})

// track 实际显示位置（复制首尾后偏移 +1）
const realIndex = computed(() => {
    if (!props.loop || props.images.length < 2) return activeIndex.value
    return activeIndex.value + 1
})

const trackStyle = computed(() => {
    const transition =
        isDragging.value || isJumping.value
            ? 'none'
            : `transform ${TRANSITION_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`
    return {
        transform: `translateX(${-realIndex.value * 100 + dragOffsetPct.value}%)`,
        transition,
    }
})

// 循环模式：activeIndex 允许临时超出 [0, n-1]
// 目的：让 track 滑到 slides 的「复制首/尾」位置，transitionend 后再 mod 回真实索引
// 非循环模式：硬限制在 [0, n-1]
function next() {
    const n = props.images.length
    if (props.loop) {
        activeIndex.value++
    } else if (activeIndex.value < n - 1) {
        activeIndex.value++
    }
}

function prev() {
    const n = props.images.length
    if (props.loop) {
        activeIndex.value--
    } else if (activeIndex.value > 0) {
        activeIndex.value--
    }
}

// 循环模式：track 过渡结束后从复制品立即跳回真实索引
function onTrackTransitionEnd(e) {
    if (e.propertyName !== 'transform') return
    if (!props.loop || props.images.length < 2) return

    const n = props.images.length
    // 已在合法范围，跳过
    if (activeIndex.value >= 0 && activeIndex.value < n) return

    const target = ((activeIndex.value % n) + n) % n // 双重取模，处理负数
    isJumping.value = true
    requestAnimationFrame(() => {
        activeIndex.value = target
        requestAnimationFrame(() => {
            isJumping.value = false
        })
    })
}

function startAutoplay() {
    clearResumeTimer()
    if (timer || props.autoplayDelay <= 0) return
    timer = setInterval(next, props.autoplayDelay)
}

function stopAutoplay() {
    if (timer) {
        clearInterval(timer)
        timer = null
    }
}

function clearResumeTimer() {
    if (resumeTimer) {
        clearTimeout(resumeTimer)
        resumeTimer = null
    }
}

// 延迟启动自动播放（hover 离开或拖动结束后）
function scheduleAutoplay() {
    clearResumeTimer()
    if (props.autoplayDelay <= 0) return
    resumeTimer = setTimeout(startAutoplay, AUTOPLAY_RESUME_DELAY)
}

function onMouseEnter() {
    stopAutoplay()
    clearResumeTimer()
}

function onMouseLeave() {
    if (isDragging.value) onDragEnd()
    scheduleAutoplay()
}

function getPointerX(e) {
    return e.touches ? e.touches[0].clientX : e.clientX
}

function onDragStart(e) {
    if (!rootEl.value) return
    // 用户开始拖动：立即把 activeIndex mod 回 [0, n-1]
    // 复制品和真实品是同一张图，紧接着 isDragging=true 会屏蔽过渡，瞬跳不可见
    // 这样拖动期间 activeIndex 始终合法，不会越界累积
    if (props.loop && props.images.length >= 2) {
        const n = props.images.length
        if (activeIndex.value < 0 || activeIndex.value >= n) {
            activeIndex.value = ((activeIndex.value % n) + n) % n
        }
    }
    dragStartX = getPointerX(e)
    dragMoved = false
    isDragging.value = true
    dragOffsetPct.value = 0
    rootWidth = rootEl.value.offsetWidth || 1
    stopAutoplay()
    clearResumeTimer()
}

function onDragMove(e) {
    if (!isDragging.value) return
    const dx = getPointerX(e) - dragStartX
    if (Math.abs(dx) > 5) dragMoved = true
    dragOffsetPct.value = (dx / rootWidth) * 100
}

// touchmove 必须 non-passive 才能 preventDefault，单独 addEventListener 绑定
function onTouchMove(e) {
    if (!isDragging.value) return
    // 水平拖动时阻止浏览器默认左右滑切（页面后退）
    if (Math.abs(dragOffsetPct.value) > 1) e.preventDefault()
    onDragMove(e)
}

function onDragEnd() {
    if (!isDragging.value) return
    const shouldNext = dragOffsetPct.value < -DRAG_THRESHOLD * 100
    const shouldPrev = dragOffsetPct.value > DRAG_THRESHOLD * 100

    isDragging.value = false
    dragOffsetPct.value = 0

    if (shouldNext) next()
    else if (shouldPrev) prev()

    // 拖动结束后延迟重启自动播放，避免翻页后立刻又自动翻
    scheduleAutoplay()
}

onMounted(() => {
    // touchmove 必须 non-passive，否则 preventDefault 无效
    rootEl.value?.addEventListener('touchmove', onTouchMove, { passive: false })
    startAutoplay()
})

onBeforeUnmount(() => {
    rootEl.value?.removeEventListener('touchmove', onTouchMove)
    stopAutoplay()
    clearResumeTimer()
})
</script>

<style lang="less" scoped>
.simple-carousel {
    position: relative;
    width: 100%;
    max-width: 900px;
    margin: 0 auto;
    border-radius: 8px;
    overflow: hidden;
    background: #fff;
    outline: none;
    touch-action: pan-y;
    user-select: none;

    &:focus-visible {
        box-shadow: 0 0 0 2px #42b883;
    }
}

.sc-track {
    display: flex;
    height: 100%;
    will-change: transform;
}

.sc-slide {
    flex: 0 0 100%;
    width: 100%;
    height: 100%;
    background: #fff;
    display: flex;
    justify-content: center;
    align-items: center;

    img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        -webkit-user-drag: none;
        user-drag: none;
        pointer-events: none;
    }
}
</style>