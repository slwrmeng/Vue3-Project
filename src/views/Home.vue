<template>
    <div class="home">
        <section class="SimpleCarousel-section">
            <SimpleCarousel :images="bannerImages" :autoplay-delay="4000" />
        </section>

        <section class="CoverflowCarousel-section">
            <CoverflowCarousel :images="picsumImages" :initial-slide="1" />
        </section>

        <BulletScreen :items="bulletItems" :rows="2" :speed="15" />
    </div>
</template>

<script setup>
import CoverflowCarousel from '@/components/CoverflowCarousel.vue'
import SimpleCarousel from '@/components/SimpleCarousel.vue'
import BulletScreen from '@/components/BulletScreen.vue'

import carousel from '@/assets/carousel/image-699.png'

import banner1 from '@/assets/carousel/mask-group-1.jpg'
import banner2 from '@/assets/carousel/mask-group-2.jpg'
import banner3 from '@/assets/carousel/mask-group-3.jpg'
import banner4 from '@/assets/carousel/mask-group-4.jpg'
import banner5 from '@/assets/carousel/mask-group-5.jpg'

const picsumImages = Array.from({ length: 9 }, (_, i) => ({
    url: carousel,
    alt: 'Carousel',
}))

const bannerImages = [
    { url: banner1, alt: 'Banner 1' },
    { url: banner2, alt: 'Banner 2' },
    { url: banner3, alt: 'Banner 3' },
    { url: banner4, alt: 'Banner 4' },
    { url: banner5, alt: 'Banner 5' },
]

const bulletItems = [
    { name: 'Damon Peter', time: '2mins ago', amount: '$2000' },
    { name: 'Sarah Lee', time: '5mins ago', amount: '$1500' },
    { name: 'Mike Chen', time: '8mins ago', amount: '$3200' },
    { name: 'Emma Wang', time: '12mins ago', amount: '$980' },
    { name: 'Carlos Diaz', time: '15mins ago', amount: '$4200' },
    { name: 'Yuki Tanaka', time: '20mins ago', amount: '$1800' },
    { name: 'Olivia Brown', time: '25mins ago', amount: '$2500' },
    { name: 'Liam Smith', time: '30mins ago', amount: '$1100' },
]
</script>

<style lang="less" scoped>
.home {
    padding: 54px 12px;
    display: flex;
    flex-direction: column;
    background-color: #000000;
    height: 100vh;
}

.SimpleCarousel-section {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.CoverflowCarousel-section {
    margin-top: 46px;
    margin-bottom: 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
}
</style>
