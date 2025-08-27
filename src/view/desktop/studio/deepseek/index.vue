<template>
  <div class="session-list" ref="listRef">
    <dialog-box v-for="item in deepSeekStore.dialogList" :role="item.role" :content="item.content"
      :isLoading="isLoading"></dialog-box>
    <!-- <div v-if="isLoading" class="loading">
      <img class="aiIcon" src="@/assets/images/icons/aiIcon.svg" alt="icon" />
      <div class="dialog">
        思考中
      </div>
    </div> -->
  </div>
  <div class="question-box fixed">
    <el-input v-model="textarea" show-word-limit style="width: 100%" :rows="3" maxlength="10000" type="textarea"
      placeholder="给ai助手发送消息" class="custom-textarea" @keyup.enter="ask" />
    <div class="footer">
      <NButton type="info" @click="empty" :disabled="isLoading">清空对话</NButton>
      <NButton type="info" @click="ask" :loading="isLoading">提问</NButton>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import dialogBox from './dialogBox.vue'
import { apiGetAi } from '@/api/user'
import useUserStore from "@/store/user";
import useDeepSeekStore from '@/store/deepseek'
import { NButton } from 'naive-ui'

const deepSeekStore = useDeepSeekStore()

const textarea = ref('')
const listRef = ref()

const isLoading = ref(false)
const isFirstPush = ref(true)
// const ask = async () => {
//   if (textarea.value === '') {
//     return
//   }
//   dialogList.value.push({
//     role: 'user', content: textarea.value
//   })
//   try{
//     let res = await apiGetAi({
//       list: dialogList.value
//     })
//     dialogList.value.push({
//       role: 'assistant', content: res
//     })
//   }catch (e) {
//     dialogList.value.push({
//       role: 'assistant', content: '失败'
//     })
//   }
// }
const empty = () => {
  deepSeekStore.dialogList = []
}
const getAssistantData = () => {
  if (deepSeekStore.dialogList.length > 4) {
    return deepSeekStore.dialogList.slice(-4)
  } 
  return deepSeekStore.dialogList
}
const scrollTop = () => {
  if (listRef.value) {
    listRef.value.scrollTop = listRef.value.scrollHeight;
  }
}

const ask = () => {
  if (textarea.value === '') return
  if (isLoading.value) return
  deepSeekStore.dialogList.push({
    role: 'user', content: textarea.value
  })
  scrollTop()
  textarea.value = ''
  isLoading.value = true
  // 使用 fetch 获取流式数据
  const response: any = fetch(`${import.meta.env.VITE_API_BASE_URL}/user/ai`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: useUserStore().Authorization
    },
    body: JSON.stringify({
      list: getAssistantData()
    })
  });
  response.then(response => {
    if (!response.ok) {
      isLoading.value = false
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    const processStream = async ({ done, value }) => {
      if (done) {
        isLoading.value = false
        console.log('Stream complete:', buffer);
        isFirstPush.value = true
        return;
      }

      buffer += decoder.decode(value, { stream: true });

      // 处理完整的行
      const lines = buffer.split('\n');
      for (let i = 0; i < lines.length - 1; i++) {
        const line = lines[i].trim();
        if (line.startsWith('data:')) {
          const str = line.substring(5).trim(); // 去掉 "data:" 前缀
          if (str !== '[DONE]') {
            try {
              const parsedData = JSON.parse(str);
              const content = parsedData.choices[0].delta.content;
              if (isFirstPush.value) {
                deepSeekStore.dialogList.push({
                  role: 'assistant', content: content
                })
                isFirstPush.value = false
              } else {
                let index = deepSeekStore.dialogList.length - 1
                console.log(deepSeekStore.dialogList[index].content)
                deepSeekStore.dialogList[index].content = deepSeekStore.dialogList[index].content + content
              }
              scrollTop()
              console.log(content)
            } catch (error) {
              console.error('Error parsing JSON:', error);
            }
          }
        }
      }

      // 保留最后一行（可能不完整）
      buffer = lines[lines.length - 1];

      // 递归读取下一部分数据
      reader.read().then(processStream);
    };

    reader.read().then(processStream);
  }).catch(error => {
    console.error('Error fetching stream:', error);
    isLoading.value = false
  });
}

</script>

<style lang="scss" scoped>
.fixed {
  position: absolute;
  bottom: 2px;
  left: 50%;
  transform: translateX(-50%);
}
.question-box {
  padding: 40px;
  width: 800px;
  display: flex;
  flex-direction: column;
  align-items: center;
  .footer {
    margin-top: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    .disabled {
      opacity: 0.4;
      cursor: not-allowed !important;
    }
    .btn {
      background: #4d6bfe;
      color: #f9f9f9;
      padding: 8px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.4s ease;
      &:hover {
        background: #4258c5;
      }
    }
    .new {
      margin-right: 5px;
    }
  }
  /* 自定义样式 */
  .custom-textarea :deep(.el-textarea__inner) {
    background-color: #f0f0f0; /* 默认背景颜色 */
    color: #333;              /* 默认文字颜色 */
    font-size: 16px;           /* 默认字体大小 */
    border-radius: 24px;        /* 默认圆角 */
    padding: 16px;             /* 默认内边距 */
    transition: background-color 0.3s, color 0.3s; /* 添加过渡效果 */
  }

  /* hover 状态下的样式 */
  .custom-textarea :deep(.el-textarea__inner):hover {
    background-color: #e0e0e0; /* hover 时的背景颜色 */
    color: #555555;              /* hover 时的文字颜色 */
    border: #6b57ff;
  }
  /* focus 状态下的样式 */
  .custom-textarea :deep(.el-textarea__inner):focus {
    box-shadow: 0 0 0 1px #555555 inset;
  }
}
.session-list {
  padding: 64px 140px 49px 140px;
  width: 100%;
  height: 75%;
  overflow-x: hidden;
  overflow-y: auto;
  .loading {
      width: 100%;
      position: relative;
  
      .aiIcon {
        position: absolute;
        width: 36px;
        left: -44px;
        top: 5px;
      }
  
      .dialog {
        padding: 20px 20px 20px 20px;
        //color: #f8faff;
        background-color: #e8e8e9;
        border-radius: 12px;
        display: inline-block;
        /* 根据内容自适应宽度 */
        max-width: 100%;
        // white-space: pre-wrap;
        word-break: break-word;
        font-size: 16px;
        margin-bottom: 32px;
        line-height: 165%;
      }
    }
  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
    background-color: transparent;
  }

  &::-webkit-scrollbar-track {
    background-color: transparent;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 3px;
    background-color: rgba(0, 0, 0, .2);
    transition: background-color .4s;
  }
  &::-webkit-scrollbar-thumb:hover {
    background-color: rgba(0, 0, 0, .4);
  }
}
</style>