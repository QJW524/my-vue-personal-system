<template>
  <div class="left-menu" :style="currentStyle">
    <div class="menu-item" :class="{'selected': currentIndex == index}" v-for="(data,index) in props.menuList"
      @click="clickMenuItem(data,index)">
      {{ getName(data) }}
    </div>
  </div>
</template>

<script lang="ts" setup>
import { number } from "echarts";
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";

interface ListItem {
  name: string
}
const router = useRouter()
const props = defineProps({
  menuList: {
    type: Array,
    default: []
  },
  width: {
    type: Number
  }
})
const currentIndex = ref(0)
const emit = defineEmits(['clickMenuItem'])
const clickMenuItem = (item: any,index: number) => {
  emit('clickMenuItem',item)
  currentIndex.value = index
}
const getName = (data: any) => {
  if (data.name) {
    return data.name
  } else {
    return ''
  }
}
const getCurrentIndex = () => {
  console.log(router.currentRoute.value.fullPath)
  // let currentRouterList: any = {
  //   'home': 0,
  //   'tools': 1,
  //   'infinite-scrolling': 2,
  //   'project': 3,
  //   'waveGeneration': 4
  // }
  // for (let key in currentRouterList) {
  //   if (router.currentRoute.value.fullPath.includes(key)) {
  //     currentIndex.value = currentRouterList[key]
  //   }
  // }
  props.menuList.forEach((item:any,index) => {
    if (router.currentRoute.value.fullPath.includes(item.path)) {
      currentIndex.value = index
    }
  })
}

const currentStyle = computed(() => {
  return {
    width: `${props.width}px`
  }
})

onMounted(() => {
  getCurrentIndex()
})

</script>

<style lang="scss" scoped>
@use "@/styles/vars";
.left-menu {
  width: 250px;
  height: 100%;
  flex-shrink: 0;
  border-right: 1px solid rgba(24, 24, 24, 0.07);
  padding: 20px;
  .menu-item {
    cursor: pointer;
    padding: 15px;
    border-radius: 8px;
    transition: all 0.4s ease;
    font-size: 16px;
    margin-bottom: 8px;
    &:hover {
      background: vars.$default-hover-color;
    }
  }
  .selected {
    background: vars.$default-hover-color;
  }
}
</style>