<template>
  <div class="image-classification-container">
    <div class="image-classification-header">
      <h1>图像分类</h1>
      <p>使用TensorFlow.js进行图像分类识别</p>
    </div>

    <div class="image-classification-content">
      <!-- 图片上传区域 -->
      <div class="upload-section">
        <div class="upload-area" @click="triggerFileInput" @drop="handleDrop" @dragover.prevent>
          <input
            ref="fileInput"
            type="file"
            accept="image/*"
            @change="handleFileSelect"
            style="display: none"
          />
          <div v-if="!selectedImage" class="upload-placeholder">
            <i class="upload-icon">📁</i>
            <p>点击上传图片或拖拽图片到此处</p>
            <p class="upload-hint">支持 JPG、PNG、GIF 格式</p>
          </div>
          <img v-else :src="selectedImage" class="preview-image" alt="预览图片" />
        </div>
      </div>

      <!-- 控制按钮 -->
      <div class="control-section">
        <el-button
          type="primary"
          @click="startClassification"
          :loading="isClassifying"
          :disabled="!selectedImage"
        >
          {{ isClassifying ? '分类中...' : '开始分类' }}
        </el-button>
        <el-button @click="clearImage" :disabled="!selectedImage">
          清除图片
        </el-button>
        <el-button @click="loadModel" :loading="isLoadingModel">
          {{ isLoadingModel ? '加载模型中...' : '重新加载模型' }}
        </el-button>
      </div>

      <!-- 分类结果 -->
      <div v-if="classificationResults.length > 0" class="results-section">
        <h3>分类结果</h3>
        <div class="results-grid">
          <div
            v-for="(result, index) in classificationResults"
            :key="index"
            class="result-item"
          >
            <div class="result-label">{{ result.label }}</div>
            <div class="result-probability">
              <div class="probability-bar">
                <div
                  class="probability-fill"
                  :style="{ width: `${result.probability * 100}%` }"
                ></div>
              </div>
              <span class="probability-text">{{ (result.probability * 100).toFixed(2) }}%</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 模型信息 -->
      <div class="model-info">
        <h3>模型信息</h3>
        <p>使用模型: MobileNet v2</p>
        <p>模型状态: {{ modelLoaded ? '已加载' : '未加载' }}</p>
        <p v-if="lastClassificationTime">上次分类时间: {{ lastClassificationTime }}</p>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as tf from '@tensorflow/tfjs'
import * as mobilenet from '@tensorflow-models/mobilenet'
import { ElMessage } from 'element-plus'

// 响应式数据
const fileInput = ref<HTMLInputElement>()
const selectedImage = ref<string>('')
const isClassifying = ref(false)
const isLoadingModel = ref(false)
const modelLoaded = ref(false)
const classificationResults = ref<Array<{label: string, probability: number}>>([])
const lastClassificationTime = ref<string>('')

// 模型相关
let model: mobilenet.MobileNet | null = null

// 初始化
onMounted(async () => {
  // 等待TensorFlow.js初始化
  await tf.ready()
  loadModel()
})

onUnmounted(() => {
  // MobileNet模型不需要手动dispose
  model = null
})

// 加载模型
const loadModel = async () => {
  try {
    isLoadingModel.value = true
    modelLoaded.value = false

    // 使用@tensorflow-models/mobilenet
    model = await mobilenet.load()

    modelLoaded.value = true
    console.log('模型加载成功')
  } catch (error) {
    console.error('模型加载失败:', error)
    ElMessage.error('模型加载失败，请检查网络连接')
  } finally {
    isLoadingModel.value = false
  }
}

// 触发文件选择
const triggerFileInput = () => {
  fileInput.value?.click()
}

// 处理文件选择
const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    processImageFile(file)
  }
}

// 处理拖拽
const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  if (event.dataTransfer?.files) {
    const file = event.dataTransfer.files[0]
    if (file.type.startsWith('image/')) {
      processImageFile(file)
    }
  }
}

// 处理图片文件
const processImageFile = (file: File) => {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请选择图片文件')
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    selectedImage.value = e.target?.result as string
    classificationResults.value = []
  }
  reader.readAsDataURL(file)
}

// 开始分类
const startClassification = async () => {
  if (!model || !selectedImage.value) {
    ElMessage.warning('请先加载模型和选择图片')
    return
  }

  try {
    isClassifying.value = true

    // 创建图片元素
    const img = new Image()
    img.crossOrigin = 'anonymous'

    img.onload = async () => {
      try {
        // 使用mobilenet进行分类
        const predictions = await model!.classify(img)

        // 获取前5个结果
        const top5 = predictions
          .sort((a, b) => b.probability - a.probability)
          .slice(0, 5)
          .map(item => ({
            label: item.className,
            probability: item.probability
          }))

        classificationResults.value = top5
        lastClassificationTime.value = new Date().toLocaleString()

        ElMessage.success('分类完成')
      } catch (error) {
        console.error('分类失败:', error)
        ElMessage.error('分类失败，请重试')
      } finally {
        isClassifying.value = false
      }
    }

    img.src = selectedImage.value
  } catch (error) {
    console.error('分类失败:', error)
    ElMessage.error('分类失败，请重试')
    isClassifying.value = false
  }
}

// 清除图片
const clearImage = () => {
  selectedImage.value = ''
  classificationResults.value = []
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}
</script>

<style scoped>
.image-classification-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.image-classification-header {
  text-align: center;
  margin-bottom: 30px;
}

.image-classification-header h1 {
  color: #333;
  margin-bottom: 10px;
}

.image-classification-header p {
  color: #666;
  font-size: 16px;
}

.image-classification-content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.upload-section {
  display: flex;
  justify-content: center;
}

.upload-area {
  width: 400px;
  height: 300px;
  border: 2px dashed #ddd;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
}

.upload-area:hover {
  border-color: #409eff;
  background-color: #f5f7fa;
}

.upload-placeholder {
  text-align: center;
  color: #999;
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 16px;
  display: block;
}

.upload-hint {
  font-size: 14px;
  margin-top: 8px;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.control-section {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.results-section {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
}

.results-section h3 {
  margin-bottom: 20px;
  color: #333;
}

.results-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.result-label {
  min-width: 200px;
  font-weight: 500;
  color: #333;
}

.result-probability {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
}

.probability-bar {
  flex: 1;
  height: 20px;
  background: #e9ecef;
  border-radius: 10px;
  overflow: hidden;
}

.probability-fill {
  height: 100%;
  background: linear-gradient(90deg, #67c23a, #409eff);
  transition: width 0.3s ease;
}

.probability-text {
  min-width: 60px;
  text-align: right;
  font-weight: 500;
  color: #666;
}

.model-info {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
}

.model-info h3 {
  margin-bottom: 16px;
  color: #333;
}

.model-info p {
  margin: 8px 0;
  color: #666;
}
</style>