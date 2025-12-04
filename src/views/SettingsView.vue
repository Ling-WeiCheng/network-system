<template>
  <div class="settings-view">
    <div class="tech-card settings-box">
      <h2 class="tech-title">系统参数配置</h2>
      
      <el-tabs v-model="activeTab" class="tech-tabs">
        <el-tab-pane label="基础设置" name="general">
          <div class="settings-content">
            <el-row :gutter="40">
              <el-col :span="12">
                <div class="section-title">阈值设定</div>
                <el-form label-position="top" class="tech-form">
                  <el-form-item label="变压器油温告警阈值 (°C)">
                    <div class="slider-container">
                      <el-slider v-model="tempThreshold" :min="50" :max="120" show-input class="tech-slider" />
                    </div>
                  </el-form-item>
                  <el-form-item label="线路负载率告警阈值 (%)">
                    <div class="slider-container">
                      <el-slider v-model="loadThreshold" :min="50" :max="100" show-input class="tech-slider warning" />
                    </div>
                  </el-form-item>
                  <el-form-item label="数据刷新频率 (秒)">
                    <el-input-number v-model="refreshRate" :min="1" :max="60" class="tech-input-number" />
                  </el-form-item>
                </el-form>
              </el-col>
              
              <el-col :span="12">
                <div class="section-title">环境模拟</div>
                <div class="env-controls">
                  <div class="control-item">
                    <span>夜间模式</span>
                    <el-switch v-model="isNight" active-color="#00f3ff" inactive-color="#333" />
                  </div>
                  <div class="control-item">
                    <span>天气模拟</span>
                    <el-radio-group v-model="weather" size="small" fill="#00f3ff">
                      <el-radio-button label="晴朗" />
                      <el-radio-button label="雨天" />
                      <el-radio-button label="雷暴" />
                    </el-radio-group>
                  </div>
                </div>

                <div class="section-title" style="margin-top: 30px;">演练控制台</div>
                <div class="drill-controls">
                  <p class="desc-text">手动触发异常，测试系统响应能力。</p>
                  <div class="btn-grid">
                    <button class="cyber-btn danger" @click="simulateFault">
                      <span class="btn-content">模拟故障</span>
                      <span class="glitch"></span>
                    </button>
                    <button class="cyber-btn warning" @click="simulateOverload">
                      <span class="btn-content">模拟过载</span>
                      <span class="glitch"></span>
                    </button>
                    <button class="cyber-btn success" @click="resetSystem">
                      <span class="btn-content">系统重置</span>
                      <span class="glitch"></span>
                    </button>
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <el-tab-pane label="网络配置" name="network">
          <div class="settings-content">
            <el-form label-width="120px" class="tech-form">
              <el-form-item label="服务器地址">
                <el-input v-model="networkConfig.ip" class="tech-input" />
              </el-form-item>
              <el-form-item label="端口">
                <el-input v-model="networkConfig.port" class="tech-input" />
              </el-form-item>
              <el-form-item label="通讯协议">
                <el-select v-model="networkConfig.protocol" class="tech-select">
                  <el-option label="MQTT" value="mqtt" />
                  <el-option label="WebSocket" value="ws" />
                  <el-option label="HTTP/2" value="http2" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" class="tech-btn">保存配置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>

        <el-tab-pane label="安全管理" name="security">
          <div class="settings-content">
            <div class="security-log">
              <div class="section-title">最近登录日志</div>
              <el-table :data="loginLogs" style="width: 100%" class="tech-table">
                <el-table-column prop="time" label="时间" width="180" />
                <el-table-column prop="ip" label="IP地址" width="180" />
                <el-table-column prop="status" label="状态">
                  <template #default="scope">
                    <span :class="scope.row.status === 'success' ? 'text-success' : 'text-danger'">
                      {{ scope.row.status === 'success' ? '成功' : '失败' }}
                    </span>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="日志管理" name="logs">
          <div class="settings-content">
            <div class="view-header" style="margin-bottom: 20px; display: flex; justify-content: space-between;">
              <div class="section-title" style="margin-bottom: 0;">系统操作日志</div>
              <el-button type="primary" size="small" class="tech-btn">导出日志</el-button>
            </div>
            <el-table :data="operationLogs" style="width: 100%" class="tech-table" height="400">
              <el-table-column prop="time" label="操作时间" width="180" />
              <el-table-column prop="user" label="操作人员" width="120" />
              <el-table-column prop="module" label="功能模块" width="150" />
              <el-table-column prop="action" label="操作内容" />
            </el-table>
          </div>
        </el-tab-pane>

        <el-tab-pane label="关于系统" name="about">
          <div class="settings-content">
            <div class="about-section">
              <div class="logo-area">
                <div class="system-logo">SYS</div>
                <h3>智能电力监控系统</h3>
                <p>Version 2.5.0 (Build 20251130)</p>
              </div>
              
              <div class="info-grid">
                <div class="info-card">
                  <h4>技术支持</h4>
                  <p>联系电话: 400-123-4567</p>
                  <p>邮箱: support@power-monitor.com</p>
                </div>
                <div class="info-card">
                  <h4>授权信息</h4>
                  <p>授权给: 国家电网某某分公司</p>
                  <p>有效期至: 2030-12-31</p>
                </div>
                <div class="info-card">
                  <h4>系统状态</h4>
                  <p>运行时间: 120 天 5 小时</p>
                  <p>上次更新: 2025-11-15</p>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useDeviceStore } from '../stores/deviceStore'

