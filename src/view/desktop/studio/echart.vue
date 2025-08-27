<template>
  <div class="main" id="qjwhhh" ref="mainRef"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts';

const mainRef = ref()
let myChart: any
let timer: any
const debounce = (func: any, wait: any) => {
  return function () {
    clearTimeout(timer);
    timer = setTimeout(func, wait);
  }
}
const handleResize = () => {
  myChart.resize()
}
const initEcharts = () => {
  // 基于准备好的dom，初始化echarts实例
  myChart = echarts.init(document.getElementById('qjwhhh'));
// 绘制图表
  myChart.setOption({
    title: {
      text: 'ECharts'
    },
    tooltip: {},
    xAxis: {
      data: ['衬衫', '羊毛衫', '雪纺衫', '裤子', '高跟鞋', '袜子']
    },
    yAxis: {},
    series: [
      {
        name: '销量',
        type: 'bar',
        data: [5, 20, 36, 10, 10, 20]
      },
      {
        name: '销量',
        type: 'bar',
        data: [5, 10, 18, 5, 5, 20]
      }
    ]
  });
  window.addEventListener('resize', debounce(handleResize, 300));
}

onMounted(() => {
  initEcharts()
})
</script>

<style lang="scss" scoped>
.main {
  width: 100%;
  height: 300px;
}
</style>