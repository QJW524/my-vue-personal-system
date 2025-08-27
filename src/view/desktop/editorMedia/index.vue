<template>
    <Header></Header>
    <div class="content">
        <LeftMenu :menuList="navList" @clickMenuItem="clickMenuItem" :width="150"></LeftMenu>
        <div class="center-content">
            <div class="left">
                <file-import :label="'上传组件'" button-text="点击或拖拽图片上传" placeholder="支持 PNG/JPG/JPEG/BMP 格式图片"
                    :accept="'.jpg,.jpeg,.bmp,.png'" @import="importImageFile" :required="true">
                </file-import>
                <div class="edit-tools" v-if="url">
                    <div class="tool-section">
                        <h3>图片编辑</h3>
                        <n-button-group>
                            <n-button @click="showCropper = true">裁剪</n-button>
                            <n-button @click="rotateImage">旋转</n-button>
                            <n-button @click="flipImage">翻转</n-button>
                        </n-button-group>
                    </div>
                    <div class="tool-section">
                        <h3>滤镜效果</h3>
                        <div class="filter-sliders">
                            <div class="slider-item">
                                <span>亮度</span>
                                <n-slider v-model:value="filters.brightness" :min="0" :max="200" :step="1" @update:value="scheduleApply" />
                            </div>
                            <div class="slider-item">
                                <span>对比度</span>
                                <n-slider v-model:value="filters.contrast" :min="0" :max="200" :step="1" @update:value="scheduleApply" />
                            </div>
                            <div class="slider-item">
                                <span>饱和度</span>
                                <n-slider v-model:value="filters.saturate" :min="0" :max="200" :step="1" @update:value="scheduleApply" />
                            </div>
                            <div class="slider-item">
                                <span>灰度</span>
                                <n-slider v-model:value="filters.grayscale" :min="0" :max="100" :step="1" @update:value="scheduleApply" />
                            </div>
                            <div class="slider-item">
                                <span>褐色</span>
                                <n-slider v-model:value="filters.sepia" :min="0" :max="100" :step="1" @update:value="scheduleApply" />
                            </div>
                            <div class="slider-item">
                                <span>模糊</span>
                                <n-slider v-model:value="filters.blur" :min="0" :max="10" :step="0.1" @update:value="scheduleApply" />
                            </div>
                            <div class="slider-item">
                                <span>颗粒度</span>
                                <n-slider v-model:value="filters.grain" :min="0" :max="100" :step="1" @update:value="scheduleApply" />
                            </div>
                        </div>
                        <n-button class="reset-button" @click="resetFilters">重置滤镜</n-button>
                    </div>
                    <div class="tool-section">
                        <n-button type="primary" @click="exportImage">导出图片</n-button>
                    </div>
                </div>
            </div>
            <div class="right flex-center">
                <canvas class="preview" ref="previewCanvas"></canvas>
            </div>
        </div>
    </div>

    <!-- 裁剪弹窗 -->
    <n-modal v-model:show="showCropper" preset="card" style="width: 600px; height: 600px;" title="图片裁剪">
        <div class="cropper-container">
            <VueCropper
                ref="cropperRef"
                :img="url"
                :outputSize="1"
                :outputType="'png'"
                :info="true"
                :full="true"
                :canMove="true"
                :canMoveBox="true"
                :original="true"
                :autoCrop="true"
                :autoCropWidth="400"
                :autoCropHeight="400"
                :fixedBox="false"
                :fixed="false"
                :centerBox="true"
                crossorigin="anonymous"
            />
            <div class="cropper-buttons">
                <n-button @click="showCropper = false">取消</n-button>
                <n-button type="primary" @click="cropImage">确认裁剪</n-button>
            </div>
        </div>
    </n-modal>
</template>

<script lang="ts" setup>
import { ref, computed, watch, nextTick } from 'vue'
import Header from "@/components/biz/header/index.vue";
import LeftMenu from "@/components/biz/leftMenu/index.vue"
import { useRouter } from "vue-router";
import FileImport from '@/components/common/fileImport.vue'
import { VueCropper } from 'vue-cropper'
import 'vue-cropper/dist/index.css'
import { NButton, NButtonGroup, NSlider, NModal } from 'naive-ui'

interface ListItem {
    name: string,
    path: string
}

const router = useRouter()
const url = ref('')
const showCropper = ref(false)
const cropperRef = ref()
const previewCanvas = ref<HTMLCanvasElement | null>(null)
const originalImage = ref<HTMLImageElement | null>(null)
const originalImageData = ref<ImageData | null>(null)
const rotationDegree = ref(0)
const isFlipped = ref(false)

const navList = ref<ListItem[]>([
    { name: 'cutter', path: 'cutter' },
])

const filters = ref({
    brightness: 100,
    contrast: 100,
    saturate: 100,
    grayscale: 0,
    sepia: 0,
    blur: 0,
    grain: 0
})

