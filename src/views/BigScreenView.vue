<template>
  <div class="big-screen">
    <!-- 头部 -->
    <div class="bs-header">
      <div class="header-decoration left"></div>
      <div class="bs-title">
        <span class="glitch-text" data-text="智慧电网全域态势感知中心">智慧电网全域态势感知中心</span>
      </div>
      <div class="bs-time">
        <span class="date">{{ currentDate }}</span>
        <span class="time">{{ currentTime }}</span>
      </div>
      <div class="header-decoration right"></div>
    </div>

    <!-- 内容区 -->
    <div class="bs-content">
      <!-- 左侧列 -->
      <div class="bs-column left">
        <div class="bs-card tech-border">
          <div class="bs-card-title">全网负荷实时监测</div>
          <div ref="gaugeChartRef" class="chart-box"></div>
          <div class="corner-decoration"></div>
        </div>
        <div class="bs-card tech-border">
          <div class="bs-card-title">能源结构占比</div>
          <div ref="pieChartRef" class="chart-box"></div>
          <div class="corner-decoration"></div>
        </div>
        <div class="bs-card tech-border">
          <div class="bs-card-title">各区域用电排名</div>
          <div ref="barChartRef" class="chart-box"></div>
          <div class="corner-decoration"></div>
        </div>
      </div>

      <!-- 中间列 -->
      <div class="bs-column center">
        <!-- 核心数据概览 -->
        <div class="center-stats">
          <div class="stat-box">
            <div class="stat-icon"><el-icon><Lightning /></el-icon></div>
            <div class="stat-info">
              <div class="label">今日累计供电量 (MWh)</div>
              <div class="num counter">48,291.5</div>
            </div>
          </div>
          <div class="stat-box">
            <div class="stat-icon"><el-icon><Timer /></el-icon></div>
            <div class="stat-info">
              <div class="label">安全运行天数</div>
              <div class="num counter">1,246</div>
            </div>
          </div>
        </div>
        
        <!-- 电网拓扑图/地图区域 -->
        <div class="map-container tech-border">
          <div ref="mapChartRef" class="chart-box map-chart"></div>
          <div class="map-overlay">
            <div class="status-tag normal"><span class="dot"></span> 主网运行正常</div>
            <div class="status-tag warning"><span class="dot"></span> 3处 预警</div>
          </div>
          <div class="scan-grid"></div>
        </div>

        <!-- 底部滚动日志 -->
        <div class="bs-card bottom-log tech-border">
          <div class="bs-card-title">实时调度指令日志</div>
          <div class="log-list">
            <div v-for="(log, index) in logs" :key="index" class="log-item">
              <span class="time">{{ log.time }}</span>
              <span class="type" :class="log.typeClass">[{{ log.type }}]</span>
              <span class="content">{{ log.content }}</span>
            </div>
          </div>
          <div class="corner-decoration"></div>
        </div>
      </div>

      <!-- 右侧列 -->
      <div class="bs-column right">
        <div class="bs-card tech-border">
          <div class="bs-card-title">告警趋势分析 (24H)</div>
          <div ref="lineChartRef" class="chart-box"></div>
          <div class="corner-decoration"></div>
        </div>
        <div class="bs-card tech-border">
          <div class="bs-card-title">设备健康度分布</div>
          <div ref="radarChartRef" class="chart-box"></div>
          <div class="corner-decoration"></div>
        </div>
        <div class="bs-card tech-border">
          <div class="bs-card-title">重要变电站视频巡检</div>
          <div class="video-grid">
            <div class="video-item" v-for="n in 4" :key="n">
              <div class="video-content">
                <!-- 使用占位图片模拟监控画面 -->
                <img :src="`https://picsum.photos/300/200?random=${n}`" alt="监控画面" class="video-img" />
                <div class="cam-id">CAM-0{{n}}</div>
                <div class="rec-dot"></div>
                <div class="video-noise"></div>
              </div>
            </div>
          </div>
          <div class="corner-decoration"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import { Lightning, Timer, VideoCamera } from '@element-plus/icons-vue'

