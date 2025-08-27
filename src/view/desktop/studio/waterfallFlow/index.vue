<template>
  <div class="face-detection-container">
    <div class="header">
      <h1>人脸检测与裁剪工具</h1>
      <p>上传图片，自动检测人脸并进行裁剪</p>
    </div>

    <div class="upload-section">
      <div class="upload-area" @click="triggerFileInput" @drop="handleDrop" @dragover.prevent @dragenter.prevent>
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          @change="handleFileSelect"
          style="display: none"
        />
        <div class="upload-content">
          <div class="upload-icon">📁</div>
          <p>点击或拖拽图片到此处</p>
          <p class="upload-hint">支持 JPG、PNG、GIF 格式</p>
        </div>
      </div>
    </div>

    <div v-if="originalImage" class="image-section">
      <div class="image-container">
        <h3>原始图片</h3>
        <div class="image-wrapper">
          <img :src="originalImage" alt="原始图片" ref="originalImg" />
          <canvas ref="detectionCanvas" class="detection-overlay"></canvas>
        </div>
        <div class="controls">
          <button @click="detectFaces" :disabled="isDetecting" class="btn btn-primary">
            {{ isDetecting ? '检测中...' : '检测人脸' }}
          </button>
          <button @click="resetImage" class="btn btn-secondary">重置</button>
        </div>
      </div>

      <div v-if="detectedFaces.length > 0" class="faces-section">
        <h3>检测到的人脸 ({{ detectedFaces.length }})</h3>
        <div class="faces-grid">
          <div
            v-for="(face, index) in detectedFaces"
            :key="index"
            class="face-item"
            @click="selectFace(index)"
            :class="{ active: selectedFaceIndex === index }"
          >
            <img :src="face.croppedImage" :alt="`人脸 ${index + 1}`" />
            <div class="face-info">
              <span>人脸 {{ index + 1 }}</span>
              <span class="confidence">{{ Math.round(face.confidence * 100) }}%</span>
            </div>
          </div>
        </div>
        <div class="face-controls">
          <button @click="cropAllFaces" class="btn btn-success">裁剪所有人脸</button>
          <button @click="downloadSelectedFace" :disabled="selectedFaceIndex === -1" class="btn btn-info">
            下载选中人脸
          </button>
        </div>
      </div>
    </div>

    <div v-if="croppedFaces.length > 0" class="cropped-section">
      <h3>裁剪结果</h3>
      <div class="cropped-grid">
        <div v-for="(face, index) in croppedFaces" :key="index" class="cropped-item">
          <img :src="face" :alt="`裁剪人脸 ${index + 1}`" />
          <button @click="downloadFace(face, index)" class="btn btn-sm">下载</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
// import * as tf from '@tensorflow/tfjs'
import * as faceapi from 'face-api.js'

interface DetectedFace {
  x: number
  y: number
  width: number
  height: number
  confidence: number
  croppedImage: string
}

const fileInput = ref<HTMLInputElement>()
const originalImg = ref<HTMLImageElement>()
const detectionCanvas = ref<HTMLCanvasElement>()

const originalImage = ref<string>('')
const isDetecting = ref(false)
const detectedFaces = ref<DetectedFace[]>([])
const selectedFaceIndex = ref(-1)
const croppedFaces = ref<string[]>([])
const isModelLoaded = ref(false)

// 触发文件选择
const triggerFileInput = () => {
  fileInput.value?.click()
}

// 处理文件选择
const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    loadImage(file)
  }
}

// 处理拖拽
const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  const files = event.dataTransfer?.files
  if (files && files.length > 0) {
    loadImage(files[0])
  }
}

// 加载图片
const loadImage = (file: File) => {
  if (!file.type.startsWith('image/')) {
    alert('请选择图片文件')
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    originalImage.value = e.target?.result as string
    detectedFaces.value = []
    selectedFaceIndex.value = -1
    croppedFaces.value = []

    // 清除检测框
    clearDetectionBoxes()
  }
  reader.readAsDataURL(file)
}

// 加载模型
const loadModels = async () => {
  try {
    let newDate = new Date().getTime()
     await faceapi.nets.tinyFaceDetector.loadFromUri('/models')
     await faceapi.nets.faceLandmark68Net.loadFromUri('/models')
  // await faceapi.nets.tinyFaceDetector.loadFromUri('https://justadudewhohacks.github.io/face-api.js/models')
   //await faceapi.nets.faceLandmark68Net.loadFromUri('https://justadudewhohacks.github.io/face-api.js/models')
    let endDate = new Date().getTime()
    console.log(((endDate - newDate)/1000).toFixed(2),'加载模型耗时')
    isModelLoaded.value = true
    console.log('模型加载完成')
  } catch (error) {
    console.error('模型加载失败:', error)
    alert('模型加载失败，请刷新页面重试')
  }
}

