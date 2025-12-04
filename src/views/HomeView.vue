<template>
  <div class="home-view">
    <!-- 顶部统计卡片 -->
    <div class="stats-container">
      <el-row :gutter="20">
        <el-col :span="6" v-for="(stat, index) in stats" :key="index">
          <div class="tech-card stat-box">
            <div class="stat-icon">
              <component :is="stat.icon" />
            </div>
            <div class="stat-content">
              <div class="stat-label">{{ stat.label }}</div>
              <div class="stat-value" :class="stat.colorClass">
                {{ stat.value }} <small>{{ stat.unit }}</small>
              </div>
            </div>
            <div class="corner-decoration"></div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 左右侧面板布局 -->
    <div class="panels-layer">
      <div class="left-panel">
        <div class="tech-card panel-box">
          <h3 class="tech-title">实时负荷趋势</h3>
          <div ref="chartRef" style="height: 250px;"></div>
        </div>
        
        <div class="tech-card panel-box" style="margin-top: 20px;">
          <h3 class="tech-title">区域用电占比</h3>
          <div ref="pieChartRef" style="height: 200px;"></div>
        </div>
      </div>

      <div class="right-panel">
        <div class="tech-card panel-box full-height">
          <div class="panel-header">
            <h3 class="tech-title">实时告警监控</h3>
            <div class="live-indicator">
              <span class="dot"></span> LIVE
            </div>
          </div>
          
          <div class="alarm-list">
            <div class="alarm-item" v-for="(alarm, idx) in alarms" :key="idx" :class="alarm.level">
              <div class="alarm-time">{{ alarm.time }}</div>
              <div class="alarm-content">
                <div class="alarm-title">{{ alarm.title }}</div>
                <div class="alarm-desc">{{ alarm.desc }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, reactive } from 'vue'
import * as echarts from 'echarts'
import { Timer, Lightning, Monitor, Bell } from '@element-plus/icons-vue'

const chartRef = ref(null)
const pieChartRef = ref(null)
let lineChartInstance = null
let pieChartInstance = null
let timer = null

const stats = reactive([
  { label: '安全运行天数', value: '1,245', unit: '天', colorClass: 'text-success', icon: Timer },
  { label: '当前总负荷', value: '845.2', unit: 'MW', colorClass: 'text-warning', icon: Lightning },
  { label: '设备在线率', value: '99.8', unit: '%', colorClass: 'text-primary', icon: Monitor },
  { label: '今日告警', value: '3', unit: '条', colorClass: 'text-danger', icon: Bell },
])

const alarms = reactive([
  { time: '10:24:18', title: '#2 主变压器 油温过高', desc: '当前温度: 78°C (阈值 75°C)', level: 'critical' },
  { time: '09:12:11', title: '断路器 B 异常动作', desc: '检测到非指令分闸', level: 'warning' },
  { time: '08:00:00', title: '系统自检完成', desc: '所有子系统运行正常', level: 'info' },
])

onMounted(() => {
  // 折线图
  lineChartInstance = echarts.init(chartRef.value)
  const lineOption = {
    grid: { top: 30, bottom: 20, left: 40, right: 10 },
    tooltip: { 
      trigger: 'axis',
      backgroundColor: 'rgba(0,0,0,0.8)',
      borderColor: '#00f3ff',
      textStyle: { color: '#fff' }
    },
    xAxis: { 
      type: 'category', 
      data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'], 
      axisLine: { lineStyle: { color: '#00f3ff', opacity: 0.3 } },
      axisLabel: { color: '#aaa' }
    },
    yAxis: { 
      type: 'value', 
      splitLine: { lineStyle: { color: 'rgba(0, 243, 255, 0.1)' } }, 
      axisLabel: { color: '#aaa' }
    },
    series: [{ 
      data: [820, 932, 901, 934, 1290, 1330], 
      type: 'line', 
      smooth: true, 
      symbol: 'none',
      lineStyle: { color: '#00f3ff', width: 2 },
      areaStyle: { 
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(0, 243, 255, 0.3)' },
          { offset: 1, color: 'rgba(0, 243, 255, 0)' }
        ]) 
      } 
    }]
  }
  lineChartInstance.setOption(lineOption)

  // 饼图
  pieChartInstance = echarts.init(pieChartRef.value)
  pieChartInstance.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: '0%', textStyle: { color: '#fff' }, itemWidth: 10, itemHeight: 10 },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['50%', '45%'],
      itemStyle: { borderRadius: 5, borderColor: '#000', borderWidth: 2 },
      label: { show: false },
      data: [
        { value: 1048, name: '工业区', itemStyle: { color: '#00f3ff' } },
        { value: 735, name: '居民区', itemStyle: { color: '#0066ff' } },
        { value: 580, name: '商业区', itemStyle: { color: '#00aaff' } },
        { value: 484, name: '市政', itemStyle: { color: '#0033aa' } }
      ]
    }]
  })

  // 模拟实时数据更新
  timer = setInterval(() => {
    const newData = lineOption.series[0].data.map(val => {
      const change = Math.floor(Math.random() * 100) - 50
      return Math.max(0, val + change)
    })
    lineOption.series[0].data = newData
    lineChartInstance.setOption(lineOption)
  }, 2000)
  
  window.addEventListener('resize', handleResize)
})

