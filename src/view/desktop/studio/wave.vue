<template>
  <img class="image-container" :src="imageLink">
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue'
import icon from '@/assets/vue.svg'

const originalImage = ref('https://xiaoqiuqiuqiu.oss-cn-hangzhou.aliyuncs.com/demo/612429349dbebdede530a677415801c3.jpeg')
const imageLink = ref<string>('')

const loadImage = (url: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = url
  img.onload = () => resolve(img)
  img.onerror = reject
})

const drawImageWatermark = async (options: {
  sizeRatio?: number;
  verticalOffset?: number;
  horizontalOffset?: number;
  mainImageUrl: string;
  watermarkUrl: string;
}): Promise<string | null> => {
  // 动态创建canvas
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const effectiveSizeRatio = Math.min(Math.max(options.sizeRatio ?? 0.25, 0.1), 1);
  const effectiveVerticalOffset = options.verticalOffset ?? 0;
  const effectiveHorizontalOffset = options.horizontalOffset ?? 0;

  try {
    const [mainImage, watermark] = await Promise.all([
      loadImage(options.mainImageUrl),
      loadImage(options.watermarkUrl)
    ]);

    canvas.width = mainImage.naturalWidth;
    canvas.height = mainImage.naturalHeight;

    ctx.drawImage(mainImage, 0, 0);
    
    const watermarkSize = Math.min(mainImage.width, mainImage.height) * effectiveSizeRatio;
    const x = (mainImage.width - watermarkSize) / 2 + effectiveHorizontalOffset;
    const y = (mainImage.height - watermarkSize) / 2 + effectiveVerticalOffset;

    ctx.drawImage(watermark, x, y, watermarkSize, watermarkSize);

    return await new Promise((resolve) => {
      canvas.toBlob(blob => {
        // 生成URL后立即销毁canvas
        URL.revokeObjectURL(canvas.toDataURL());
        if (blob) {
          const url = URL.createObjectURL(blob);
          resolve(url);
        } else {
          resolve(null);
        }
      }, 'image/jpeg', 0.9);
    });
  } finally {
    // 确保canvas被清理
    canvas.width = 0;
    canvas.height = 0;
  }
}

onMounted(async () => {
  const link = await drawImageWatermark({
    mainImageUrl: originalImage.value,
    watermarkUrl: icon,
    verticalOffset: 0,
    horizontalOffset: 0,
    sizeRatio: 0.5
  })
  if (link) {
    imageLink.value = link
  }
})

onUnmounted(() => {
})
</script>

<style lang="scss" scoped>
.image-container {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>