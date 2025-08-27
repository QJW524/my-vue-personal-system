<template>
  <div class="pdf-editor">
    <div class="toolbar">
      <el-upload class="upload-btn" action="#" :auto-upload="false" :show-file-list="false" accept=".pdf"
        @change="handleFileChange">
        <el-button type="primary">打开PDF文件</el-button>
      </el-upload>
    </div>
    <div class="pdf-container" ref="pdfContainer">
      <!-- <canvas ref="pdfCanvas" class="pdf-canvas"></canvas> -->
      <PdfApp style="height: 100%; width: 100%; padding: 20px;" :pdf="url"></PdfApp>
    </div>
  </div>
</template>

<script setup lang="ts">
import PdfApp from "vue3-pdf-app";
import "vue3-pdf-app/dist/icons/main.css";
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const pdfContainer = ref<HTMLElement | null>(null)
const url = ref('')

// 处理文件上传
const handleFileChange = async (file: any) => {
  try {
    url.value = URL.createObjectURL(file.raw)
  } catch (error) {
    ElMessage.error('PDF文件加载失败')
    console.error(error)
  }
}

onMounted(() => {
  // 初始化时的操作
})
</script>

<style scoped lang="scss">
.pdf-editor {
  height: 100%;
  display: flex;
  flex-direction: column;

  .toolbar {
    padding: 16px;
    border-bottom: 1px solid #dcdfe6;
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .pdf-container {
    flex: 1;
    overflow: auto;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 20px;
    background-color: #f5f7fa;

    .pdf-canvas {
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    }
  }
}
</style>
