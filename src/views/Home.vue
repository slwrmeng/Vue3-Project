<template>
    <CoverflowCarousel :images="images" :initial-slide="1" />
</template>

<script setup>
import CoverflowCarousel from '@/components/CoverflowCarousel.vue'

const images = Array.from({ length: 9 }, (_, i) => ({
    url: `https://picsum.photos/300/300?random=${i + 1}`,
    alt: `Slide ${i + 1}`,
}))
</script>

<style lang="less" scoped></style>