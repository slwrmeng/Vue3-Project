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
                        <span class="name">{{ item.name }}</span>
                        <span class="time">{{ item.time }}</span>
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
    speed: { type: Number, default: 30 },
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
    gap: 4px;
    mask-image: linear-gradient(to right, transparent 0%, #000 30%, #000 70%, transparent 100%);
    -webkit-mask-image: linear-gradient(
        to right,
        transparent 0%,
        #000 30%,
        #000 70%,
        transparent 100%
    );
}

.bullet-screen-row {
    width: 100%;
    overflow: hidden;
    white-space: nowrap;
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
        transform: scale(0.6);
        line-height: 12px;
        margin: 0 -10px;
        width: 64px;
        .name,
        .time {
            display: inline-block;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .name {
            color: #bd9b2a;
        }
        .time {
            color: #776318;
        }
    }
    .money {
        font-size: 14px;
        font-weight: 500;
        color: #b9992f;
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