// 检测人脸
const detectFaces = async () => {
  if (!originalImage.value || !isModelLoaded.value) {
    if (!isModelLoaded.value) {
      alert('模型正在加载中，请稍候...')
    }
    return
  }

  isDetecting.value = true
  try {
    const img = originalImg.value
    if (!img) return

    // // 检查后端状态
    // console.log('当前后端:', tf.getBackend())

    // // 如果后端有问题，尝试重新设置
    // if (!tf.getBackend()) {
    //   console.warn('后端未设置，尝试重新设置...')
    //   await setupOptimalBackend()
    // }

    let newDate = new Date().getTime()
    // 使用face-api.js检测人脸
    const detections = await faceapi.detectAllFaces(img, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
    let endDate = new Date().getTime()
    console.log(((endDate - newDate)/1000).toFixed(2),'人脸检测耗时')
    const faces: DetectedFace[] = detections.map((detection, index) => {
      const { box } = detection.detection
      const confidence = detection.detection.score || 0

      return {
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
        confidence,
        croppedImage: ''
      }
    })
    console.log(faces,'faces')

    detectedFaces.value = faces

    // 生成裁剪图片
    faces.forEach((face, index) => {
      face.croppedImage = cropFaceFromImage(face, index)
    })

    // 绘制检测框
    await nextTick()
    drawDetectionBoxes(faces)
  } catch (error: any) {
    console.error('人脸检测失败:', error)

    // 检查是否是后端问题
    if (error.message && error.message.includes('forwardFunc is not a function')) {
      console.warn('检测到后端问题，尝试重新初始化...')
      try {
        // 重新设置后端
        // await setupOptimalBackend()
        // 重新加载模型
        // await loadModels()
        alert('系统已重新初始化，请再次尝试检测')
      } catch (reinitError) {
        console.error('重新初始化失败:', reinitError)
        alert('系统初始化失败，请刷新页面重试')
      }
    } else {
      alert('人脸检测失败，请重试')
    }
  } finally {
    isDetecting.value = false
  }
}

// 裁剪人脸图片
const cropFaceFromImage = (face: DetectedFace, index: number): string => {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx || !originalImg.value) return ''

  // 设置裁剪区域，稍微扩大一点以包含完整人脸
  const padding = 20
  const cropX = Math.max(0, face.x - padding)
  const cropY = Math.max(0, face.y - padding)
  const cropWidth = Math.min(face.width + padding * 2, originalImg.value.naturalWidth - cropX)
  const cropHeight = Math.min(face.height + padding * 2, originalImg.value.naturalHeight - cropY)

  canvas.width = cropWidth
  canvas.height = cropHeight

  // 绘制裁剪的人脸
  ctx.drawImage(
    originalImg.value,
    cropX, cropY, cropWidth, cropHeight,
    0, 0, cropWidth, cropHeight
  )

  return canvas.toDataURL()
}

// 清除检测框
const clearDetectionBoxes = () => {
  const canvas = detectionCanvas.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, canvas.width, canvas.height)
}

// 绘制检测框
const drawDetectionBoxes = (faces: DetectedFace[]) => {
  const canvas = detectionCanvas.value
  const img = originalImg.value
  if (!canvas || !img) return

  canvas.width = img.offsetWidth
  canvas.height = img.offsetHeight

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, canvas.width, canvas.height)

  // 计算缩放比例
  const scaleX = img.offsetWidth / img.naturalWidth
  const scaleY = img.offsetHeight / img.naturalHeight

  faces.forEach((face, index) => {
    const x = face.x * scaleX
    const y = face.y * scaleY
    const width = face.width * scaleX
    const height = face.height * scaleY

    // 绘制边框
    ctx.strokeStyle = selectedFaceIndex.value === index ? '#00ff00' : '#ff0000'
    ctx.lineWidth = 3
    ctx.strokeRect(x, y, width, height)

    // 绘制标签
    ctx.fillStyle = selectedFaceIndex.value === index ? '#00ff00' : '#ff0000'
    ctx.font = '14px Arial'
    ctx.fillText(`人脸 ${index + 1}`, x, y - 5)
  })
}

// 选择人脸
const selectFace = (index: number) => {
  selectedFaceIndex.value = index
  drawDetectionBoxes(detectedFaces.value)
}

// 裁剪所有人脸
const cropAllFaces = () => {
  croppedFaces.value = detectedFaces.value.map(face => face.croppedImage)
}

// 下载选中人脸
const downloadFace = (imageData: string, index: number) => {
  const link = document.createElement('a')
  link.download = `face_${index + 1}.png`
  link.href = imageData
  link.click()
}

