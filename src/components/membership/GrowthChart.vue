<template>
  <el-card class="chart-card">
    <div class="chart-container" ref="chartRef"></div>
  </el-card>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import * as echarts from 'echarts';
import { useMembershipStore } from '@/stores/membershipStore';
import { storeToRefs } from 'pinia';

const store = useMembershipStore();
const { growthHistory } = storeToRefs(store);
const chartRef = ref(null);
let chartInstance = null;

const initChart = () => {
  if (chartRef.value) {
    chartInstance = echarts.init(chartRef.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;
  
  const dates = growthHistory.value.map(item => item.date);
  const values = growthHistory.value.map(item => item.value);

  const option = {
    title: {
      text: '成长值趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '成长值',
        type: 'line',
        stack: 'Total',
        smooth: true,
        lineStyle: {
          width: 3,
          shadowColor: 'rgba(0,0,0,0.3)',
          shadowBlur: 10,
          shadowOffsetY: 8
        },
        areaStyle: {
          opacity: 0.8,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgb(128, 255, 165)'
            },
            {
              offset: 1,
              color: 'rgb(1, 191, 236)'
            }
          ])
        },
        emphasis: {
          focus: 'series'
        },
        data: values
      }
    ]
  };
  chartInstance.setOption(option);
};

const handleResize = () => {
  chartInstance && chartInstance.resize();
};

onMounted(async () => {
  await store.fetchGrowthHistory();
  initChart();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  chartInstance && chartInstance.dispose();
});

watch(growthHistory, () => {
  updateChart();
}, { deep: true });
</script>

<style scoped>
.chart-card {
  margin-top: 20px;
}
.chart-container {
  width: 100%;
  height: 400px;
}
</style>
