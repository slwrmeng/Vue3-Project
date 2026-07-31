<template>
    <div class="member">
        <SubPageHeader :bg="headerBg" />
        <SubPageHeader title="个人中心" />
        <SubPageHeader title="个人中心" :bg="headerBg" />
    </div>
</template>

<script setup>
import SubPageHeader from '@/components/SubPageHeader.vue'
import headerBg from '@/assets/profile/header-bg.gif'
</script>

<style lang="less" scoped>
.member {
    min-height: 100vh;
    background: #000;
}
</style>
