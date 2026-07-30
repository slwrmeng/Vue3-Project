<template>
    <div class="home">
        <section class="demo-section">
            <h2 class="demo-title">3D Coverflow 轮播</h2>
            <CoverflowCarousel :images="picsumImages" :initial-slide="1" />
        </section>

        <section class="demo-section">
            <h2 class="demo-title">横幅轮播（本地图片）</h2>
            <SimpleCarousel :images="bannerImages" :autoplay-delay="4000" />
        </section>
    </div>
</template>

<script setup>
import CoverflowCarousel from '@/components/CoverflowCarousel.vue'
import SimpleCarousel from '@/components/SimpleCarousel.vue'

import banner1 from '@/assets/carousel/mask-group-1.jpg'
import banner2 from '@/assets/carousel/mask-group-2.jpg'
import banner3 from '@/assets/carousel/mask-group-3.jpg'
import banner4 from '@/assets/carousel/mask-group-4.jpg'
import banner5 from '@/assets/carousel/mask-group-5.jpg'

const picsumImages = Array.from({ length: 9 }, (_, i) => ({
    url: `https://picsum.photos/300/300?random=${i + 1}`,
    alt: `Picsum ${i + 1}`,
}))

const bannerImages = [
    { url: banner1, alt: 'Banner 1' },
    { url: banner2, alt: 'Banner 2' },
    { url: banner3, alt: 'Banner 3' },
    { url: banner4, alt: 'Banner 4' },
    { url: banner5, alt: 'Banner 5' },
]
</script>

<style lang="less" scoped>
.home {
    padding: 40px 24px;
    display: flex;
    flex-direction: column;
    gap: 60px;
}

.demo-section {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.demo-title {
    margin: 0 0 20px;
    font-size: 18px;
    font-weight: 500;
    color: #555;
}
</style>
