<template>
  <teleport to="body">
    <div class="login-mask flex-center">
      <div class="login-container">
        <img class="left" src="@/assets/loginIcon.jpg" alt="icon">
        <div v-if="showType === 0" class="right flex-center-column">
          <div class="form-container">
            <Input
              label="用户名"
              id="username"
              v-model="username"
              :validator="usernameValidator"
              @validate="handleValidate"
            />
            <Input
              label="密码"
              id="password"
              type="password"
              v-model="password"
              :validator="passwordValidator"
              @validate="handleValidate"
            />
          </div>
            <div class="submit flex-center" @click="checkForm">Login</div>
            <div class="signup">no account? <span @click="() => { showType = 1 }">sign up</span></div>
        </div>
        <div v-if="showType === 1" class="right flex-center-column">
        </div>
      </div>
    </div>
  </teleport>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { apiLogin } from '@/api/user'
import useUserStore from '@/store/user'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import Input from '@/components/common/input.vue'

const userStore = useUserStore()
const router = useRouter()

const showType = ref(0) // 0登录 1注册 2修改密码
const username = ref('');
const password = ref('');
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
  // if (allValid) {
    try {
      let res: any = await apiLogin({
        userName: username.value,
        password: password.value,
      })
      if (res.code !== 200) {
        ElMessage.error('密碼錯誤')
        return
      }
      userStore.setAuthorization(res.token)
      router.push({ name: 'home' })
    } catch {
      ElMessage.error('登录失败')
    }
  // } else {
  //   console.log('表单验证失败');
  // }
};

</script>

<style lang="scss" scoped>
.login-mask {
  position: fixed;
  top: 0;
  width: 100%;
  height: 100%;
  background-image: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  .login-container {
    display: flex;
    border-radius: 8px;
    overflow: hidden;
    height: 550px;
    .left {
      width: 550px;
    }
    .right {
      width: 550px;
      padding: 0 32px;
      background-image: linear-gradient(to top, #e6e9f0 0%, #eef1f5 100%);
      .form-container {
        margin-bottom: 12px;
        width: 100%;
      }
      .signup {
        margin-top: 5px;
        span {
          cursor: pointer;
          color: #6b57ff;
        }
      }
      .submit {
        width: 90%;
        height: 60px;
        border-radius: 12px;
        color: #f9f9f9;
        background: #6b57ff;
        transition: all 0.4s ease;
        font-size: 18px;
        cursor: pointer;
        &:hover {
          filter: brightness(1.2);
        }
      }

    }
  }
}
</style>