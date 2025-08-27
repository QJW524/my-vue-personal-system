<template>
  <Header></Header>
  <div class="content">
    <LeftMenu :menuList="navList" @clickMenuItem="clickMenuItem"></LeftMenu>
    <div class="center-content">
      <router-view></router-view>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import Header from "@/components/biz/header/index.vue";
import LeftMenu from "@/components/biz/leftMenu/index.vue"
import { useRouter } from "vue-router";

interface ListItem {
  name: string,
  path: string
}
const router = useRouter()

// <ListItem[]>
const navList = ref<any>([
  { name: 'home', path: 'home' },
  { name: 'demo', path: 'demo' },
  { name: 'infinite-scrolling', path: 'infiniteScrolling' },
  { name: 'UI-Component', path: 'ui' },
  { name: 'waveGeneration', path: 'waveGeneration' },
  { name: 'echarts', path: 'echarts' },
  { name: 'deepseek', path: 'deepseek' },
  { name: 'editor-media', path: 'editor-media' },
  { name: 'generate-language', path: 'generate-language' },
  { name: 'video-editor', path: 'video-editor' },
  { name: 'pdf-editor', path: 'pdf-editor' },
  { name: 'face-detection', path: 'waterfallFlow' },
  { name: 'image-classification', path: 'imageClassification' }
])
const clickMenuItem = (item: ListItem) => {
  router.push({name:item.path})
}

</script>

<style lang="scss" scoped>
.content {
  display: flex;
  height: calc(100% - 64px);
  .center-content {
    flex: 1;
    width: 100%;
    height: 100%;
    overflow: auto;
    position: relative;
  }
}
</style>