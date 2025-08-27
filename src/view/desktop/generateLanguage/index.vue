<template>
    <Header></Header>
    <div class="content">
        <LeftMenu :menuList="navList" @clickMenuItem="clickMenuItem" :width="150"></LeftMenu>
        <div class="center-content">
            <div class="left">
                <n-card class="upload-card" :bordered="false">
                    <template #header>
                        <div class="card-header">
                            <n-icon><upload-outlined /></n-icon>
                            <span>文件上传</span>
                        </div>
                    </template>

                    <div class="upload-container">
                        <file-import
                            :label="'上传组件'"
                            button-text="点击或拖拽文件上传"
                            placeholder="支持 XLSX文件"
                            :accept="'.xlsx'"
                            @import="importImageFile"
                            :required="true"
                            :disabled="isUploading">
                        </file-import>

                        <div class="upload-info" v-if="file">
                            <n-space vertical>
                                <div class="file-info">
                                    <n-icon><file-outlined /></n-icon>
                                    <span>{{ file.name }}</span>
                                </div>
                                <div class="file-size">
                                    <n-icon><info-circle-outlined /></n-icon>
                                    <span>{{ formatFileSize(file.size) }}</span>
                                </div>
                            </n-space>
                        </div>

                        <div class="progress-section" v-if="isUploading">
                            <n-progress
                                type="line"
                                :percentage="progress"
                                :processing="true"
                                :indicator-placement="'inside'">
                            </n-progress>
                            <div class="status-text">
                                <n-spin size="small" v-if="progress < 100" />
                                <span>{{ uploadStatus }}</span>
                            </div>
                        </div>

                        <n-button
                            class="upload-btn"
                            type="primary"
                            @click="upload"
                            :loading="isUploading"
                            :disabled="!file || isUploading">
                            {{ isUploading ? '上传中...' : '开始上传' }}
                        </n-button>
                    </div>
                </n-card>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import Header from "@/components/biz/header/index.vue";
import LeftMenu from "@/components/biz/leftMenu/index.vue"
import { useRouter } from "vue-router";
import FileImport from '@/components/common/fileImport.vue'
import { apiCheckFile, apiGenerateLanguage, apiMergeFile } from '@/api/file'
import SparkMD5 from 'spark-md5';
import { UploadOutlined, FileOutlined, InfoCircleOutlined } from '@vicons/antd'

interface ListItem {
    name: string,
    path: string
}
const router = useRouter()

// <ListItem[]>
const navList = ref<any>([
    { name: 'language', path: 'language' },
    // { name: 'demo', path: 'demo' },
    // { name: 'infinite-scrolling', path: 'infiniteScrolling' },
    // { name: 'UI-Component', path: 'ui' },
    // { name: 'waveGeneration', path: 'waveGeneration' },
    // { name: 'echarts', path: 'echarts' },
    // { name: 'deepseek', path: 'deepseek' }
])
const CHUNK_SIZE = 2 * 1024 * 1024; // 2MB分块
const file = ref<null|File>(null);
const hash = ref<any>('');
const progress = ref(0);
const isUploading = ref(false);
const uploadStatus = ref('准备上传');

const clickMenuItem = (item: ListItem) => {
    // router.push({ name: item.path })
}

const importImageFile = async (selectedFile: File) => {
    console.log(selectedFile);
    file.value = selectedFile
    hash.value = await calculateFileHash(selectedFile);
}
// 分片计算文件哈希
const calculateFileHash = (file: File) => {
    return new Promise((resolve) => {
        const spark = new SparkMD5.ArrayBuffer();
        const reader = new FileReader();
        const chunkSize = CHUNK_SIZE;
        const chunks = Math.ceil(file.size / chunkSize);
        let currentChunk = 0;

        reader.onload = (e: any) => {
            spark.append(e.target.result);
            currentChunk++;

            if (currentChunk < chunks) {
                loadNext();
            } else {
                resolve(spark.end());
            }
        };

        function loadNext() {
            const start = currentChunk * chunkSize;
            const end = start + chunkSize >= file.size ? file.size : start + chunkSize;
            reader.readAsArrayBuffer(file.slice(start, end));
        }

        loadNext();
    });
};

const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const upload = async () => {
    if (!file.value) return;

    isUploading.value = true;
    uploadStatus.value = '正在计算文件哈希...';

    try {
        const chunkSize = CHUNK_SIZE;
        const chunks = Math.ceil(file.value.size / chunkSize);
        const uploadedChunks = await checkExistingChunks();

        uploadStatus.value = '开始上传文件分片...';

        for (let i = 0; i < chunks; i++) {
            if (uploadedChunks.includes(i)) continue;

            const start = i * chunkSize;
            const end = Math.min(start + chunkSize, file.value.size);
            const chunk = file.value.slice(start, end);

            const formData = new FormData();
            formData.append('chunk', chunk);
            formData.append('hash', hash.value);
            formData.append('index', i.toString());

            await apiGenerateLanguage(formData);
            progress.value = Math.round(((i + 1) / chunks) * 100);
            uploadStatus.value = `正在上传第 ${i + 1}/${chunks} 个分片`;
        }

        uploadStatus.value = '正在合并文件分片...';
        await mergeChunks();

        uploadStatus.value = '上传完成！';
        setTimeout(() => {
            isUploading.value = false;
            uploadStatus.value = '准备上传';
        }, 2000);
    } catch (error) {
        uploadStatus.value = '上传失败，请重试';
        isUploading.value = false;
    }
}
// 检查已上传的分块
const checkExistingChunks = async () => {
    // const response = await axios.get('http://localhost:3000/check', {
    //     params: { hash: hash.value }
    // });
    const response = await apiCheckFile({
       hash: hash.value
    })
    return response.existedChunks;
};
// 合并请求
const mergeChunks = async () => {
    // await axios.post('http://localhost:3000/merge', {
    //     filename: file.value.name,
    //     hash: hash.value,
    //     chunkSize: CHUNK_SIZE
    // });
    await apiMergeFile({
        filename: file.value?.name,
        hash: hash.value,
        chunkSize: CHUNK_SIZE
    })
};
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
        padding: 20px;

        .left {
            width: 100%;
            max-width: 500px;
            margin: 0 auto;
            height: 100%;

            .upload-card {
                .card-header {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 16px;
                    font-weight: 500;
                }

                .upload-container {
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                }

                .upload-info {
                    margin-top: 16px;

                    .file-info, .file-size {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        color: #666;
                    }
                }

                .progress-section {
                    margin-top: 16px;

                    .status-text {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        margin-top: 8px;
                        color: #666;
                        font-size: 14px;
                    }
                }

                .upload-btn {
                    margin-top: 16px;
                    width: 100%;
                }
            }
        }
    }
}
</style>