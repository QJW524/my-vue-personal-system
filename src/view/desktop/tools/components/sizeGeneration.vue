<template>
  <div class="image-comparison-container">
    <div class="image-wrapper">
      <img ref="originalImage" :src="originalImage" class="image" />
      <img ref="enhancedImage" :src="enhancedImage" class="image enhanced" />
      <div class="slider-container">
        <el-slider v-model="sliderValue" :min="0" :max="100" @input="handleSliderChange" />
      </div>
    </div>
    <div class="zoom-controls">
      <el-button @click="zoomIn">放大</el-button>
      <el-button @click="zoomOut">缩小</el-button>
      <span>缩放比例: {{zoomLevel}}%</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

// 示例图片路径，请替换为实际路径
const originalImage = ref('https://xiaoqiuqiuqiu.oss-cn-hangzhou.aliyuncs.com/demo/boat.jpg')
const enhancedImage = ref('https://xiaoqiuqiuqiu.oss-cn-hangzhou.aliyuncs.com/demo/ddcdbbe0332eb2acd06d87a1fc344a5b.jpeg')
const sliderValue = ref(50)
const zoomLevel = ref(100)

const originalImageRef = ref<HTMLImageElement | null>(null)
const enhancedImageRef = ref<HTMLImageElement | null>(null)

const handleSliderChange = (value: number) => {
  if (enhancedImageRef.value) {
    enhancedImageRef.value.style.clipPath = `inset(0 0 0 ${value}%)`
  }
}

const zoomIn = () => {
  zoomLevel.value = Math.min(zoomLevel.value + 10, 200)
  updateZoom()
}

const zoomOut = () => {
  zoomLevel.value = Math.max(zoomLevel.value - 10, 50)
  updateZoom()
}

const updateZoom = () => {
  if (originalImageRef.value && enhancedImageRef.value) {
    originalImageRef.value.style.transform = `scale(${zoomLevel.value / 100})`
    enhancedImageRef.value.style.transform = `scale(${zoomLevel.value / 100})`
  }
}
</script>

<style lang="scss" scoped>
.image-comparison-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.image-wrapper {
  position: relative;
  width: 100%;
  max-width: 800px;
  overflow: hidden;
  
  .image {
    width: 100%;
    height: auto;
    display: block;
    transition: transform 0.3s ease;
    
    &.enhanced {
      position: absolute;
      top: 0;
      left: 0;
      clip-path: inset(0 0 0 50%);
    }
  }
}

.slider-container {
  width: 100%;
  padding: 10px;
  box-sizing: border-box;
}

.zoom-controls {
  display: flex;
  gap: 10px;
  align-items: center;
}
</style>