const deviceStore = useDeviceStore()
const activeTab = ref('general')

const tempThreshold = ref(80)
const loadThreshold = ref(90)
const refreshRate = ref(5)
const isNight = ref(true)
const weather = ref('晴朗')

const networkConfig = reactive({
  ip: '192.168.1.100',
  port: '8080',
  protocol: 'mqtt'
})

const loginLogs = ref([
  { time: '2025-11-30 09:00:00', ip: '192.168.1.5', status: 'success' },
  { time: '2025-11-29 18:30:00', ip: '192.168.1.5', status: 'success' },
  { time: '2025-11-29 14:20:00', ip: '10.0.0.5', status: 'fail' },
])

const operationLogs = ref([
  { time: '2025-11-30 10:23:11', user: 'admin', module: '设备管理', action: '修改设备 #1024 阈值' },
  { time: '2025-11-30 09:15:00', user: 'admin', module: '系统设置', action: '更新网络配置' },
  { time: '2025-11-29 16:45:22', user: 'operator', module: '告警处理', action: '确认告警 ID: 9921' },
  { time: '2025-11-29 11:30:05', user: 'admin', module: '用户管理', action: '新增用户 user_02' },
  { time: '2025-11-28 14:20:11', user: 'system', module: '自动任务', action: '执行每日数据备份' },
])

const simulateFault = () => {
  const target = deviceStore.devices.find(d => d.status === 'normal')
  if (target) {
    target.status = 'error'
    target.temp = 95
    ElMessage.error(`已触发模拟故障：${target.name} 温度异常！`)
  } else {
    ElMessage.warning('没有可用的正常设备进行模拟')
  }
}

const simulateOverload = () => {
  const target = deviceStore.devices.find(d => d.status === 'normal')
  if (target) {
    target.status = 'warning'
    target.load = 98
    ElMessage.warning(`已触发模拟预警：${target.name} 负载过高！`)
  }
}

const resetSystem = () => {
  deviceStore.devices.forEach(d => {
    d.status = 'normal'
    d.temp = 45 + Math.random() * 10
    d.load = 60 + Math.random() * 20
  })
  ElMessage.success('系统状态已重置')
}
</script>