const clickMenuItem = (item: ListItem) => {
    // router.push({ name: item.path })
}

const importImageFile = async (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
        const img = new window.Image()
        img.onload = () => {
            originalImage.value = img
            // 设置canvas尺寸
            nextTick(() => {
                const canvas = previewCanvas.value
                if (!canvas) return
                canvas.width = img.naturalWidth
                canvas.height = img.naturalHeight
                const ctx = canvas.getContext('2d')
                if (!ctx) return
                ctx.clearRect(0, 0, canvas.width, canvas.height)
                ctx.drawImage(img, 0, 0)
                originalImageData.value = ctx.getImageData(0, 0, canvas.width, canvas.height)
                applyAllFiltersAndTransforms()
            })
        }
        img.src = e.target?.result as string
        url.value = img.src
    }
    reader.readAsDataURL(file)
    // 重置编辑状态
    rotationDegree.value = 0
    isFlipped.value = false
    resetFilters()
}

const applyAllFiltersAndTransforms = () => {
    const canvas = previewCanvas.value
    if (!canvas || !originalImageData.value) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    // 1. 先还原原始像素
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.save()
    // 2. 旋转/翻转
    ctx.translate(canvas.width / 2, canvas.height / 2)
    ctx.rotate((rotationDegree.value * Math.PI) / 180)
    ctx.scale(isFlipped.value ? -1 : 1, 1)
    ctx.translate(-canvas.width / 2, -canvas.height / 2)
    ctx.putImageData(originalImageData.value, 0, 0)
    ctx.restore()
    // 3. 获取当前像素数据
    let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    // 4. 应用滤镜
    imageData = applyFilters(imageData)
    // 5. 应用模糊（单独处理，性能较低）
    if (filters.value.blur > 0) {
        imageData = applyBlur(imageData, canvas.width, canvas.height, filters.value.blur)
    }
    // 6. 绘制最终像素
    ctx.putImageData(imageData, 0, 0)
}

// requestAnimationFrame 实现流畅实时响应
let rafId: number | null = null
const scheduleApply = () => {
    if (rafId !== null) cancelAnimationFrame(rafId)
    rafId = requestAnimationFrame(() => {
        applyAllFiltersAndTransforms()
        rafId = null
    })
}

const updateFilters = () => {
    applyAllFiltersAndTransforms()
}

const resetFilters = () => {
    filters.value = {
        brightness: 100,
        contrast: 100,
        saturate: 100,
        grayscale: 0,
        sepia: 0,
        blur: 0,
        grain: 0
    }
    applyAllFiltersAndTransforms()
}

const rotateImage = () => {
    rotationDegree.value = (rotationDegree.value + 90) % 360
    applyAllFiltersAndTransforms()
}

const flipImage = () => {
    isFlipped.value = !isFlipped.value
    applyAllFiltersAndTransforms()
}

const cropImage = () => {
    if (!cropperRef.value) return
    cropperRef.value.getCropData((data: string) => {
        const img = new window.Image()
        img.onload = () => {
            nextTick(() => {
                const canvas = previewCanvas.value
                if (!canvas) return
                canvas.width = img.naturalWidth
                canvas.height = img.naturalHeight
                const ctx = canvas.getContext('2d')
                if (!ctx) return
                ctx.clearRect(0, 0, canvas.width, canvas.height)
                ctx.drawImage(img, 0, 0)
                originalImageData.value = ctx.getImageData(0, 0, canvas.width, canvas.height)
                applyAllFiltersAndTransforms()
            })
        }
        img.src = data
        url.value = img.src
        showCropper.value = false
        rotationDegree.value = 0
        isFlipped.value = false
    })
}

const exportImage = () => {
    const canvas = previewCanvas.value
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'edited-image.png'
    link.href = canvas.toDataURL('image/png', 1.0)
    link.click()
}

// 像素点滤镜处理
function applyFilters(imageData: ImageData): ImageData {
    const d = imageData.data
    const brightness = filters.value.brightness / 100
    const contrast = filters.value.contrast / 100
    const saturate = filters.value.saturate / 100
    const grayscale = filters.value.grayscale / 100
    const sepia = filters.value.sepia / 100
    const grain = filters.value.grain
    for (let i = 0; i < d.length; i += 4) {
        let r = d[i], g = d[i + 1], b = d[i + 2]
        // 亮度
        r = r * brightness
        g = g * brightness
        b = b * brightness
        // 对比度
        r = (r - 128) * contrast + 128
        g = (g - 128) * contrast + 128
        b = (b - 128) * contrast + 128
        // 饱和度
        let [h, s, v] = rgbToHsv(r, g, b)
        s = s * saturate
        let [rr, gg, bb] = hsvToRgb(h, s, v)
        r = rr; g = gg; b = bb
        // 灰度
        if (grayscale > 0) {
            const gray = 0.299 * r + 0.587 * g + 0.114 * b
            r = r * (1 - grayscale) + gray * grayscale
            g = g * (1 - grayscale) + gray * grayscale
            b = b * (1 - grayscale) + gray * grayscale
        }
        // 褐色
        if (sepia > 0) {
            const tr = 0.393 * r + 0.769 * g + 0.189 * b
            const tg = 0.349 * r + 0.686 * g + 0.168 * b
            const tb = 0.272 * r + 0.534 * g + 0.131 * b
            r = r * (1 - sepia) + tr * sepia
            g = g * (1 - sepia) + tg * sepia
            b = b * (1 - sepia) + tb * sepia
        }
        // 颗粒度
        if (grain > 0) {
            const noise = (Math.random() - 0.5) * 2 * grain
            r = Math.max(0, Math.min(255, r + noise))
            g = Math.max(0, Math.min(255, g + noise))
            b = Math.max(0, Math.min(255, b + noise))
        }
        d[i] = Math.max(0, Math.min(255, r))
        d[i + 1] = Math.max(0, Math.min(255, g))
        d[i + 2] = Math.max(0, Math.min(255, b))
    }
    return imageData
}

