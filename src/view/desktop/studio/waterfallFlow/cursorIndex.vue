<template>
  <div class="container" ref="containerRef">
    <div class="waterfall-container">
      <div v-for="(item, index) in items"
           :key="index"
           class="waterfall-item"
           :style="{ width: item.width + 'px', height: item.height + 'px' }">
        <div class="image-wrapper">
          <img
            :src="item.url"
            alt="icon"
            crossorigin="anonymous"
            @load="handleImageLoad(index)"
            :class="{ 'loaded': item.loaded }"
          >
          <div class="loading-placeholder" v-if="!item.loaded">
            <div class="loading-spinner"></div>
          </div>
        </div>
        <div class="caption" v-if="item.caption">{{ item.caption }}</div>
      </div>
    </div>
    <div class="loading-more" v-if="loading">
      <div class="loading-spinner"></div>
      <span>加载中...</span>
    </div>
    <div class="no-more" v-if="noMore">没有更多了</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { apiWaterFall } from '@/api/user'

interface WaterfallItem {
  id: number
  url: string
  width: number
  height: number
  caption?: string
  loaded?: boolean
}

// 数据列表
const items = ref<WaterfallItem[]>([])
// 加载状态
const loading = ref(false)
// 是否还有更多
const noMore = ref(false)
// 当前页码
const page = ref(1)
// 每页数量
const pageSize = 10
// 容器引用
const containerRef = ref<HTMLElement | null>(null)

// 处理图片加载完成
const handleImageLoad = (index: number) => {
  if (items.value[index]) {
    items.value[index].loaded = true
  }
}

// 检查是否需要加载更多
const checkLoadMore = () => {
  if (!containerRef.value) return

  const { scrollTop, scrollHeight, clientHeight } = containerRef.value
  // 当滚动到距离底部100px时触发加载
  if (scrollHeight - scrollTop - clientHeight < 100) {
    fetchData()
  }
}

// 获取数据
const fetchData = async () => {
  if (loading.value || noMore.value) return

  loading.value = true
  try {
    const response = await apiWaterFall({
      page: page.value, pageSize: pageSize
    })
    if (response.list.length) {
      const newItems = response.list.map((item: any) => ({
        ...item,
        loaded: false
      }))
      items.value.push(...newItems)
      page.value++
    } else {
      noMore.value = true
    }
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 生命周期
onMounted(() => {
  fetchData()
  if (containerRef.value) {
    containerRef.value.addEventListener('scroll', checkLoadMore)
  }
})

onUnmounted(() => {
  if (containerRef.value) {
    containerRef.value.removeEventListener('scroll', checkLoadMore)
  }
})
</script>

<style lang="scss" scoped>
.container {
  width: 100%;
  height: calc(100vh - 64px);
  overflow-y: auto;
  padding: 20px;
  box-sizing: border-box;
  position: relative;
}

.waterfall-container {
  column-count: 4;
  column-gap: 20px;
  width: 100%;
}

.waterfall-item {
  position: relative;
  break-inside: avoid;
  margin-bottom: 20px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
  display: inline-block;
  width: 100%;

  &:hover {
    transform: translateY(-5px);
  }
}

.image-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  background-color: transparent;
}

img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.3s ease;
  background-color: transparent;

  &.loaded {
    opacity: 1;
  }
}

.loading-placeholder {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgba(245, 245, 245, 0.8);
}

.caption {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  color: white;
  font-size: 14px;
}

.loading-more, .no-more {
  text-align: center;
  padding: 20px;
  color: #999;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media screen and (max-width: 1200px) {
  .waterfall-container {
    column-count: 3;
  }
}

@media screen and (max-width: 900px) {
  .waterfall-container {
    column-count: 2;
  }
}

@media screen and (max-width: 600px) {
  .waterfall-container {
    column-count: 1;
  }
}
</style>