<style scoped>
.settings-view {
  padding: 40px;
  min-height: 100%; /* 改为 min-height 防止截断 */
  background: radial-gradient(circle at center, #1a2a3a 0%, #000000 100%); /* 优化背景 */
  display: flex;
  justify-content: center;
  box-sizing: border-box; /* 确保 padding 不会撑大容器 */
}

.settings-box {
  width: 100%;
  max-width: 95%; /* 增加宽度占比 */
  padding: 30px;
  margin-bottom: 40px; /* 底部留白 */
  background: rgba(0, 20, 40, 0.6); /* 半透明背景 */
  border: 1px solid rgba(0, 243, 255, 0.2);
  box-shadow: 0 0 30px rgba(0, 0, 0, 0.5);
}

.settings-content {
  margin-top: 20px;
}

.section-title {
  font-size: 16px;
  color: #00f3ff;
  border-left: 4px solid #00f3ff;
  padding-left: 10px;
  margin-bottom: 20px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

/* 增强表单标签可见性 */
.tech-form :deep(.el-form-item__label) {
  color: #fff !important; /* 强制白色 */
  font-weight: bold;
  font-size: 14px;
}

/* 增强输入框可见性 */
.tech-input :deep(.el-input__wrapper),
.tech-select :deep(.el-select__wrapper) {
  background-color: rgba(255, 255, 255, 0.1) !important;
  box-shadow: 0 0 0 1px rgba(0, 243, 255, 0.5) inset !important;
}
.tech-input :deep(.el-input__inner) {
  color: #fff !important;
  font-weight: bold;
}

/* 增强 Tabs 可见性 */
:deep(.el-tabs__item) {
  color: #aaa !important;
  font-size: 16px;
}
:deep(.el-tabs__item.is-active) {
  color: #00f3ff !important;
  font-weight: bold;
}

/* 增强 Radio 和 Switch 文本 */
:deep(.el-radio-button__inner) {
  background: rgba(0,0,0,0.5);
  color: #fff;
  border-color: #00f3ff;
}
:deep(.el-switch__label) {
  color: #fff;
}

.slider-container {
  padding: 0 10px;
}

/* 自定义 Slider 样式 */
:deep(.tech-slider .el-slider__bar) {
  background-color: #00f3ff;
}
:deep(.tech-slider .el-slider__button) {
  border-color: #00f3ff;
  background-color: #000;
}
:deep(.tech-slider.warning .el-slider__bar) {
  background-color: #ffcc00;
}
:deep(.tech-slider.warning .el-slider__button) {
  border-color: #ffcc00;
}

:deep(.tech-input-number .el-input__wrapper) {
  background-color: rgba(0, 20, 40, 0.8);
  box-shadow: 0 0 0 1px rgba(0, 243, 255, 0.3) inset;
}
:deep(.tech-input-number .el-input__inner) {
  color: #fff;
}

.env-controls {
  display: flex;
  flex-direction: column;
  gap: 15px;
  background: rgba(255, 255, 255, 0.05);
  padding: 20px;
  border-radius: 4px;
}

.control-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #ddd;
}

.desc-text {
  color: #888;
  font-size: 12px;
  margin-bottom: 15px;
}

.btn-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
}

/* Cyberpunk Button Style */
.cyber-btn {
  position: relative;
  background: transparent;
  border: 1px solid;
  padding: 10px 20px;
  color: #fff;
  font-family: inherit;
  text-transform: uppercase;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.3s;
}

.cyber-btn.danger { border-color: #ff0000; color: #ff0000; }
.cyber-btn.danger:hover { background: rgba(255, 0, 0, 0.1); box-shadow: 0 0 15px rgba(255, 0, 0, 0.5); }

.cyber-btn.warning { border-color: #ffcc00; color: #ffcc00; }
.cyber-btn.warning:hover { background: rgba(255, 204, 0, 0.1); box-shadow: 0 0 15px rgba(255, 204, 0, 0.5); }

.cyber-btn.success { border-color: #00ff00; color: #00ff00; }
.cyber-btn.success:hover { background: rgba(0, 255, 0, 0.1); box-shadow: 0 0 15px rgba(0, 255, 0, 0.5); }

.btn-content {
  position: relative;
  z-index: 2;
  font-weight: bold;
}

.about-section {
  text-align: center;
  padding: 20px;
}

.logo-area {
  margin-bottom: 40px;
}

.system-logo {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #00f3ff, #0066ff);
  border-radius: 50%;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: bold;
  color: #000;
  box-shadow: 0 0 20px rgba(0, 243, 255, 0.5);
}

.logo-area h3 {
  color: #fff;
  font-size: 24px;
  margin-bottom: 10px;
}

.logo-area p {
  color: #888;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.info-card {
  background: rgba(255, 255, 255, 0.05);
  padding: 20px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  text-align: left;
}

.info-card h4 {
  color: #00f3ff;
  margin-bottom: 15px;
  border-bottom: 1px solid rgba(0, 243, 255, 0.3);
  padding-bottom: 10px;
}

.info-card p {
  color: #ddd;
  margin-bottom: 8px;
  font-size: 14px;
}
</style>

