<template>
  <div class="tools" ref="toolRef">
    <div class="item" ref="itemRef" v-for="(item,index) in listCount">
      <div class="icon" @mouseenter="play(index)" @mouseleave="pause(index)">
        <img class="thumb" src="@/assets/output.jpg" alt="img" />
        <video ref="videoRefList" class="img-icon" src="@/assets/video(1).mp4"></video>
      </div>
      <div class="title flex-center">AI Video Enhancer</div>
    </div>
    <div class="item fill" v-for="item in fillCount">
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from "vue";

const toolRef = ref()
const itemRef = ref<any>([])
const videoRefList = ref<any>([])
const listCount = ref(2)
const fillCount = ref(0)
const update = () => {
  let width = document.body.offsetWidth
  let rowNum
  if (width > 1500) {
    rowNum = 6
  } else if (width < 1500&&width > 1200) {
    rowNum = 4
  } else {
    rowNum = 3
  }
  let lastRowNum = listCount.value%rowNum
  fillCount.value = rowNum - lastRowNum
}
const play = (index: number) => {
  videoRefList.value[index].play()
}
const pause = (index: number) => {
  videoRefList.value[index].pause()
}
onMounted(() => {
  window.addEventListener('resize', update, false)
  update()
})
onUnmounted(() => {
  window.removeEventListener('resize', update, false)
})

</script>

<style lang="scss" scoped>
.tools {
  margin-top: 32px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px 24px;
  .item {
    height: calc((100vw - 250px) / 10.5);
    border-radius: 12px;
    background: #F6F7F9;
    overflow: hidden;
    flex-grow: 0;
    flex-shrink: 0;
    flex-basis: calc((100vw - 250px) / 7);
    display: flex;
    flex-direction: column;
    cursor: pointer;
    &:hover {
      //.img-icon {
      //  scale: 1.1;
      //  transition: scale 0.3s ease;
      //}
      .thumb {
        opacity: 0 !important;
      }
    }
    .icon {
      height: calc(100% - 45px);
      width: 100%;
      object-fit: cover;
      overflow: hidden;
      position: relative;
      .thumb {
        position: absolute;
        width: 100%;
        object-fit: cover;
        opacity: 1;
      }
      .img-icon {
        width: 100%;
        object-fit: cover;
      }

    }
    .title {
      height: 45px;
      width: 100%;
    }
  }
  @media (max-width: 1500px) {
    .item {
      height: calc((100vw - 250px) / 7.5);
      flex-basis: calc((100vw - 250px) / 5);
    }
  }
  @media (max-width: 1200px) {
    .item {
      height: calc((100vw - 250px) / 6);
      flex-basis: calc((100vw - 250px) / 4);
    }
  }
  .fill {
    opacity: 0;
  }
}
</style>