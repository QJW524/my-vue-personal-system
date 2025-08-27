<template>
  <div class="image-container" :style="containerStyle" ref="containerRef">
    <!-- 缩略图 -->
    <img
      v-show="!isLoading && !hasError"
      :src="imageSrc"
      :alt="alt"
      :style="imageStyle"
      crossorigin="anonymous"
      @click="handleClick"
      @load="handleLoad"
      @error="handleError"
    />

    <!-- 加载中状态 -->
    <div v-show="isLoading" class="image-loading">
      <div class="loading-spinner"></div>
    </div>

    <!-- 错误状态 -->
    <div v-show="hasError" class="image-error">
      <div class="error-icon">!</div>
      <div class="error-text">加载失败</div>
      <div class="retry-button" @click="handleRetry">重试</div>
    </div>

    <!-- 大图预览 -->
    <div v-if="showPreview" class="image-preview">
      <div class="preview-close" @click.stop="closePreview">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 22C17.5229 22 22 17.5229 22 12C22 6.47715 17.5229 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5229 6.47715 22 12 22Z"
            fill="white" fill-opacity="0.32" />
          <path d="M15 9L9 15" stroke="black" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M9 9L15 15" stroke="black" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
      <div class="preview-content">
        <img :src="src" :alt="alt" class="preview-image" crossorigin="anonymous" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

// Props 定义
const props = defineProps({
  // 图片地址
  src: {
    type: String,
    required: true
  },
  // 图片描述
  alt: {
    type: String,
    default: ''
  },
  // 容器宽度
  width: {
    type: [String, Number],
    default: '100%'
  },
  // 容器高度
  height: {
    type: [String, Number],
    default: 'auto'
  },
  // 图片适应类型
  fit: {
    type: String,
    default: 'cover',
    validator: (value) => {
      return ['fill', 'contain', 'cover', 'none', 'scale-down'].includes(value)
    }
  },
  // 是否可点击预览
  preview: {
    type: Boolean,
    default: true
  }
})

// 响应式状态
const isLoading = ref(true)
const showPreview = ref(false)
const hasError = ref(false)
const imageSrc = ref('')
const containerRef = ref(null)
let observer = null

// 计算属性
const containerStyle = computed(() => ({
  width: typeof props.width === 'number' ? `${props.width}px` : props.width,
  height: typeof props.height === 'number' ? `${props.height}px` : props.height
}))

const imageStyle = computed(() => ({
  objectFit: props.fit
}))

// 方法
const handleClick = () => {
  if (props.preview) {
    showPreview.value = true
  }
}

const closePreview = () => {
  showPreview.value = false
}

const handleLoad = () => {
  isLoading.value = false
  hasError.value = false
}

const handleError = () => {
  isLoading.value = false
  hasError.value = true
  imageSrc.value = '' // 清空图片源
}

const handleRetry = () => {
  isLoading.value = true
  hasError.value = false
  // 触发图片重新加载
  const img = new Image()
  img.src = props.src
  img.onload = handleLoad
  img.onerror = handleError
}

// 初始化懒加载
const initLazyLoad = () => {
  // 检查浏览器是否支持 Intersection Observer
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // 当图片进入视口时加载图片
          imageSrc.value = props.src
          // 加载后取消观察
          observer.unobserve(entry.target)
        }
      })
    }, {
      // 配置项
      root: null, // 使用视口作为根
      rootMargin: '50px', // 提前50px开始加载
      threshold: 0.1 // 当10%的图片可见时触发
    })

    // 开始观察容器
    if (containerRef.value) {
      observer.observe(containerRef.value)
    }
  } else {
    // 如果不支持 Intersection Observer，直接加载图片
    imageSrc.value = props.src
  }
}

// 监听 src 变化
watch(() => props.src, (newSrc) => {
  if (newSrc) {
    imageSrc.value = newSrc
    isLoading.value = true
    hasError.value = false
  }
})

// 生命周期钩子
onMounted(() => {
  initLazyLoad()
})

onUnmounted(() => {
  // 清理观察器
  if (observer) {
    observer.disconnect()
  }
})
</script>

<style scoped>
.image-container {
  position: relative;
  overflow: hidden;
  background-color: #120e18;
}

.image-container img {
  width: 100%;
  height: 100%;
  transition: opacity 0.3s ease;
}

.image-loading {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f5f5;
}

.loading-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.image-error {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: #f5f5f5;
  padding: 20px;
}

.error-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #ff4d4f;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 24px;
  margin-bottom: 8px;
}

.error-text {
  color: #666;
  margin-bottom: 12px;
  font-size: 14px;
}

.retry-button {
  padding: 6px 16px;
  background-color: #1890ff;
  color: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
}

.retry-button:hover {
  background-color: #40a9ff;
}

.image-preview {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease;
}

.preview-content {
  position: relative;
  max-width: 90%;
  max-height: 90%;
}

.preview-image {
  max-width: 100%;
  max-height: 90vh;
  object-fit: contain;
}

.preview-close {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 24px;
  height: 24px;
  color: white;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 24px;
  cursor: pointer;
  transition: all 0.3s;
}

.preview-close:hover {
  filter: brightness(2) !important;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
