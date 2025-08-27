<template>
  <div :class="props.role" class="container">
    <!-- <n-popover trigger="hover">
      <template #trigger>
        <img class="aiIcon" v-show="props.role !== 'user'" src="@/assets/images/icons/aiIcon.svg" alt="icon" />
        <div class="dialog" v-html="text">
        </div>
      </template>
      <span>或许不想知道你的花园长得咋样</span>
    </n-popover> -->
    <img class="aiIcon" v-show="props.role !== 'user'" src="@/assets/images/icons/aiIcon.svg" alt="icon" />
    <img class="avatar" v-show="props.role === 'user'" src="@/assets/images/deepseek/avatar.png">
    <div class="dialog" v-html="text">
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, watch, ref, onMounted } from "vue";
import { Marked } from "marked";
import { markedHighlight } from "marked-highlight";
import hljs from 'highlight.js';
import 'highlight.js/lib/languages/javascript';
// import "highlight.js/styles/default.css"; // 引入 highlight.js 的样式文件
import "highlight.js/styles/github-dark.css"
// import "highlight.js/styles/far.css"; // 引入 highlight.js 的样式文件
import useUserStore from '@/store/user'

const props = defineProps({
  role: {
    type: String,
    default: 'user'
  },
  content: {
    type: String,
    default: ''
  }
})
const userStore = useUserStore()

const text = ref()
const markedClient = new Marked(
  markedHighlight({
    emptyLangClass: 'hljs',
    langPrefix: 'hljs language-',
    highlight(code, lang, info) {
      // hljs.getLanguage(lang) ? lang :
      const language = 'javascript';
      return hljs.highlight(code, { language }).value;
    }
  })
);

 watch(() => props.content,async (newVal) => { 
   text.value = await markedClient.parse(props.content)
 })

 onMounted(async () => {
   text.value = await markedClient.parse(props.content)
 })


</script>

<style lang="scss" scoped>
.container {
  width: 100%;
  position: relative;
}
.aiIcon {
  position: absolute;
  width: 36px;
  left: -44px;
  top: 5px;
}
.avatar {
  position: absolute;
  width: 36px;
  right: -44px;
  top: 5px;
}
.user {
  display: flex;
  justify-content: flex-end;
}
.assistant {
  display: flex;
  justify-content: flex-start;
}
.dialog {
  padding: 20px 20px 20px 20px;
  //color: #f8faff;
  background-color: #e8e8e9;
  border-radius: 12px;
  display: inline-block; /* 根据内容自适应宽度 */
  max-width: 100%;
  // white-space: pre-wrap;
  word-break: break-word;
  font-size: 16px;
  margin-bottom: 32px;
  line-height: 165%;
  p {
    line-height: 170% !important;
  }
  ul {
    list-style: none; /* 去掉默认标记 */
    padding-left: 0; /* 移除默认缩进 */
  }

  ul li {
    position: relative; /* 为伪元素定位 */
    padding-left: 20px; /* 根据需要调整 */
  }

  ul li::before {
    content: '•'; /* 自定义标记，可以是任意字符或图标 */
    position: absolute;
    left: 0;
    top: 0;
  }
}

</style>