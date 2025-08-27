<template>
    <Header></Header>
    <div class="content">
        <LeftMenu :menuList="navList" @clickMenuItem="clickMenuItem" :width="150"></LeftMenu>
        <div class="center-content">
            <div class="left">
                <file-import 
                    :label="'上传视频'" 
                    button-text="点击或拖拽视频上传" 
                    placeholder="支持 MP4/AVI/MOV 格式视频"
                    :accept="'.mp4,.avi,.mov'" 
                    @import="importVideoFile" 
                    :required="true">
                </file-import>

                <div class="edit-tools" v-if="videoUrl">
                    <div class="tool-section">
                        <h3>视频编辑</h3>
                        <n-button-group>
                            <n-button @click="showTrim = true">剪辑</n-button>
                            <n-button @click="showConvert = true">转码</n-button>
                            <n-button @click="showFilter = true">滤镜</n-button>
                        </n-button-group>
                    </div>

                    <div class="tool-section">
                        <n-button type="primary" @click="exportVideo" :loading="processing">导出视频</n-button>
                    </div>
                </div>
            </div>

            <div class="right flex-center">
                <video 
                    class="preview" 
                    :src="videoUrl" 
                    controls
                    ref="videoRef"
                    :style="videoStyle">
                </video>
            </div>
        </div>
    </div>

    <!-- 剪辑弹窗 -->
    <n-modal v-model:show="showTrim" preset="card" style="width: 600px;" title="视频剪辑">
        <div class="trim-container">
            <div class="time-range">
                <n-slider
                    v-model:value="trimRange"
                    range
                    :min="0"
                    :max="videoDuration"
                    :step="0.1"
                    @update:value="updateTrimRange"
                />
                <div class="time-display">
                    <span>{{ formatTime(trimRange[0]) }}</span>
                    <span>{{ formatTime(trimRange[1]) }}</span>
                </div>
            </div>
            <n-progress
                    type="line"
                    :percentage="processProgress"
                    color="#18a058"
                    indicator-placement="inside"
                    processing
                />
            <div class="trim-buttons">
                <n-button @click="showTrim = false">取消</n-button>
                <n-button type="primary" @click="trimVideo" :loading="processing">确认剪辑</n-button>
            </div>
        </div>
    </n-modal>

    <!-- 转码弹窗 -->
    <n-modal v-model:show="showConvert" preset="card" style="width: 600px;" title="视频转码">
        <div class="convert-container">
            <n-form :model="convertOptions" label-placement="left">
                <n-form-item label="输出格式">
                    <n-select
                        v-model:value="convertOptions.format"
                        :options="formatOptions"
                    />
                </n-form-item>
                <n-form-item label="视频编码">
                    <n-select
                        v-model:value="convertOptions.videoCodec"
                        :options="videoCodecOptions"
                    />
                </n-form-item>
                <n-form-item label="音频编码">
                    <n-select
                        v-model:value="convertOptions.audioCodec"
                        :options="audioCodecOptions"
                    />
                </n-form-item>
                <n-form-item label="视频质量">
                    <n-slider
                        v-model:value="convertOptions.quality"
                        :min="0"
                        :max="100"
                        :step="1"
                    />
                </n-form-item>
            </n-form>
            <div class="convert-buttons">
                <n-button @click="showConvert = false">取消</n-button>
                <n-button type="primary" @click="convertVideo" :loading="processing">开始转码</n-button>
            </div>
        </div>
    </n-modal>

    <!-- 滤镜弹窗 -->
    <n-modal v-model:show="showFilter" preset="card" style="width: 600px;" title="视频滤镜">
        <div class="filter-container">
            <div class="filter-sliders">
                <div class="slider-item">
                    <span>亮度</span>
                    <n-slider v-model:value="filters.brightness" :min="0" :max="200" :step="1" @update:value="updateFilters" />
                </div>
                <div class="slider-item">
                    <span>对比度</span>
                    <n-slider v-model:value="filters.contrast" :min="0" :max="200" :step="1" @update:value="updateFilters" />
                </div>
                <div class="slider-item">
                    <span>饱和度</span>
                    <n-slider v-model:value="filters.saturation" :min="0" :max="200" :step="1" @update:value="updateFilters" />
                </div>
                <div class="slider-item">
                    <span>模糊</span>
                    <n-slider v-model:value="filters.blur" :min="0" :max="10" :step="0.1" @update:value="updateFilters" />
                </div>
            </div>
            <div class="filter-buttons">
                <n-button @click="resetFilters">重置</n-button>
                <n-button type="primary" @click="applyFilters" :loading="processing">应用滤镜</n-button>
            </div>
        </div>
    </n-modal>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import Header from "@/components/biz/header/index.vue"
