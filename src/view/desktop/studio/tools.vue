<template>
  <div class="worker-example">
    <h2>Web Worker 示例</h2>
    <button @click="sortWithWorker">使用 Worker 排序</button>
    <div>
      <span v-if="isRunning">排序中...</span>
      <span v-else>请先输入数组</span>
    </div>
    <div>排序后的结果:</div>
    <div>耗时: {{ timeTaken }} ms</div>
    <div @click="shareToTiktok">
    分享到TikTok
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import sortWorker from '@/utils/worker?worker';

// 状态变量
const inputArray = ref('');
const isRunning = ref(false);
const timeTaken = ref(0);
const worker = ref(null);

// 使用 Worker 排序
const sortWithWorker = () => {
  worker.value = new sortWorker();
  // 监听 Worker 的消息
  worker.value.onmessage = (e) => {
    if (e.data.type === 'start') {
      // 开始事件
      isRunning.value = true;
      timeTaken.value = 0;
    } else if (e.data.type === 'end') {
      // 结束事件
      isRunning.value = false;
      console.log(e.data,'结束');
      timeTaken.value = e.data.timeTaken
      worker.value.terminate();
    }
  };
  worker.value.onerror = (error) => {
    console.error('Worker 错误:', error);
    worker.value.terminate(); // 出错时终止 Worker
  };
  // 发送数据到 Worker
  worker.value.postMessage(12);
};

const shareToTiktok = () => {
    
}
</script>

<style scoped>
.worker-example {
  margin: 20px;
  padding: 20px;
  border: 1px solid #ccc;
}
</style>