// 简单高斯模糊（性能较低，适合小 blur）
function applyBlur(imageData: ImageData, width: number, height: number, blur: number): ImageData {
    if (blur <= 0) return imageData
    const src = imageData.data
    const dst = new Uint8ClampedArray(src.length)
    const r = Math.ceil(blur)
    const w = width, h = height
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            let rsum = 0, gsum = 0, bsum = 0, asum = 0, count = 0
            for (let dy = -r; dy <= r; dy++) {
                for (let dx = -r; dx <= r; dx++) {
                    const nx = x + dx, ny = y + dy
                    if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                        const idx = (ny * w + nx) * 4
                        rsum += src[idx]
                        gsum += src[idx + 1]
                        bsum += src[idx + 2]
                        asum += src[idx + 3]
                        count++
                    }
                }
            }
            const i = (y * w + x) * 4
            dst[i] = rsum / count
            dst[i + 1] = gsum / count
            dst[i + 2] = bsum / count
            dst[i + 3] = asum / count
        }
    }
    return new ImageData(dst, width, height)
}

// RGB <-> HSV
const rgbToHsv = (r: number, g: number, b: number): [number, number, number] => {
    r /= 255
    g /= 255
    b /= 255
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const diff = max - min
    let h = 0
    const s = max === 0 ? 0 : diff / max
    const v = max
    if (diff === 0) {
        h = 0
    } else if (max === r) {
        h = 60 * ((g - b) / diff + (g < b ? 6 : 0))
    } else if (max === g) {
        h = 60 * ((b - r) / diff + 2)
    } else if (max === b) {
        h = 60 * ((r - g) / diff + 4)
    }
    return [h, s, v]
}
const hsvToRgb = (h: number, s: number, v: number): [number, number, number] => {
    const c = v * s
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
    const m = v - c
    let r = 0, g = 0, b = 0
    if (h >= 0 && h < 60) {
        [r, g, b] = [c, x, 0]
    } else if (h >= 60 && h < 120) {
        [r, g, b] = [x, c, 0]
    } else if (h >= 120 && h < 180) {
        [r, g, b] = [0, c, x]
    } else if (h >= 180 && h < 240) {
        [r, g, b] = [0, x, c]
    } else if (h >= 240 && h < 300) {
        [r, g, b] = [x, 0, c]
    } else {
        [r, g, b] = [c, 0, x]
    }
    return [
        Math.round((r + m) * 255),
        Math.round((g + m) * 255),
        Math.round((b + m) * 255)
    ]
}

// 初始化时自动适配canvas尺寸
watch(url, () => {
    nextTick(() => {
        if (originalImage.value && previewCanvas.value) {
            previewCanvas.value.width = originalImage.value.naturalWidth
            previewCanvas.value.height = originalImage.value.naturalHeight
        }
    })
})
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
        display: flex;

        .left {
            width: 250px;
            flex-shrink: 0;
            height: 100%;
            padding: 16px;

            .edit-tools {
                margin-top: 20px;

                .tool-section {
                    margin-bottom: 20px;

                    h3 {
                        margin-bottom: 10px;
                        font-size: 14px;
                        color: #666;
                    }
                }
            }
        }

        .right {
            flex: 1;
            height: 100%;

            .preview {
                max-width: 80%;
                max-height: 80%;
                transition: all 0.3s ease;
            }
        }
    }
}

.cropper-container {
    width: 100%;
    height: 100%;
    background: #fff;
    border-radius: 8px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    .cropper-buttons {
        margin-top: 20px;
        display: flex;
        justify-content: flex-end;
        gap: 10px;
    }
}

.filter-sliders {
    .slider-item {
        margin-bottom: 12px;

        span {
            display: block;
            margin-bottom: 4px;
            font-size: 12px;
            color: #666;
        }
    }
}

.reset-button {
    margin-top: 12px;
    width: 100%;
}
</style>