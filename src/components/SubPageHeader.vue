<template>
    <div class="sub-page-header" :class="{ 'has-bg': bg }" :style="bgStyle">
        <button type="button" class="sub-page-header__back" :aria-label="backLabel" @click="onBack">
            <img class="sub-page-header__back-icon" src="/icons/chevron-left.svg" alt="" />
        </button>

        <div class="sub-page-header__center">
            <slot>
                <h1 class="sub-page-header__title">{{ title }}</h1>
            </slot>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
    title: { type: String, default: '个人中心' },
    backLabel: { type: String, default: '返回' },
    /** 头部背景图 URL（GIF/图片），有传则铺满整个 header */
    bg: { type: String, default: '' },
})

const router = useRouter()

const bgStyle = computed(() =>
    props.bg
        ? {
              backgroundImage: `url(${props.bg})`,
          }
        : {},
)

function onBack() {
    router.push('/')
}
</script>

<style lang="less" scoped>
.sub-page-header {
    position: relative;
    height: 56px;
    padding: 54px 16px 0;
    display: flex;
    align-items: center;
    color: #d8a73c;
    background-color: transparent;
    background-repeat: repeat-x;
    background-position: center;
    background-size: auto 100%;
    overflow: hidden;

    // 顶部一道高光
    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 16px;
        right: 16px;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.25), transparent);
        pointer-events: none;
        z-index: 2;
    }

    // 当有背景图时，叠一层暗色蒙版，让标题和返回按钮更清晰
    &.has-bg::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(0, 0, 0, 0.2) 0%, rgba(0, 0, 0, 0.35) 100%);
        pointer-events: none;
        z-index: 1;
    }

    &__back {
        flex: 0 0 auto;
        position: relative;
        z-index: 3;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        background: transparent;
        border: 0;
        color: #d8a73c;
        cursor: pointer;
        border-radius: 50%;
        transition: background 0.2s ease;

        &:hover {
            background: rgba(216, 167, 60, 0.15);
        }

        &:active {
            transform: scale(0.92);
        }

        svg,
        &-icon {
            width: 22px;
            height: 22px;
            display: block;
        }
    }

    &__center {
        position: absolute;
        inset: 54px 0 0 0;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
        z-index: 3;

        :slotted(*) {
            pointer-events: auto;
        }
    }

    &__title {
        margin: 0;
        font-size: 16px;
        font-weight: 700;
        letter-spacing: 2px;
        color: #d8a73c;
        text-shadow:
            0.5px 0 0 currentColor,
            -0.5px 0 0 currentColor,
            0 0.5px 0 currentColor,
            0 -0.5px 0 currentColor,
            0 0 12px rgba(216, 167, 60, 0.35);
        white-space: nowrap;
    }
}
</style>