const currentTime = ref('')
const currentDate = ref('')
const gaugeChartRef = ref(null)
const pieChartRef = ref(null)
const barChartRef = ref(null)
const mapChartRef = ref(null)
const lineChartRef = ref(null)
const radarChartRef = ref(null)

let gaugeChart, pieChart, barChart, mapChart, lineChart, radarChart

const logs = ref([
  { time: '14:30:05', type: '自动', typeClass: 'info', content: '调节 #2 主变分接头位置至档位 3' },
  { time: '14:28:12', type: '人工', typeClass: 'success', content: '确认 110kV 线路巡检报告' },
  { time: '14:25:00', type: '系统', typeClass: 'primary', content: '完成全网数据快照备份' },
  { time: '14:22:33', type: '告警', typeClass: 'danger', content: '检测到 #1 母线电压暂降' },
  { time: '14:20:10', type: '自动', typeClass: 'info', content: '启动无功补偿装置 Group-A' },
])

let timer = null

const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString()
  currentDate.value = now.toLocaleDateString()
}

onMounted(() => {
  updateTime()
  timer = setInterval(updateTime, 1000)
  initCharts()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  window.removeEventListener('resize', handleResize)
})

const handleResize = () => {
  gaugeChart?.resize()
  pieChart?.resize()
  barChart?.resize()
  mapChart?.resize()
  lineChart?.resize()
  radarChart?.resize()
}

