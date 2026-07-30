<template>
    <div class="bullet-screen-section">
        <div v-for="row in rows" :key="row" class="bullet-screen-row">
            <div class="bullet-screen-track" :style="trackStyle(row)">
                <div
                    v-for="(item, idx) in doubledItems"
                    :key="`${row}-${idx}`"
                    class="bullet-screen"
                >
                    <img :src="item.avatar || defaultAvatar" alt="" />
                    <div class="bullet-screen-text">
                        <span>{{ item.name }}</span>
                        <span>{{ item.time }}</span>
                    </div>
                    <div class="money">{{ item.amount }}</div>
                    <img :src="item.avatar || defaultAvatar" alt="" />
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import defaultAvatar from '@/assets/carousel/group-2.png'

const props = defineProps({
    items: { type: Array, required: true },
    rows: { type: Number, default: 2 },
    speed: { type: Number, default: 20 },
    direction: {
        type: String,
        default: 'left',
        validator: (v) => ['left', 'right'].includes(v),
    },
})

const doubledItems = computed(() => [...props.items, ...props.items])

function trackStyle(row) {
    const duration = props.speed + (row - 1) * 15
    const reverse = props.direction === 'right'
    return {
        animationDuration: `${duration}s`,
        animationDirection: reverse ? 'reverse' : 'normal',
    }
}
</script>

<style lang="less" scoped>
.bullet-screen-section {
    width: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.bullet-screen-row {
    width: 100%;
    overflow: hidden;
    white-space: nowrap;
    mask-image: linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%);
    -webkit-mask-image: linear-gradient(
        to right,
        transparent 0%,
        #000 8%,
        #000 92%,
        transparent 100%
    );
}

.bullet-screen-track {
    display: inline-flex;
    white-space: nowrap;
    animation-name: bullet-scroll;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
    will-change: transform;
}

.bullet-screen-track:hover {
    animation-play-state: paused;
}

.bullet-screen {
    display: inline-flex;
    align-items: center;
    margin-right: 20px;
    img {
        width: 30px;
        height: 30px;
        border-radius: 50%;
    }
    .bullet-screen-text {
        display: flex;
        flex-direction: column;
        font-size: 12px;
        transform: scale(0.833);
        line-height: 12px;
        color: #d3af37;
    }
    .money {
        font-size: 16px;
        font-weight: 500;
        color: #d3af37;
    }
}

@keyframes bullet-scroll {
    from {
        transform: translateX(0);
    }
    to {
        transform: translateX(-50%);
    }
}
</style>