const handleResize = () => {
  lineChartInstance?.resize()
  pieChartInstance?.resize()
}

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.home-view {
  position: relative;
  width: 100%;
  min-height: 100%; /* 允许内容撑开高度 */
  padding: 20px;
  box-sizing: border-box;
  /* pointer-events: none; 移除此属性以允许正常交互和滚动 */
}

.stats-container {
  margin-bottom: 20px;
  pointer-events: auto;
}

.stat-box {
  display: flex;
  align-items: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.stat-icon {
  width: 50px;
  height: 50px;
  background: rgba(0, 243, 255, 0.1);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: var(--primary-color);
  font-size: 24px;
}

.stat-content {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #aaa;
  margin-bottom: 5px;
}

.stat-value {
  font-family: 'Orbitron', sans-serif; /* 假设有这个字体，或者回退到 sans-serif */
  font-size: 24px;
  font-weight: bold;
  letter-spacing: 1px;
}
.stat-value small { font-size: 12px; opacity: 0.7; margin-left: 5px; }

.text-success { color: #00ff00; text-shadow: 0 0 10px rgba(0,255,0,0.5); }
.text-warning { color: #ffcc00; text-shadow: 0 0 10px rgba(255,204,0,0.5); }
.text-primary { color: #00f3ff; text-shadow: 0 0 10px rgba(0,243,255,0.5); }
.text-danger { color: #ff0000; text-shadow: 0 0 10px rgba(255,0,0,0.5); }

.panels-layer {
  display: flex;
  justify-content: space-between;
  height: calc(100% - 110px); /* 减去顶部统计的高度 */
}

.left-panel, .right-panel {
  width: 380px;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.panel-box {
  padding: 15px;
}

.full-height {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  border-bottom: 1px solid rgba(0, 243, 255, 0.2);
  padding-bottom: 10px;
}

.live-indicator {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: #ff0000;
  font-weight: bold;
}

.live-indicator .dot {
  width: 8px;
  height: 8px;
  background: #ff0000;
  border-radius: 50%;
  margin-right: 5px;
  animation: blink 1s infinite;
}

.alarm-list {
  flex: 1;
  overflow-y: auto;
  padding-right: 5px;
}

.alarm-item {
  display: flex;
  margin-bottom: 15px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.03);
  border-left: 3px solid #555;
  transition: all 0.3s;
}

.alarm-item:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateX(5px);
}

.alarm-item.critical { border-left-color: #ff0000; }
.alarm-item.warning { border-left-color: #ffcc00; }
.alarm-item.info { border-left-color: #00f3ff; }

.alarm-time {
  font-family: monospace;
  color: #aaa;
  font-size: 12px;
  margin-right: 15px;
  min-width: 60px;
}

.alarm-title {
  color: #fff;
  font-weight: bold;
  margin-bottom: 3px;
  font-size: 14px;
}

.alarm-desc {
  color: #888;
  font-size: 12px;
}

@keyframes blink { 50% { opacity: 0; } }
</style>