const initCharts = () => {
  // 1. 仪表盘 (负荷)
  gaugeChart = echarts.init(gaugeChartRef.value)
  gaugeChart.setOption({
    series: [{
      type: 'gauge',
      center: ['50%', '65%'], // 调整中心位置，利用下方空间
      radius: '100%', // 放大半径
      startAngle: 180,
      endAngle: 0,
      min: 0,
      max: 100,
      splitNumber: 5,
      itemStyle: { color: '#00f3ff' },
      progress: { show: true, width: 10, itemStyle: { color: '#00f3ff' } },
      pointer: { show: false },
      axisLine: { lineStyle: { width: 10, color: [[1, '#1a2b3c']] } },
      axisTick: { show: false },
      splitLine: { length: 10, lineStyle: { width: 2, color: '#00f3ff' } },
      axisLabel: { distance: 15, color: '#aaa', fontSize: 10 },
      detail: { 
        valueAnimation: true, 
        formatter: '{value}%', 
        color: '#fff', 
        fontSize: 24, 
        offsetCenter: [0, '0%'], // 将数值移至中心底部，避免遮挡
        fontFamily: 'Orbitron' 
      },
      data: [{ value: 78 }]
    }]
  })

  // 2. 饼图 (能源结构)
  pieChart = echarts.init(pieChartRef.value)
  pieChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { top: '5%', left: 'center', textStyle: { color: '#fff' }, itemWidth: 10, itemHeight: 10 },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 5, borderColor: '#000', borderWidth: 2 },
      label: { show: false },
      data: [
        { value: 1048, name: '火电', itemStyle: { color: '#ff6b6b' } },
        { value: 735, name: '水电', itemStyle: { color: '#4ecdc4' } },
        { value: 580, name: '风电', itemStyle: { color: '#45b7d1' } },
        { value: 484, name: '光伏', itemStyle: { color: '#ffe66d' } }
      ]
    }]
  })

  // 3. 柱状图 (区域排名)
  barChart = echarts.init(barChartRef.value)
  barChart.setOption({
    grid: { top: 10, bottom: 20, left: 40, right: 20 },
    xAxis: { type: 'value', splitLine: { show: false }, axisLabel: { show: false } },
    yAxis: { type: 'category', data: ['A区', 'B区', 'C区', 'D区'], axisLabel: { color: '#fff' }, axisLine: { show: false }, axisTick: { show: false } },
    series: [{
      type: 'bar',
      data: [320, 302, 341, 374],
      itemStyle: { 
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: 'rgba(0, 243, 255, 0.1)' }, 
          { offset: 1, color: '#00f3ff' }
        ]),
        borderRadius: [0, 4, 4, 0]
      },
      label: { show: true, position: 'right', color: '#fff' }
    }]
  })

  // 4. 拓扑关系图 (模拟地图) - 放大版
  mapChart = echarts.init(mapChartRef.value)
  const graphData = [
    { 
      name: '总变电站', 
      x: 500, 
      y: 300, 
      symbolSize: 120, // 放大节点
      itemStyle: { 
        color: {
          type: 'radial',
          x: 0.5, y: 0.5, r: 0.5,
          colorStops: [{ offset: 0, color: '#ff3333' }, { offset: 1, color: '#550000' }]
        },
        shadowBlur: 50, 
        shadowColor: '#ff0000',
        borderColor: '#fff',
        borderWidth: 2
      },
      label: { fontSize: 18, fontWeight: 'bold', offset: [0, 10] }
    },
    { name: '分站A', x: 200, y: 150, symbolSize: 60, itemStyle: { color: '#00f3ff' } },
    { name: '分站B', x: 800, y: 150, symbolSize: 60, itemStyle: { color: '#00f3ff' } },
    { name: '分站C', x: 200, y: 550, symbolSize: 60, itemStyle: { color: '#00f3ff' } },
    { name: '分站D', x: 800, y: 550, symbolSize: 60, itemStyle: { color: '#00f3ff' } },
    // 增加更多节点以丰富画面
    { name: '监控点1', x: 350, y: 100, symbolSize: 20, itemStyle: { color: '#ffff00' } },
    { name: '监控点2', x: 650, y: 100, symbolSize: 20, itemStyle: { color: '#ffff00' } },
    { name: '监控点3', x: 350, y: 600, symbolSize: 20, itemStyle: { color: '#ffff00' } },
    { name: '监控点4', x: 650, y: 600, symbolSize: 20, itemStyle: { color: '#ffff00' } },
  ]
  
  const links = [
    { source: '总变电站', target: '分站A' },
    { source: '总变电站', target: '分站B' },
    { source: '总变电站', target: '分站C' },
    { source: '总变电站', target: '分站D' },
    { source: '分站A', target: '监控点1' },
    { source: '分站B', target: '监控点2' },
    { source: '分站C', target: '监控点3' },
    { source: '分站D', target: '监控点4' },
    { source: '分站A', target: '分站C', lineStyle: { type: 'dotted', opacity: 0.3 } }, // 环网连接
    { source: '分站B', target: '分站D', lineStyle: { type: 'dotted', opacity: 0.3 } },
  ]
  
  mapChart.setOption({
    tooltip: {},
    animationDurationUpdate: 1500,
    animationEasingUpdate: 'quinticInOut',
    series: [{
      type: 'graph',
      layout: 'none',
      data: graphData,
      links: links,
      roam: true, // 允许缩放和平移
      label: { show: true, position: 'bottom', color: '#fff', fontSize: 12 },
      lineStyle: { 
        color: '#00f3ff', 
        curveness: 0.1, 
        width: 3, 
        shadowBlur: 10,
        shadowColor: '#00f3ff'
      },
      emphasis: {
        scale: true,
        focus: 'adjacency'
      }
    }]
  })

  // 5. 折线图 (趋势)
  lineChart = echarts.init(lineChartRef.value)
  lineChart.setOption({
    grid: { top: 30, bottom: 20, left: 30, right: 10 },
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(0,0,0,0.8)', borderColor: '#00f3ff', textStyle: { color: '#fff' } },
    xAxis: { type: 'category', data: ['00', '04', '08', '12', '16', '20'], axisLine: { lineStyle: { color: '#333' } }, axisLabel: { color: '#aaa' } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#333' } }, axisLabel: { color: '#aaa' } },
    series: [{ 
      data: [5, 2, 0, 3, 8, 4], 
      type: 'line', 
      smooth: true, 
      symbol: 'circle',
      symbolSize: 6,
      itemStyle: { color: '#ff0000', borderColor: '#fff' },
      lineStyle: { color: '#ff0000', width: 3 },
      areaStyle: { 
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(255, 0, 0, 0.3)' },
          { offset: 1, color: 'rgba(255, 0, 0, 0)' }
        ]) 
      } 
    }]
  })

  // 6. 雷达图 (健康度)
  radarChart = echarts.init(radarChartRef.value)
  radarChart.setOption({
    radar: {
      indicator: [{ name: '变压器' }, { name: '断路器' }, { name: '互感器' }, { name: '避雷器' }, { name: '电缆' }],
      axisName: { color: '#00f3ff' },
      splitArea: { show: false },
      splitLine: { lineStyle: { color: 'rgba(0, 243, 255, 0.2)' } }
    },
    series: [{
      type: 'radar',
      data: [{ value: [90, 85, 95, 98, 88], name: '健康指数' }],
      areaStyle: { color: 'rgba(0,255,255,0.3)' },
      lineStyle: { color: '#00f3ff', width: 2 },
      itemStyle: { color: '#fff' }
    }]
  })
}
</script>

