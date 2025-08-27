<template>
<div class="project-wrapper">
  <div v-for="item in count" class="item">{{ item }}</div>
  <div class="scroll-loading-icon">底部</div>
</div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
let intersectionObserver
const count = ref(5)
const isLoading = ref(false)
const fetchData =async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      count.value++
      resolve(true)
    },100)
  })
}
onMounted(() => {
  intersectionObserver = new IntersectionObserver(async (entries) => {
    // 如果 intersectionRatio有值，则目标在视野里，
    if (isLoading.value) return
    if (entries[0].isIntersecting) {
      isLoading.value = true
      await fetchData()
      isLoading.value = false
      return
    }
  },{ threshold : 0, root : null, rootMargin : '0%' });
  let el = document.querySelector(".scroll-loading-icon")
  // 开始监听
  if (el) {
    intersectionObserver.observe(el);
  }
})
</script>

<style lang="scss" scoped>
.project-wrapper {
  width: 100%;
  height: 100%;
  overflow: auto;
  display: flex;
  align-items: center;
  flex-direction: column;
  .item {
    width: 100%;
    height: 200px;
    border: 1px solid #6b57ff;
    flex-shrink: 0;
  }
}
</style>