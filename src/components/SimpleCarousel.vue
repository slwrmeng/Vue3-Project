<template>
    <div
        ref="rootEl"
        class="simple-carousel"
        tabindex="0"
        @mouseenter="onMouseEnter"
        @mouseleave="onMouseLeave"
        @mousedown="onDragStart"
        @mousemove="onDragMove"
        @mouseup="onDragEnd"
        @touchstart="onDragStart"
        @touchend="onDragEnd"
        @touchcancel="onDragEnd"
    >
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

const TRANSITION_MS = 800
const DRAG_THRESHOLD = 0.15
const AUTOPLAY_RESUME_DELAY = 1500

const rootEl = ref(null)
const activeIndex = ref(props.initialIndex)
const isDragging = ref(false)
const isJumping = ref(false)
const dragOffsetPct = ref(0)
let timer = null
let resumeTimer = null
let dragStartX = 0
let dragMoved = false
let rootWidth = 0

const slides = computed(() => {
    if (!props.loop || props.images.length < 2) return props.images
    return [props.images[props.images.length - 1], ...props.images, props.images[0]]
})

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

function onTrackTransitionEnd(e) {
    if (e.propertyName !== 'transform') return
    if (!props.loop || props.images.length < 2) return
    const n = props.images.length
    if (activeIndex.value >= 0 && activeIndex.value < n) return
    const target = ((activeIndex.value % n) + n) % n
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

function onTouchMove(e) {
    if (!isDragging.value) return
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

    scheduleAutoplay()
}

onMounted(() => {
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
    height: 112px;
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
        pointer-events: none;
    }
}
</style>
