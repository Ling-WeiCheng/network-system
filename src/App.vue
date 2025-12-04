<template>
  <div class="app-container">
    <!-- 3D 场景作为全局背景 -->
    <ThreeScene />

    <!-- 顶部导航栏 -->
    <header class="main-header">
      <div class="header-bg"></div>
      <div class="logo">
        <div class="logo-icon">⚡</div>
        <div class="logo-text">
          <div class="cn">电网数字孪生平台</div>
          <div class="en">DIGITAL TWIN GRID PLATFORM</div>
        </div>
      </div>
      
      <nav class="nav-menu">
        <router-link to="/" class="nav-item">
          <el-icon><Monitor /></el-icon> 全景监控
        </router-link>
        <router-link to="/big-screen" class="nav-item">
          <el-icon><DataLine /></el-icon> 数据大屏
        </router-link>
        <router-link to="/devices" class="nav-item">
          <el-icon><Cpu /></el-icon> 设备管理
        </router-link>
        <router-link to="/surveillance" class="nav-item">
          <el-icon><VideoCamera /></el-icon> 视频巡检
        </router-link>
        <router-link to="/alarms" class="nav-item">
          <el-icon><Warning /></el-icon> 告警分析
        </router-link>
        <router-link to="/settings" class="nav-item">
          <el-icon><Setting /></el-icon> 系统设置
        </router-link>
      </nav>

      <div class="user-info">
        <div class="status-indicator"></div>
        <span>Admin</span>
        <el-avatar :size="32" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
      </div>
    </header>

    <!-- 页面内容区域 -->
    <main class="main-content">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- 全局设备详情抽屉 -->
    <el-drawer v-model="drawerVisible" :title="selectedDevice?.name" direction="rtl" size="350px" custom-class="tech-drawer">
      <div v-if="selectedDevice" class="device-detail-content">
        <div class="device-status-card" :class="selectedDevice.status">
          <el-icon :size="40" v-if="selectedDevice.status === 'normal'"><CircleCheckFilled /></el-icon>
          <el-icon :size="40" v-else><WarningFilled /></el-icon>
          <div class="status-text">{{ selectedDevice.status === 'normal' ? '运行正常' : '异常告警' }}</div>
        </div>
        
        <div class="detail-grid">
          <div class="detail-item">
            <div class="label">设备ID</div>
            <div class="value">{{ selectedDevice.id }}</div>
          </div>
          <div class="detail-item">
            <div class="label">温度</div>
            <div class="value">{{ selectedDevice.temp }} °C</div>
          </div>
          <div class="detail-item">
            <div class="label">负载率</div>
            <div class="value">{{ selectedDevice.load }} %</div>
          </div>
          <div class="detail-item">
            <div class="label">坐标</div>
            <div class="value">{{ selectedDevice.position.x }}, {{ selectedDevice.position.z }}</div>
          </div>
        </div>

        <div class="action-area">
          <el-button type="primary" class="tech-btn" @click="router.push('/devices')">查看完整档案</el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import ThreeScene from './components/ThreeScene.vue'
import { useDeviceStore } from './stores/deviceStore'
import { storeToRefs } from 'pinia'
import { watch, ref } from 'vue'
import { useRouter } from 'vue-router'

const deviceStore = useDeviceStore()
const { selectedDeviceId } = storeToRefs(deviceStore)
const router = useRouter()

const drawerVisible = ref(false)
const selectedDevice = ref(null)

watch(selectedDeviceId, (newId) => {
  if (newId) {
    selectedDevice.value = deviceStore.currentDevice()
    drawerVisible.value = true
  } else {
    drawerVisible.value = false
  }
})
</script>

<style>
/* 引入全局变量 */
@import './style.css';

.app-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-header {
  height: 60px; /* 减小头部高度 */
  display: flex;
  align-items: center;
  padding: 0 20px;
  z-index: 100;
  position: relative;
  background: linear-gradient(to bottom, rgba(0,0,0,0.9), rgba(0,0,0,0.5));
  border-bottom: 1px solid rgba(0, 243, 255, 0.2);
  box-shadow: 0 5px 20px rgba(0,0,0,0.5);
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-right: 40px;
}

.logo-icon {
  font-size: 28px;
  color: var(--primary-color);
  text-shadow: 0 0 10px var(--primary-color);
  animation: pulse 2s infinite;
}

.logo-text .cn {
  font-size: 20px;
  font-weight: bold;
  color: #fff;
  letter-spacing: 2px;
}

.logo-text .en {
  font-size: 10px;
  color: var(--primary-color);
  letter-spacing: 1px;
}

.nav-menu {
  display: flex;
  gap: 10px;
  flex: 1;
}

.nav-item {
  color: var(--text-dim);
  text-decoration: none;
  font-size: 14px;
  padding: 8px 16px;
  border: 1px solid transparent;
  border-radius: 4px;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 6px;
}

.nav-item:hover {
  color: #fff;
  background: rgba(0, 243, 255, 0.1);
  border-color: rgba(0, 243, 255, 0.3);
}

.nav-item.router-link-active {
  color: var(--bg-color);
  background: var(--primary-color);
  box-shadow: 0 0 15px var(--primary-color);
  font-weight: bold;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
  color: #fff;
  background: rgba(255,255,255,0.05);
  padding: 5px 15px;
  border-radius: 20px;
  border: 1px solid rgba(255,255,255,0.1);
}

.status-indicator {
  width: 8px;
  height: 8px;
  background: var(--success);
  border-radius: 50%;
  box-shadow: 0 0 5px var(--success);
}

.main-content {
  flex: 1;
  position: relative;
  z-index: 10;
  overflow: auto; /* 允许滚动 */
}

/* 抽屉样式优化 */
.tech-drawer {
  background: rgba(10, 20, 30, 0.95) !important;
  border-left: 1px solid var(--primary-color) !important;
  backdrop-filter: blur(10px);
}

.tech-drawer .el-drawer__header {
  color: var(--primary-color);
  border-bottom: 1px solid rgba(255,255,255,0.1);
  margin-bottom: 0;
}

.device-status-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  background: rgba(255,255,255,0.05);
}

.device-status-card.normal { color: var(--success); border: 1px solid var(--success); }
.device-status-card.warning { color: var(--warning); border: 1px solid var(--warning); }
.device-status-card.error { color: var(--danger); border: 1px solid var(--danger); }

.status-text {
  margin-top: 10px;
  font-size: 18px;
  font-weight: bold;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 30px;
}

.detail-item {
  background: rgba(0,0,0,0.3);
  padding: 10px;
  border-radius: 4px;
}

.detail-item .label { font-size: 12px; color: var(--text-dim); margin-bottom: 5px; }
.detail-item .value { font-size: 16px; color: #fff; font-family: monospace; }

.tech-btn {
  width: 100%;
  background: transparent;
  border: 1px solid var(--primary-color);
  color: var(--primary-color);
}
.tech-btn:hover {
  background: var(--primary-color);
  color: #000;
}

@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.7; }
  100% { opacity: 1; }
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>

