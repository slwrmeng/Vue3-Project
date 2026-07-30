<template>
    <div class="simple-carousel" tabindex="0" @mouseenter="stopAutoplay" @mouseleave="startAutoplay"
        @keydown.left="prev" @keydown.right="next"
        @touchstart.passive="onTouchStart" @touchmove.passive="onTouchMove" @touchend="onTouchEnd">
        <div class="simple-carousel-viewport" @mousedown="onDragStart" @mousemove="onDragMove"
            @mouseup="onDragEnd" @mouseleave="onDragEnd" @click="handleClick">
            <div class="simple-carousel-track" :style="trackStyle">
                <div v-for="(img, i) in extendedImages" :key="i" class="simple-carousel-slide">
                    <img :src="img.url" :alt="img.alt" draggable="false" />
                </div>
            </div>
        </div>


    </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'

const props = defineProps({
    images: { type: Array, required: true },
    initialIndex: { type: Number, default: 0 },
    autoplayDelay: { type: Number, default: 5000 },
    loop: { type: Boolean, default: true },
})

// 真实 slide 在 [realStart, realEnd] 区间
// 0 = 克隆的最后一张, realEnd+1 = 克隆的第一张(用于无缝循环)
const realStart = 1
const realEnd = props.images.length
const initialIdx = Math.min(props.initialIndex, props.images.length - 1)
const activeIndex = ref(realStart + initialIdx)
let timer = null

// track 多渲染首尾各 1 张克隆,实现无缝循环
const extendedImages = computed(() => [
    props.images[props.images.length - 1],
    ...props.images,
    props.images[0],
])

// 瞬移开关: 进入克隆区时关闭 transition, 跳回真实边界后恢复
const transitionEnabled = ref(true)

const trackStyle = computed(() => ({
    transform: `translateX(${-activeIndex.value * 100 + dragOffsetPct.value}%)`,
    transition: !isDragging.value && transitionEnabled.value
        ? 'transform 0.5s ease'
        : 'none',
}))

function next() {
    if (props.loop) {
        activeIndex.value++
    } else if (activeIndex.value < realEnd) {
        activeIndex.value++
    }
}

function prev() {
    if (props.loop) {
        activeIndex.value--
    } else if (activeIndex.value > realStart) {
        activeIndex.value--
    }
}

// 进入克隆区 (0 / realEnd+1) 时,关闭 transition 瞬移回真实边界,再恢复 transition
watch(activeIndex, (newIdx) => {
    if (newIdx === 0 || newIdx === realEnd + 1) {
        transitionEnabled.value = false
        nextTick(() => {
            activeIndex.value = newIdx === 0 ? realEnd : realStart
            nextTick(() => {
                transitionEnabled.value = true
            })
        })
    }
})

function startAutoplay() {
    if (timer || props.autoplayDelay <= 0) return
    timer = setInterval(next, props.autoplayDelay)
}

function stopAutoplay() {
    if (timer) {
        clearInterval(timer)
        timer = null
    }
}

onMounted(startAutoplay)
onUnmounted(stopAutoplay)

// 拖拽 / 触摸通用逻辑
const SLIDE_DRAG_THRESHOLD = 0.15 // 滑过 15% 宽度算切换
const isDragging = ref(false)
const dragOffsetPct = ref(0) // 百分比 (-100 ~ 100)
let dragStartX = 0
let dragMoved = false

function getPointerX(e) {
    return e.touches ? e.touches[0].clientX : e.clientX
}

function onDragStart(e) {
    if (e.touches && e.touches.length !== 1) return
    isDragging.value = true
    dragStartX = getPointerX(e)
    dragOffsetPct.value = 0
    dragMoved = false
    stopAutoplay()
}

function onDragMove(e) {
    if (!isDragging.value) return
    const dx = getPointerX(e) - dragStartX
    const trackWidth = e.currentTarget.offsetWidth || 1
    dragOffsetPct.value = (dx / trackWidth) * 100
    if (Math.abs(dx) > 5) dragMoved = true
}

function onDragEnd() {
    if (!isDragging.value) return
    isDragging.value = false
    if (dragOffsetPct.value < -SLIDE_DRAG_THRESHOLD * 100) {
        next()
    } else if (dragOffsetPct.value > SLIDE_DRAG_THRESHOLD * 100) {
        prev()
    }
    dragOffsetPct.value = 0
    startAutoplay()
}

// 触摸时阻止浏览器默认手势（仅横向）
function onTouchStart(e) {
    if (e.touches.length === 1) e.preventDefault?.()
    onDragStart(e)
}

function onTouchMove(e) {
    if (e.touches.length === 1) e.preventDefault?.()
    onDragMove(e)
}

function onTouchEnd() {
    onDragEnd()
}

function handleClick(e) {
    // 拖动后不触发点击
    if (dragMoved) {
        e.preventDefault()
        dragMoved = false
    }
}

// 暴露给键盘 / 上层
defineExpose({ next, prev })
</script>

<style lang="less" scoped>
.simple-carousel {
    position: relative;
    max-width: 900px;
    width: 100%;
    margin: 0 auto;
    outline: none;

    &:focus-visible {
        box-shadow: 0 0 0 3px rgba(64, 158, 255, 0.4);
    }
}

.simple-carousel-viewport {
    overflow: hidden;
    border-radius: 8px;
    background: #f5f5f5;
    cursor: grab;
    user-select: none;

    &:active {
        cursor: grabbing;
    }
}

.simple-carousel-track {
    display: flex;
    will-change: transform;
}

.simple-carousel-slide {
    flex: 0 0 100%;
    width: 100%;

    img {
        display: block;
        width: 100%;
        height: auto;
        -webkit-user-drag: none;
        user-drag: none;
        pointer-events: none;
    }
}
</style>
