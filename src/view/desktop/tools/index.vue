<template>
  <Header></Header>
  <div class="content">
    <LeftMenu :menuList="toolboxList" @clickMenuItem="clickMenuItem"></LeftMenu>
    <div class="center-content">
      <transition name="fade-transform" mode="out-in">
        <router-view></router-view>
      </transition>
    </div>
  </div>
</template>
<script setup lang="ts">
import Header from "@/components/biz/header/index.vue";
import LeftMenu from "@/components/biz/leftMenu/index.vue";
import { ref } from "vue";
import { useRouter } from "vue-router";

interface ListItem {
  name: string,
  path: string
}
const router = useRouter()

const toolboxList = ref<any>([
  { name: 'sizeGeneration', path: 'sizeGeneration' },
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
<style lang="scss">
/* 将动画样式移到全局作用域 */
.fade-transform-leave-active,
.fade-transform-enter-active {
  transition: all 0.3s;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}
</style>