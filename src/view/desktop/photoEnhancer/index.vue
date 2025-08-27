<template>
    <div class="layout">
        <header class="header">图片增强对比</header>
        <main class="main">
            <div class="comparison-container">
                <div class="image-wrapper"
                    @touchstart="handleTouchStart"
                    @touchmove="handleTouchMove"
                    @touchend="handleTouchEnd"
                    @wheel="handleWheel"
                    :style="{ transform: `scale(${scale}) translate(${position.x}px, ${position.y}px)` }">
                    <img :src="originalImage" class="original-image" crossorigin="anonymous"/>
                    <div class="enhanced-image-wrapper" :style="{ clipPath: `inset(0 ${100 - comparisonPosition}% 0 0)` }">
                        <img :src="enhancedImage" class="enhanced-image" crossorigin="anonymous"/>
                    </div>
                </div>
                <div class="slider-container"
                    @touchstart.stop="handleSliderStart"
                    @touchmove.stop="handleSliderMove"
                    @touchend.stop="handleSliderEnd">
                    <div class="slider" :style="{ left: `${sliderPosition}%` }">
                        <div class="slider-line"></div>
                        <div class="slider-handle"></div>
                    </div>
                </div>
            </div>
        </main>
        <footer class="footer">
            <button @click="resetView">重置视图</button>
        </footer>
    </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed } from 'vue'

const originalImage = ref('https://xiaoqiuqiuqiu.oss-cn-hangzhou.aliyuncs.com/demo/612429349dbebdede530a677415801c3.jpeg')
const enhancedImage = ref('https://xiaoqiuqiuqiu.oss-cn-hangzhou.aliyuncs.com/demo/edited-image%20%282%29.png')

// 图片缩放和位置状态
const scale = ref(1)
const position = ref({ x: 0, y: 0 })
const isDragging = ref(false)
const lastTouch = ref({ x: 0, y: 0 })
const initialDistance = ref(0)

// 滑杆状态
const sliderPosition = ref(50)
const isSliding = ref(false)
const startX = ref(0)
const startPosition = ref(50)
const comparisonPosition = ref(50)

// 缓存 DOM 元素引用
const containerRef = ref<HTMLElement | null>(null)
const imageWrapperRef = ref<HTMLElement | null>(null)

// 计算对比效果的位置
const getComparisonPosition = () => {
    if (!containerRef.value || !imageWrapperRef.value) return 50

    const rect = containerRef.value.getBoundingClientRect()
    const imageRect = imageWrapperRef.value.getBoundingClientRect()

    // 计算滑杆在容器中的实际位置（像素）
    const sliderX = (sliderPosition.value / 100) * rect.width

    // 计算图片在容器中的实际显示宽度和位置
    const imageWidth = imageRect.width
    const imageLeft = imageRect.left

    // 计算滑杆位置相对于图片的位置
    const relativeX = sliderX - imageLeft

    // 计算滑杆位置相对于图片显示宽度的百分比
    const percentage = (relativeX / imageWidth) * 100

    // 确保百分比在有效范围内
    return Math.max(0, Math.min(100, percentage))
}

// 使用 requestAnimationFrame 优化更新
let rafId: number | null = null
const updateComparisonPosition = () => {
    if (rafId) {
        cancelAnimationFrame(rafId)
    }
    rafId = requestAnimationFrame(() => {
        comparisonPosition.value = getComparisonPosition()
        rafId = null
    })
}

// 处理图片拖动和缩放
const handleTouchStart = (e: TouchEvent) => {
    if (isSliding.value) return

    if (e.touches.length === 2) {
        // 处理双指缩放
        const touch1 = e.touches[0]
        const touch2 = e.touches[1]
        initialDistance.value = Math.hypot(
            touch2.clientX - touch1.clientX,
            touch2.clientY - touch1.clientY
        )
    } else if (scale.value > 0.5) {
        // 只有在缩放状态下才允许拖动
        isDragging.value = true
        lastTouch.value = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY
        }
    }
    updateComparisonPosition()
}

const handleTouchMove = (e: TouchEvent) => {
    if (isSliding.value) return

    if (e.touches.length === 2) {
        // 处理双指缩放
        const touch1 = e.touches[0]
        const touch2 = e.touches[1]
        const currentDistance = Math.hypot(
            touch2.clientX - touch1.clientX,
            touch2.clientY - touch1.clientY
        )

        const newScale = (scale.value * currentDistance) / initialDistance.value
        scale.value = Math.max(0.5, Math.min(3, newScale))
        initialDistance.value = currentDistance
    } else if (isDragging.value && scale.value > 0.5) {
        // 只有在缩放状态下才允许拖动
        const touch = e.touches[0]
        const deltaX = touch.clientX - lastTouch.value.x
        const deltaY = touch.clientY - lastTouch.value.y

        position.value = {
            x: position.value.x + deltaX,
            y: position.value.y + deltaY
        }

        lastTouch.value = {
            x: touch.clientX,
            y: touch.clientY
        }
    }
    updateComparisonPosition()
}