import LeftMenu from "@/components/biz/leftMenu/index.vue"
import FileImport from '@/components/common/fileImport.vue'
import { NButton, NButtonGroup, NSlider, NModal, NForm, NFormItem, NSelect, NProgress } from 'naive-ui'
import { createFFmpeg, fetchFile } from "@ffmpeg/ffmpeg"
import { cutFile, filterFile } from '@/utils/media/ffmpeg'
import { trimParams } from '@/types/common'

interface ListItem {
    name: string,
    path: string
}

const router = useRouter()
const videoUrl = ref('')
const currentFile = ref< File | null>()
const videoRef = ref()
const processing = ref(false)
const videoDuration = ref(0)
const showTrim = ref(false)
const showConvert = ref(false)
const showFilter = ref(false)
const trimRange = ref([0, 0])
const processProgress = ref()

const navList = ref<ListItem[]>([
    { name: '视频编辑', path: 'videoEditor' },
])

const filters = ref({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0
})

const convertOptions = ref({
    format: 'mp4',
    videoCodec: 'h264',
    audioCodec: 'aac',
    quality: 80
})

const formatOptions = [
    { label: 'MP4', value: 'mp4' },
    { label: 'AVI', value: 'avi' },
    { label: 'MOV', value: 'mov' },
    { label: 'MKV', value: 'mkv' }
]

const videoCodecOptions = [
    { label: 'H.264', value: 'h264' },
    { label: 'H.265', value: 'h265' },
    { label: 'VP9', value: 'vp9' }
]

const audioCodecOptions = [
    { label: 'AAC', value: 'aac' },
    { label: 'MP3', value: 'mp3' },
    { label: 'Opus', value: 'opus' }
]

const videoStyle = computed(() => {
    return {
        filter: `
            brightness(${filters.value.brightness}%)
            contrast(${filters.value.contrast}%)
            saturate(${filters.value.saturation}%)
            blur(${filters.value.blur}px)
        `
    }
})

const clickMenuItem = (item: ListItem) => {
    router.push({ name: item.path })
}

const importVideoFile = async (file: File) => {
    currentFile.value = file
    videoUrl.value = URL.createObjectURL(file)
    // 重置编辑状态
    resetFilters()
    
    // 获取视频时长
    if (videoRef.value) {
        videoRef.value.onloadedmetadata = () => {
            videoDuration.value = videoRef.value.duration
            trimRange.value = [0, videoRef.value.duration]
        }
    }
}

const updateFilters = () => {
    // 滤镜值已经通过 v-model 自动更新
}

const resetFilters = () => {
    filters.value = {
        brightness: 100,
        contrast: 100,
        saturation: 100,
        blur: 0
    }
}

const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = Math.floor(seconds % 60)
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

const updateTrimRange = (value: number | number[]) => {
    if (Array.isArray(value)) {
        trimRange.value = value as [number, number]
    }
}
const getTrimRange = () => {
    let data: trimParams = {
        trimDuration: 0,
        startTime: 0
    }
    const [start, end] = trimRange.value.map(v => parseFloat(v.toFixed(1))); // 统一精度处理
    
    if (start > end) {
        data.trimDuration = parseFloat((start - end).toFixed(1)); // 保留1位小数
        data.startTime = parseFloat(end.toFixed(1));
    } else {
        data.trimDuration = parseFloat((end - start).toFixed(1));
        data.startTime = parseFloat(start.toFixed(1));
    }
    return data;
}

const trimVideo = async () => {
    processing.value = true
    try {
        if (!currentFile.value) return
        let data = getTrimRange()
        processProgress.value = 0
        let processedUrl = await cutFile(currentFile.value, data, (progress) => {
            console.log(`处理进度: ${Math.floor(progress * 100)}%`);
            if (0 < progress && progress < 1) {
                processProgress.value = Math.floor(progress * 100)
            }
        })
        if (processedUrl) {
            videoUrl.value = processedUrl
            processProgress.value = 0
        }
        showTrim.value = false
    } catch (error) {
        console.error('视频剪辑失败:', error)
    } finally {
        processing.value = false
    }
}

