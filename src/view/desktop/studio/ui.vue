<template>
  <div class="ui-container">
    <TextBox v-model="text" :title="'TextBox'" :placeholder="'输出吧'" :maxLength="1000" :height="'160px'"
      :showCounter="true" />
    <div class="divide"></div>
    <Tabs :tabsList="tabsList" @change="tabsChange">
      <div>{{ tabContent }}</div>
    </Tabs>
    <Image src="https://xiaoqiuqiuqiu.oss-cn-hangzhou.aliyuncs.com/demo/1486dc0c43ba45d5a41528ad09e2f208.jpg"
      width="200px" height="400px" alt="图片" />
    <div class="divide"></div>
    <Input label="用户名" id="username" v-model="username" :validator="usernameValidator" @validate="handleValidate" />
    <Input label="密码" id="password" type="password" v-model="password" :validator="passwordValidator"
      @validate="handleValidate" />
    <div @click="checkForm">验证</div>
    <div class="divide"></div>
    <file-import :label="'上传组件'" button-text="点击或拖拽图片上传" placeholder="支持 PNG/JPG/JPEG/BMP 格式图片"
      :accept="'.jpg,.jpeg,.bmp,.png'" @import="importImageFile" :required="true">
    </file-import>
    <div class="divide">
    </div>
    <Dropdown v-model="selectedValue" :options="options" placeholder="选择城市" searchable clearable placement="auto">
    </Dropdown>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import userStore from "@/store/user";
import { showMessage } from "@/utils/dom";
import TextBox from "@/components/common/textBox.vue";
import Tabs from '@/components/common/tabs.vue'
import Input from '@/components/common/input.vue'
import FileImport from '@/components/common/fileImport.vue'
import Dropdown from '@/components/common/dropdown.vue'
import Image from '@/components/common/image.vue'

const text = ref('')
let tabsList = ref([
  { name: 'tab1', status: 0, selected: true, content: '内容1' },
  { name: 'tab2', status: 1, selected: false, content: '内容2' },
  { name: 'tab3', status: 2, selected: false, content: '内容3' }
])
const selectedValue = ref(null)

const options = [
  { value: 1, label: '北京' },
  { value: 2, label: '上海' },
  { value: 3, label: '广州' }
]
const username = ref('');
const password = ref('');
const tabContent = ref('内容1')

const tabsChange = (item: any, index: number) => {
  tabContent.value = item.content
  setCurrentSelected(index)
}
const setCurrentSelected = (index: number) => {
  tabsList.value.forEach(item => {
    item.selected = false
  })
  tabsList.value[index].selected = true
}
// 验证结果收集
const validationResults = ref<{ [key: string]: boolean }>({});

const handleValidate = ({ id, isValid }: { id: string; isValid: boolean }) => {
  validationResults.value[id] = isValid;
};
// 用户名验证逻辑
const usernameValidator = (value: string) => {
  if (!value) {
    return { isValid: false, message: '用户名不能为空' };
  }
  if (value.length < 3) {
    return { isValid: false, message: '用户名至少需要3个字符' };
  }
  return { isValid: true, message: '' };
};

// 邮箱验证逻辑
const passwordValidator = (value: string) => {
  // (?=.*[a-z])：确保至少有一个小写字母。
  // (?=.*[A-Z])：确保至少有一个大写字母。
  // (?=.*\d)：确保至少有一个数字。
  // (?=.*[a-zA-Z]) 确保至少有一个字母
  const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{8,20}$/;
  if (!value) {
    return { isValid: false, message: '密码不能为空' };
  }
  if (!passwordRegex.test(value)) {
    return { isValid: false, message: '密码格式不正确' };
  }
  return { isValid: true, message: '' };
};

// 表单验证方法
const checkForm = async () => {
  const allValid = Object.values(validationResults.value).every((result) => result);
  if (allValid) {
    console.log('验证通过');
  }
};

const importImageFile = async (file: File) => {
  console.log(file);
}

onMounted(() => {
  showMessage({
    type: 'success',
    message: '你好',
    duration: 3000
  })
})
</script>

<style lang="scss" scoped>
.ui-container {
  padding: 24px;
  overflow: auto
}
.divide {
  width: 100%;
  height: 2px;
  margin: 24px 0;
  border-radius: 6px;
  background: #282828
}
</style>