const handleTouchEnd = () => {
    isDragging.value = false
    initialDistance.value = 0
    updateComparisonPosition()
}

// 处理滑杆拖动
const handleSliderStart = (e: TouchEvent) => {
    e.preventDefault()
    isSliding.value = true
    startX.value = e.touches[0].clientX
    startPosition.value = sliderPosition.value
    updateComparisonPosition()
}

const handleSliderMove = (e: TouchEvent) => {
    if (!isSliding.value) return
    e.preventDefault()

    const touch = e.touches[0]
    const container = e.currentTarget as HTMLElement
    const rect = container.getBoundingClientRect()
    const deltaX = touch.clientX - startX.value
    const percentage = (deltaX / rect.width) * 100

    sliderPosition.value = Math.max(0, Math.min(100, startPosition.value + percentage))
    updateComparisonPosition()
}

const handleSliderEnd = (e: TouchEvent) => {
    e.preventDefault()
    isSliding.value = false
    updateComparisonPosition()
}

// 处理鼠标滚轮缩放
const handleWheel = (e: WheelEvent) => {
    e.preventDefault()
    // 根据滚轮方向调整缩放比例
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    const newScale = Math.max(0.5, Math.min(3, scale.value * delta))
    scale.value = newScale
    // 更新对比位置
    updateComparisonPosition()
}

// 重置视图
const resetView = () => {
    scale.value = 1
    position.value = { x: 0, y: 0 }
    sliderPosition.value = 50
    comparisonPosition.value = 50
}

// 图片加载完成后重置位置
onMounted(() => {
    containerRef.value = document.querySelector('.comparison-container')
    imageWrapperRef.value = document.querySelector('.image-wrapper')

    const images = document.querySelectorAll('img')
    images.forEach(img => {
        img.onload = () => {
            resetView()
        }
    })
})
</script>

<style lang="scss" scoped>
.layout {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: #f5f5f5;

    .header {
        height: 64px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        font-weight: bold;
        background: white;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .main {
        flex: 1;
        overflow: hidden;
        position: relative;
        background: #000;

        .comparison-container {
            width: 100%;
            height: 100%;
            position: relative;
            overflow: hidden;

            .image-wrapper {
                width: 100%;
                height: 100%;
                position: relative;
                overflow: hidden;
                touch-action: none;
                will-change: transform;

                .original-image,
                .enhanced-image {
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
                    position: absolute;
                    top: 0;
                    left: 0;
                    user-select: none;
                    -webkit-user-drag: none;
                }

                .enhanced-image-wrapper {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    overflow: hidden;
                    will-change: clip-path;

                    .enhanced-image {
                        width: 100%;
                        height: 100%;
                        object-fit: contain;
                    }
                }
            }

            .slider-container {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                touch-action: none;
                z-index: 10;
                pointer-events: none;

                .slider {
                    position: absolute;
                    top: 0;
                    height: 100%;
                    width: 40px;
                    transform: translateX(-50%);
                    cursor: ew-resize;
                    touch-action: none;
                    pointer-events: auto;

                    .slider-line {
                        position: absolute;
                        top: 0;
                        left: 50%;
                        height: 100%;
                        width: 2px;
                        background: white;
                        box-shadow: 0 0 4px rgba(0, 0, 0, 0.5);
                    }

                    .slider-handle {
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        width: 40px;
                        height: 40px;
                        background: white;
                        border-radius: 50%;
                        box-shadow: 0 0 4px rgba(0, 0, 0, 0.5);
                        touch-action: none;

                        &::before,
                        &::after {
                            content: '';
                            position: absolute;
                            top: 50%;
                            left: 50%;
                            width: 8px;
                            height: 2px;
                            background: #666;
                        }

                        &::before {
                            transform: translate(-50%, -50%) rotate(45deg);
                        }

                        &::after {
                            transform: translate(-50%, -50%) rotate(-45deg);
                        }
                    }
                }
            }
        }
    }

    .footer {
        height: 120px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: white;
        box-shadow: 0 -2px 4px rgba(0, 0, 0, 0.1);

        button {
            padding: 10px 20px;
            background: #4a90e2;
            color: white;
            border: none;
            border-radius: 4px;
            font-size: 16px;
            cursor: pointer;
            transition: background-color 0.3s;

            &:hover {
                background: #357abd;
            }
        }
    }
}
</style>