const convertVideo = async () => {
    processing.value = true
    try {
        const ffmpeg = createFFmpeg({ log: true })
        await ffmpeg.load()
        
        // 写入输入文件
        ffmpeg.FS('writeFile', 'input.mp4', await fetchFile(videoRef.value.src))
        
        // 构建转码命令
        const command = [
            '-i', 'input.mp4',
            '-c:v', convertOptions.value.videoCodec,
            '-c:a', convertOptions.value.audioCodec,
            '-crf', (100 - convertOptions.value.quality).toString(),
            'output.' + convertOptions.value.format
        ]
        
        // 执行转码命令
        await ffmpeg.run(...command)
        
        // 读取输出文件
        const data = ffmpeg.FS('readFile', `output.${convertOptions.value.format}`)
        
        // 创建新的视频 URL
        const blob = new Blob([data.buffer], { type: `video/${convertOptions.value.format}` })
        videoUrl.value = URL.createObjectURL(blob)
        
        // 清理文件
        ffmpeg.FS('unlink', 'input.mp4')
        ffmpeg.FS('unlink', `output.${convertOptions.value.format}`)
        
        showConvert.value = false
    } catch (error) {
        console.error('视频转码失败:', error)
    } finally {
        processing.value = false
    }
}

const applyFilters = async () => {
    processing.value = true
    try {
        const ffmpeg = createFFmpeg({ log: true })
        await ffmpeg.load()
        
        // 写入输入文件
        ffmpeg.FS('writeFile', 'input.mp4', await fetchFile(videoRef.value.src))
        
        // 构建滤镜命令
        const filterString = [
            `brightness=${(filters.value.brightness - 100) / 100}`,
            `contrast=${(filters.value.contrast - 100) / 100}`,
            `saturation=${(filters.value.saturation - 100) / 100}`,
            filters.value.blur > 0 ? `boxblur=${filters.value.blur}:1` : ''
        ].filter(Boolean).join(',')
        
        // 执行滤镜命令
        await ffmpeg.run(
            '-i', 'input.mp4',
            '-vf', filterString,
            '-c:a', 'copy',
            'output.mp4'
        )
        
        // 读取输出文件
        const data = ffmpeg.FS('readFile', 'output.mp4')
        
        // 创建新的视频 URL
        const blob = new Blob([data.buffer], { type: 'video/mp4' })
        videoUrl.value = URL.createObjectURL(blob)
        
        // 清理文件
        ffmpeg.FS('unlink', 'input.mp4')
        ffmpeg.FS('unlink', 'output.mp4')
        
        showFilter.value = false
    } catch (error) {
        console.error('滤镜应用失败:', error)
    } finally {
        processing.value = false
    }
}

const exportVideo = async () => {
    processing.value = true
    try {
        const ffmpeg = createFFmpeg({ log: true })
        await ffmpeg.load()
        
        // 写入输入文件
        ffmpeg.FS('writeFile', 'input.mp4', await fetchFile(videoRef.value.src))
        
        // 构建滤镜命令
        const filterString = [
            `brightness=${(filters.value.brightness - 100) / 100}`,
            `contrast=${(filters.value.contrast - 100) / 100}`,
            `saturation=${(filters.value.saturation - 100) / 100}`,
            filters.value.blur > 0 ? `boxblur=${filters.value.blur}:1` : ''
        ].filter(Boolean).join(',')
        
        // 执行导出命令
        await ffmpeg.run(
            '-i', 'input.mp4',
            '-vf', filterString,
            '-c:a', 'copy',
            'output.mp4'
        )
        
        // 读取输出文件
        const data = ffmpeg.FS('readFile', 'output.mp4')
        
        // 创建下载链接
        const blob = new Blob([data.buffer], { type: 'video/mp4' })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `edited-video-${Date.now()}.mp4`
        link.click()
        
        // 清理文件
        ffmpeg.FS('unlink', 'input.mp4')
        ffmpeg.FS('unlink', 'output.mp4')
    } catch (error) {
        console.error('视频导出失败:', error)
    } finally {
        processing.value = false
    }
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

.trim-container,
.convert-container,
.filter-container {
    width: 100%;
    background: #fff;
    border-radius: 8px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 20px;

    .trim-buttons,
    .convert-buttons,
    .filter-buttons {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
    }
}

.time-range {
    .time-display {
        display: flex;
        justify-content: space-between;
        margin-top: 8px;
        color: #666;
        font-size: 14px;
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
</style>
