<template>
  <div class="header flex-center">
    <div class="left"><img @click="clickToHome" class="icon" src="@/assets/icon.png" alt="icon"></div>
    <div class="center">
      <slot></slot>
    </div>
    <div class="right">
      <div v-show="userStore.Authorization === ''" @click="clickMenuItem()">
        login
      </div>
      <div v-show="userStore.Authorization !== ''" class="flex-center">
        <el-popover :width="250" trigger="hover">
          <template #reference>
            <img class="avatar" :src="userStore.userInfo?.headImg" alt="avatar" crossorigin="anonymous">
          </template>
          <template #default>
            <div v-for="(item,index) in personalList" @click="ListTrigger(item)" class="user-list">
              <div class="list-item">
                <div class="item-left">{{ item.name }}</div>
                <div class="item-right">
                  <img src="@/assets/images/icons/arrow.svg" alt="arrow">
                </div>
              </div>
              <!-- <div class="list-item">
                <div class="item-left">Logout</div>
                <div class="item-right">
                  <img src="@/assets/images/icons/arrow.svg" alt="arrow">
                </div>
              </div> -->
            </div>
          </template>
        </el-popover>
      </div>
    </div>
  </div>
  <popup v-model:show="userInfoShow" v-if="userInfoShow" @close="() => { userInfoShow = false }">
    <div class="user-container">
      <div class="user-avatar" @click="changeAv">
        <div class="mask"></div>
        <div class="upload-text">change avatar</div>
        <img class="content" :src="userStore.userInfo.headImg" alt="avatar" crossorigin="anonymous" />
      </div>
      <div class="name">{{ userStore.userInfo.name }}</div>
    </div>
  </popup>
  <!-- 裁剪弹窗 -->
  <n-modal v-model:show="showCropper" preset="card" style="width: 600px; height: 600px;" title="图片裁剪">
    <div class="cropper-container">
      <VueCropper ref="cropperRef" :img="url" :outputSize="1" :outputType="'png'" :info="true" :full="true"
        :canMove="true" :canMoveBox="true" :original="true" :autoCrop="true" :autoCropWidth="400" :autoCropHeight="400"
        :fixedBox="false" :fixed="false" :centerBox="true" crossorigin="anonymous" />
      <div class="cropper-buttons">
        <n-button @click="showCropper = false">取消</n-button>
        <n-button type="primary" @click="cropImage">确认裁剪</n-button>
      </div>
    </div>
  </n-modal>
</template>

<script lang="ts" setup>
import { useRouter } from "vue-router";
import { ref, watch } from "vue";
import useUserStore from '@/store/user'
import { apiGetUserInfo } from '@/api/user'
import popup from '@/components/common/popup.vue'
import { apiChangeAvatar } from '@/api/user'
import { selectFile } from "@/utils/common";
import { VueCropper } from 'vue-cropper'
import 'vue-cropper/dist/index.css'
import { NButton, NModal } from 'naive-ui'
import { base64ToBlob, blobToFile } from "@/utils/convert";

const router = useRouter()
const userStore = useUserStore()

const userInfoShow = ref(false)
const personalList = ref([
  { name: 'Personal Information', trigger: 'info' },
  { name: 'Log Out', trigger: 'logout' },
])
const showCropper = ref(false)
const cropperRef = ref()
const url = ref('')
const fileName = ref('')

const clickMenuItem = () => {
  router.push({ path:'/login' })
}
const clickToHome = () => {
  router.push({ path: '/studio' })
}
const cropImage = () => {
  showCropper.value = false
  if (!cropperRef.value) return
  cropperRef.value.getCropData(async (data: string) => {
    url.value = data
    const blob = base64ToBlob(data)
    // 创建文件对象，文件名使用时间戳确保唯一性
    const file = blobToFile(blob, `cropped-image-${Date.now()}.png`)
    const formData = new FormData();
    formData.append('file', file)
    formData.append('url', userStore.userInfo.headImg)
    let res: any = await apiChangeAvatar(formData)
    if (res.code === 200) {
      apiGetUserInfo()
    }
  })
}
const ListTrigger = (item: any) => {
  if (item.trigger === 'info') {
    userInfoShow.value = true
  } else if (item.trigger === 'logout') {
    userStore.setAuthorization('')
    router.push({ name: 'login' })
  }
}
const changeAv = async () => {
  selectFile(false, '.png,.jpg,.webm', async (file) => {
    fileName.value = file.name
    url.value = URL.createObjectURL(file)
    showCropper.value = true
  })
}
watch(() => userStore.Authorization,async (newVal) => {
  if (newVal !== '') {
    try {
      await apiGetUserInfo()
    } catch (error: any) {

      if (error.response?.status === 401) {
        // 返回登录页
        router.push({ name: 'login' })
      }
    }
  }
},{ immediate: true })

</script>

<style lang="scss" scoped>
@use "@/styles/vars";
.header {
  height: 64px;
  width: 100%;
  padding: 0 20px;
  background: #ffffff;
  //color: #f9f9f9;
  border-bottom: 1px solid #E6E6E6;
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
.left {
  flex-shrink: 0;
  width: 200px;
  .icon {
    width: 40px;
    cursor: pointer;
    // filter: grayscale(1);
    transition: all 0.4s ease;
  }

}
.center {
  flex: 1;
}
.right {
  flex-shrink: 0;
  cursor: pointer;
  .avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    margin-right: 4px;
  }
}
.user-container {
  width: 500px;
  height: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 60px;
  .user-avatar {
    width: 96px;
    height: 96px;
    background-color: #7f7f7f;
    border-radius: 50%;
    margin-bottom: 16px;
    overflow: hidden;
    cursor: pointer;
    position: relative;
    &:hover {
      .mask {
        opacity: 1;
      }
    
      .upload-text {
        opacity: 1;
      }
    }
    .mask {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.3);
      opacity: 0;
      transition: all 0.3s ease;
    }
    .upload-text {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: #fff;
      font-size: 14px;
      font-weight: 500;
      opacity: 0;
      transition: all 0.3s ease;
    }
    .content {
      width: 100%;
      height: 100%;
    }
    &:hover {
      opacity: 0.9;
    }
  }
}
.el-popper {
  .user-list {
    // padding: 2px;
    .list-item {
      width: 100%;
      height: 40px;
      padding: 0 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-radius: 6px;
      transition: all 0.3s ease;
      color: #000000;
      cursor: pointer;
      &:hover {
        background: vars.$default-hover-color;
      }
    }
  }
}
</style>