// 下载选中人脸
const downloadSelectedFace = () => {
  if (selectedFaceIndex.value >= 0) {
    const face = detectedFaces.value[selectedFaceIndex.value]
    downloadFace(face.croppedImage, selectedFaceIndex.value)
  }
}

// 重置图片
const resetImage = () => {
  originalImage.value = ''
  detectedFaces.value = []
  selectedFaceIndex.value = -1
  croppedFaces.value = []

  // 清除检测框
  clearDetectionBoxes()

  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

// 检查并设置最佳后端
// const setupOptimalBackend = async () => {
//   console.log('=== 后端检测与设置 ===')

//   // 检查可用的后端
//   const backends = tf.engine().registryFactory
//   console.log('可用后端:', Object.keys(backends))

//   // 尝试设置 WebGL 后端
//   try {
//     await tf.setBackend('cpu')
//     console.log('✅ WebGL 后端设置成功')
//     console.log('WebGL 信息:', {
//       后端: tf.getBackend(),
//       设备: tf.getBackend() === 'webgl' ? 'GPU 加速' : 'CPU 模式'
//     })
//   } catch (error) {
//     console.warn('⚠️ WebGL 后端设置失败，尝试 WebAssembly...')

//     // try {
//     //   await tf.setBackend('wasm')
//     //   console.log('✅ WebAssembly 后端设置成功')
//     // } catch (wasmError) {
//     //   console.warn('⚠️ WebAssembly 后端设置失败，使用 CPU 后端...')

//     //   try {
//     //     await tf.setBackend('cpu')
//     //     console.log('✅ CPU 后端设置成功')
//     //   } catch (cpuError) {
//     //     console.error('❌ 所有后端都设置失败:', cpuError)
//     //     throw new Error('无法设置任何可用的后端')
//     //   }
//     // }
//   }

//   // 检查 WebGL 支持
//   const canvas = document.createElement('canvas')
//   const gl: any = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
//   if (gl) {
//     console.log('WebGL 版本:', gl.getParameter(gl.VERSION))
//     console.log('WebGL 渲染器:', gl.getParameter(gl.RENDERER))
//     console.log('WebGL 供应商:', gl.getParameter(gl.VENDOR))
//   } else {
//     console.log('WebGL 不支持')
//   }
// }

// 组件挂载时加载模型
onMounted(async () => {
  // await setupOptimalBackend()
  await loadModels()
})
</script>

<style scoped>
.face-detection-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.header {
  text-align: center;
  margin-bottom: 30px;
}

.header h1 {
  color: #333;
  margin-bottom: 10px;
}

.header p {
  color: #666;
  font-size: 16px;
}

.upload-section {
  margin-bottom: 30px;
}

.upload-area {
  border: 2px dashed #ddd;
  border-radius: 10px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.upload-area:hover {
  border-color: #007bff;
  background-color: #f8f9fa;
}

.upload-content {
  color: #666;
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.upload-hint {
  font-size: 14px;
  color: #999;
  margin-top: 10px;
}

.image-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-bottom: 30px;
}

.image-container {
  background: #fff;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.image-wrapper {
  position: relative;
  margin-bottom: 15px;
}

.image-wrapper img {
  width: 100%;
  height: auto;
  border-radius: 8px;
}

.detection-overlay {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
}

.controls {
  display: flex;
  gap: 10px;
}

.faces-section {
  background: #fff;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.faces-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 15px;
  margin-bottom: 15px;
}

.face-item {
  border: 2px solid #ddd;
  border-radius: 8px;
  padding: 10px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.face-item:hover {
  border-color: #007bff;
}

.face-item.active {
  border-color: #00ff00;
  background-color: #f0fff0;
}

.face-item img {
  width: 100%;
  height: 80px;
  object-fit: contain;
  background-color: #f0f0f0;
  border-radius: 4px;
  margin-bottom: 8px;
}

.face-info {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #666;
}

.confidence {
  color: #28a745;
  font-weight: bold;
}

.face-controls {
  display: flex;
  gap: 10px;
}

.cropped-section {
  background: #fff;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.cropped-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 20px;
}

.cropped-item {
  text-align: center;
}

.cropped-item img {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 10px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #0056b3;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #545b62;
}

.btn-success {
  background-color: #28a745;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background-color: #1e7e34;
}

.btn-info {
  background-color: #17a2b8;
  color: white;
}

.btn-info:hover:not(:disabled) {
  background-color: #117a8b;
}

.btn-sm {
  padding: 5px 10px;
  font-size: 12px;
  background-color: #6c757d;
  color: white;
}

.btn-sm:hover {
  background-color: #545b62;
}

@media (max-width: 768px) {
  .image-section {
    grid-template-columns: 1fr;
  }

  .faces-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }

  .cropped-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  }
}
</style>