<style scoped>
.big-screen {
  width: 100vw;
  height: 100vh;
  background-color: #02050b;
  background-image: 
    radial-gradient(circle at 50% 50%, rgba(0, 40, 80, 0.4) 0%, #000 100%),
    linear-gradient(0deg, rgba(0,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0,255,255,0.03) 1px, transparent 1px);
  background-size: 100% 100%, 30px 30px, 30px 30px;
  color: #fff;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.bs-header {
  height: 80px;
  background: url('https://img.alicdn.com/tfs/TB1.77.X.T1gK0jSZFrXXcNCXXa-1920-100.png') no-repeat center bottom;
  background-size: 100% 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  z-index: 10;
}

.bs-title {
  font-size: 36px;
  font-weight: bold;
  letter-spacing: 6px;
  color: #00f3ff;
  text-shadow: 0 0 10px rgba(0, 243, 255, 0.8);
  position: relative;
}

.bs-time {
  position: absolute;
  right: 40px;
  top: 25px;
  text-align: right;
}
.bs-time .date { display: block; font-size: 12px; color: #aaa; }
.bs-time .time { font-size: 20px; color: #00f3ff; font-family: 'Orbitron', monospace; font-weight: bold; }

.bs-content {
  flex: 1;
  display: flex;
  padding: 10px 20px 20px;
  gap: 20px;
  position: relative;
  z-index: 1;
}

.bs-column {
  display: flex;
  flex-direction: column;
  gap: 15px;
  height: 100%; /* 确保列高度占满 */
}

.bs-column.left, .bs-column.right {
  flex: 2; /* 使用 flex 比例代替固定宽度，避免 gap 导致的溢出 */
  min-width: 0; /* 防止内容撑开 */
}

.bs-column.center {
  flex: 6; /* 中间占 60% */
  min-width: 0;
}

.chart-box {
  flex: 1; /* 让图表容器自动填充卡片剩余空间 */
  width: 100%;
  min-height: 0; /* 关键：允许收缩 */
  position: relative;
}

.map-chart {
  width: 100%;
  height: 100%;
}

.bs-card {
  background: rgba(6, 20, 40, 0.6);
  border: 1px solid rgba(0, 243, 255, 0.2);
  box-shadow: inset 0 0 20px rgba(0, 243, 255, 0.05);
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 15px;
  position: relative;
  backdrop-filter: blur(5px);
  min-height: 0; /* 防止 flex 子项溢出 */
}

/* ... existing code ... */

.map-container {
  flex: 1; /* 让地图占据剩余所有空间 */
  position: relative;
  border: 1px solid rgba(0, 243, 255, 0.3);
  background: rgba(0, 10, 20, 0.5);
  overflow: hidden;
  min-height: 0; /* 关键：允许 flex 容器收缩 */
}

/* ... existing code ... */

.bs-card.bottom-log {
  flex: none; /* 不再自动伸缩 */
  height: 200px; /* 固定高度，留出更多空间给地图 */
}

.scan-grid {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background: 
    linear-gradient(0deg, transparent 24%, rgba(0, 243, 255, .1) 25%, rgba(0, 243, 255, .1) 26%, transparent 27%, transparent 74%, rgba(0, 243, 255, .1) 75%, rgba(0, 243, 255, .1) 76%, transparent 77%, transparent),
    linear-gradient(90deg, transparent 24%, rgba(0, 243, 255, .1) 25%, rgba(0, 243, 255, .1) 26%, transparent 27%, transparent 74%, rgba(0, 243, 255, .1) 75%, rgba(0, 243, 255, .1) 76%, transparent 77%, transparent);
  background-size: 50px 50px;
  pointer-events: none;
}

.map-overlay {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 10;
}

.status-tag {
  padding: 5px 12px;
  margin-bottom: 8px;
  border-radius: 20px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  backdrop-filter: blur(4px);
}
.status-tag .dot { width: 8px; height: 8px; border-radius: 50%; }
.status-tag.normal { background: rgba(0, 255, 0, 0.1); color: #00ff00; border: 1px solid rgba(0, 255, 0, 0.3); }
.status-tag.normal .dot { background: #00ff00; box-shadow: 0 0 5px #00ff00; }
.status-tag.warning { background: rgba(255, 165, 0, 0.1); color: #ffa500; border: 1px solid rgba(255, 165, 0, 0.3); }
.status-tag.warning .dot { background: #ffa500; box-shadow: 0 0 5px #ffa500; }

.log-list {
  height: 100%;
  overflow-y: auto;
  font-size: 13px;
  padding-right: 5px;
}

.log-item {
  padding: 8px 0;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
}
.log-item:hover { background: rgba(255, 255, 255, 0.05); }
.log-item .time { color: #00f3ff; margin-right: 10px; font-family: monospace; }
.log-item .type { margin-right: 10px; font-weight: bold; }
.log-item .type.info { color: #00f3ff; }
.log-item .type.success { color: #00ff00; }
.log-item .type.primary { color: #409eff; }
.log-item .type.danger { color: #ff0000; }
.log-item .content { color: #ddd; }

.video-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  height: 100%;
}

.video-item {
  background: #000;
  border: 1px solid #333;
  position: relative;
  overflow: hidden;
}

.video-content {
  width: 100%;
  height: 100%;
  background: #05101a;
  position: relative;
}

.video-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.6; /* 降低透明度以匹配暗色主题 */
  filter: grayscale(30%) contrast(1.2); /* 增加科技感滤镜 */
}

.cam-id {
  position: absolute;
  top: 5px;
  left: 5px;
  font-size: 10px;
  color: #00f3ff;
  background: rgba(0,0,0,0.5);
  padding: 2px 4px;
}

.rec-dot {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 6px;
  height: 6px;
  background: #ff0000;
  border-radius: 50%;
  animation: blink 1s infinite;
}

.video-noise {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.1'/%3E%3C/svg%3E");
  opacity: 0.3;
  pointer-events: none;
}

@keyframes scan { 0% { left: -100%; } 100% { left: 100%; } }
@keyframes blink { 50% { opacity: 0; } }

/* 滚动条样式 */
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-thumb { background: #005588; border-radius: 2px; }
::-webkit-scrollbar-track { background: transparent; }
</style>

