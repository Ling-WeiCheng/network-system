<template>
  <div class="surveillance-view">
    <div class="view-header">
      <div class="header-left">
        <h2 class="tech-title">智能视频监控中心</h2>
        <div class="status-bar">
          <span class="status-item"><span class="dot green"></span> 系统在线</span>
          <span class="status-item"><span class="dot green"></span> 存储正常</span>
          <span class="status-item"><span class="dot red"></span> 1路异常</span>
        </div>
      </div>
      <div class="controls">
        <el-button-group>
          <el-button type="primary" size="small" :plain="layout !== 4" @click="layout = 4">四分屏</el-button>
          <el-button type="primary" size="small" :plain="layout !== 9" @click="layout = 9">九分屏</el-button>
        </el-button-group>
        <el-button type="danger" size="small" class="record-btn">
          <el-icon><VideoCameraFilled /></el-icon> 紧急录制
        </el-button>
      </div>
    </div>
    
    <div class="camera-grid" :class="`layout-${layout}`">
      <div class="camera-box tech-card" v-for="i in layout" :key="i">
        <div class="camera-header">
          <span class="cam-id">CAM-00{{i}}</span>
          <span class="cam-loc">变电站{{['东','南','西','北','中'][i%5]}}区</span>
          <span class="status-dot"></span>
        </div>
        <div class="camera-content">
          <!-- 模拟动态监控画面 -->
          <canvas :ref="el => setCanvasRef(el, i)" class="monitor-canvas"></canvas>
          
          <!-- 覆盖层信息 -->
          <div class="overlay-info">
            <div class="rec-tag">REC ●</div>
            <div class="timestamp">{{ currentTime }}</div>
          </div>
          
          <!-- 扫描线效果 -->
          <div class="scan-line"></div>
          <!-- 噪点效果 -->
          <div class="noise"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'

const currentTime = ref('')
const layout = ref(9)
let timer = null
let animationFrameId = null
const canvasRefs = {}

const setCanvasRef = (el, index) => {
  if (el) canvasRefs[index] = el
}

const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString() + `.${Math.floor(now.getMilliseconds()/100)}`
}

// 模拟监控画面绘制
const drawMonitors = () => {
  Object.values(canvasRefs).forEach((canvas, index) => {
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const width = canvas.width = canvas.clientWidth
    const height = canvas.height = canvas.clientHeight
    
    // 1. 绘制背景 (模拟夜视绿或灰度)
    ctx.fillStyle = index % 2 === 0 ? '#051005' : '#0a0a0a'
    ctx.fillRect(0, 0, width, height)
    
    // 2. 绘制网格
    ctx.strokeStyle = 'rgba(50, 100, 50, 0.3)'
    ctx.lineWidth = 1
    const gridSize = 50
    for(let x=0; x<width; x+=gridSize) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,height); ctx.stroke(); }
    for(let y=0; y<height; y+=gridSize) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(width,y); ctx.stroke(); }

    // 3. 模拟移动物体 (简单的几何体移动)
    const time = Date.now() * 0.001
    const x = (Math.sin(time + index) * 0.4 + 0.5) * width
    const y = (Math.cos(time * 0.8 + index) * 0.4 + 0.5) * height
    
    ctx.fillStyle = index % 2 === 0 ? '#00ff00' : '#ffffff'
    ctx.beginPath()
    ctx.arc(x, y, 10, 0, Math.PI * 2)
    ctx.fill()
    
    // 模拟识别框
    ctx.strokeStyle = '#ff0000'
    ctx.strokeRect(x - 15, y - 15, 30, 30)
    
    // 4. 绘制一些随机数据
    ctx.fillStyle = 'rgba(0, 255, 0, 0.7)'
    ctx.font = '10px monospace'
    ctx.fillText(`OBJ_ID: ${1000+index}`, x + 20, y - 10)
    ctx.fillText(`SPD: ${(Math.random()*5).toFixed(1)} m/s`, x + 20, y + 5)
  })
  
  animationFrameId = requestAnimationFrame(drawMonitors)
}

onMounted(() => {
  updateTime()
  timer = setInterval(updateTime, 100) // 更新时间戳
  nextTick(() => {
    drawMonitors()
  })
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  if (animationFrameId) cancelAnimationFrame(animationFrameId)
})
</script>

<style scoped>
.surveillance-view {
  padding: 20px;
  min-height: 100%; /* 允许内容撑开 */
  box-sizing: border-box;
  background: rgba(0,0,0,0.8);
  display: flex;
  flex-direction: column;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(0, 243, 255, 0.2);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.status-bar {
  display: flex;
  gap: 15px;
  font-size: 12px;
  color: #aaa;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.dot { width: 6px; height: 6px; border-radius: 50%; }
.dot.green { background: #00ff00; box-shadow: 0 0 5px #00ff00; }
.dot.red { background: #ff0000; box-shadow: 0 0 5px #ff0000; }

.camera-grid {
  flex: 1;
  display: grid;
  gap: 10px;
  transition: all 0.3s;
}

.camera-grid.layout-4 { grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr); }
.camera-grid.layout-9 { grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr); }

.camera-box {
  display: flex;
  flex-direction: column;
  background: #000;
}

.camera-header {
  background: rgba(0, 50, 100, 0.3);
  padding: 5px 10px;
  color: var(--primary-color);
  font-size: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgba(0, 243, 255, 0.1);
}

.camera-content {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.monitor-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.overlay-info {
  position: absolute;
  top: 10px;
  right: 10px;
  text-align: right;
  z-index: 2;
  text-shadow: 1px 1px 2px #000;
}

.rec-tag {
  color: #ff0000;
  font-weight: bold;
  animation: blink 1s infinite;
}

.timestamp {
  color: #fff;
  font-family: monospace;
  font-size: 14px;
}

/* 扫描线动画 */
.scan-line {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 2px;
  background: rgba(0, 255, 0, 0.3);
  box-shadow: 0 0 4px rgba(0, 255, 0, 0.5);
  animation: scan 3s linear infinite;
  pointer-events: none;
}

/* 噪点滤镜 */
.noise {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.05'/%3E%3C/svg%3E");
  pointer-events: none;
}

@keyframes blink { 50% { opacity: 0; } }
@keyframes scan { 0% { top: 0; } 100% { top: 100%; } }
</style>

