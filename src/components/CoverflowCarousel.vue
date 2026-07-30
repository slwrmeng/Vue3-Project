<template>
    <div class="coverflow" @click="handleClick" @mouseenter="stopAutoplay" @mouseleave="onMouseLeave"
        @mousedown="onDragStart" @mousemove="onDragMove" @mouseup="onDragEnd" @touchstart.passive="onDragStart"
        @touchmove.passive="onDragMove" @touchend="onDragEnd">
        <div v-for="(img, i) in images" :key="i" class="coverflow-slide" :style="getSlideStyle(i)">
            <img :src="img.url" :alt="img.alt" draggable="false" />
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
    images: { type: Array, required: true },
    initialSlide: { type: Number, default: 0 },
    autoplayDelay: { type: Number, default: 10000 },
})

const activeIndex = ref(props.initialSlide)
const isDragging = ref(false)
const dragOffset = ref(0)
let timer = null

function next() {
    activeIndex.value = (activeIndex.value + 1) % props.images.length
}

function startAutoplay() {
    if (timer) return
    timer = setInterval(next, props.autoplayDelay)
}

function stopAutoplay() {
    if (timer) {
        clearInterval(timer)
        timer = null
    }
}

function handleClick(event) {
    if (dragMoved) return // 拖动后不触发点击切换
    const slideEl = event.target.closest('.coverflow-slide')
    if (!slideEl) return
    const slides = Array.from(slideEl.parentElement.children)
    const index = slides.indexOf(slideEl)
    if (index >= 0) activeIndex.value = index
}

// 拖动 / 触摸滑动支持
const SLIDE_WIDTH = 200 // 与 CSS .coverflow-slide 宽度一致
const DRAG_THRESHOLD = 0.25 // 超过 1/4 slide 宽度才切换
let dragStartX = 0
let dragMoved = false

function getPointerX(e) {
    return e.touches ? e.touches[0].clientX : e.clientX
}

function onDragStart(e) {
    dragStartX = getPointerX(e)
    dragMoved = false
    isDragging.value = true
    dragOffset.value = 0
    stopAutoplay()
}

function onDragMove(e) {
    if (!isDragging.value) return
    const dx = getPointerX(e) - dragStartX
    if (Math.abs(dx) > 5) dragMoved = true
    dragOffset.value = dx / SLIDE_WIDTH
}

function onDragEnd() {
    if (!isDragging.value) return
    if (dragOffset.value > DRAG_THRESHOLD) {
        activeIndex.value =
            (activeIndex.value - 1 + props.images.length) % props.images.length
    } else if (dragOffset.value < -DRAG_THRESHOLD) {
        activeIndex.value = (activeIndex.value + 1) % props.images.length
    }
    dragOffset.value = 0
    isDragging.value = false
}

function onMouseLeave() {
    onDragEnd()
    startAutoplay()
}

onMounted(startAutoplay)
onUnmounted(stopAutoplay)

// 计算每个 slide 的 3D 变换
function getSlideStyle(i) {
    const n = props.images.length
    let offset = i - activeIndex.value
    // wrap 到 [-n/2, n/2] 区间,模拟无限循环
    if (offset > n / 2) offset -= n
    if (offset < -n / 2) offset += n

    const effective = offset + dragOffset.value

    const rotateY = effective * 50 // 激活 ±0°, 邻近 ±50°, 远端 ±100°
    const translateX = effective * 90 // 横向偏移,正负拉开距离
    const translateZ = -Math.abs(effective) * 150 // 中间 0, 远处更靠后
    const scale = offset === 0 ? 1 : Math.max(0.55, 1 - Math.abs(offset) * 0.25)
    const zIndex = -Math.abs(offset)
    const opacity = Math.abs(offset) > 2 ? 0 : 1

    const transition = isDragging.value
        ? 'none'
        : 'transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.5s ease'

    return {
        transform: `translateY(-50%) translateX(calc(-50% + ${translateX}%)) translateZ(${translateZ}px) rotateY(${-rotateY}deg) scale(${scale})`,
        zIndex,
        opacity,
        transition,
    }
}
</script>

<style lang="less" scoped>
.coverflow {
    position: relative;
    width: 100%;
    height: 300px;
    perspective: 1200px;
    perspective-origin: 50% 50%;
    cursor: grab;
    user-select: none;
    touch-action: pan-y;
    overflow: hidden;

    &:active {
        cursor: grabbing;
    }
}

.coverflow-slide {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 200px;
    height: 300px;
    transform-style: preserve-3d;
    transition:
        transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94),
        opacity 0.5s ease;
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);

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