<template>
  <div class="device-view">
    <div class="tech-card full-height">
      <div class="view-header">
        <h2 class="tech-title">设备资产全景</h2>
        <div class="header-controls">
          <el-input 
            v-model="search" 
            placeholder="输入设备编号或名称..." 
            class="tech-input"
            prefix-icon="Search" 
          />
          <el-button type="primary" class="tech-btn" @click="handleRefresh">
            <el-icon><Refresh /></el-icon> 刷新数据
          </el-button>
        </div>
      </div>
      
      <div class="table-container">
        <el-table 
          :data="paginatedDevices" 
          style="width: 100%" 
          :row-class-name="tableRowClassName"
          header-row-class-name="tech-table-header"
        >
          <el-table-column prop="id" label="设备ID" width="100">
            <template #default="scope">
              <span class="tech-id">{{ scope.row.id }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="设备名称" min-width="150" />
          <el-table-column prop="type" label="类型" width="120">
            <template #default="scope">
              <span class="tech-tag">{{ scope.row.type }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="运行状态" width="120">
            <template #default="scope">
              <div class="status-indicator" :class="scope.row.status">
                <span class="dot"></span>
                {{ scope.row.status === 'normal' ? '正常运行' : (scope.row.status === 'warning' ? '告警' : '故障') }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="temp" label="核心温度" width="120">
            <template #default="scope">
              <span :class="getTempColor(scope.row.temp)">{{ scope.row.temp }}°C</span>
            </template>
          </el-table-column>
          <el-table-column prop="load" label="实时负载" min-width="150">
            <template #default="scope">
              <div class="tech-progress">
                <div class="progress-bar-bg">
                  <div class="progress-bar" :style="{ width: scope.row.load + '%', background: getLoadColor(scope.row.load) }"></div>
                </div>
                <span class="progress-text">{{ scope.row.load }}%</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="health" label="健康指数" min-width="150">
            <template #default="scope">
              <el-progress 
                :percentage="scope.row.health" 
                :color="getHealthColor"
                :stroke-width="8"
                :show-text="true"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="scope">
              <el-button size="small" class="action-btn locate" @click="handleLocate(scope.row)">
                <el-icon><Location /></el-icon> 定位
              </el-button>
              <el-button size="small" class="action-btn detail" @click="handleDetail(scope.row)">
                <el-icon><DataBoard /></el-icon> 详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="filteredDevices.length"
            :page-size="pageSize"
            v-model:current-page="currentPage"
            @current-change="handlePageChange"
            class="tech-pagination"
          />
        </div>
      </div>
    </div>

    <!-- 详情抽屉 -->
    <el-drawer 
      v-model="drawerVisible" 
      title="设备详情" 
      direction="rtl" 
      size="400px"
      custom-class="tech-drawer"
    >
      <div v-if="currentDevice" class="drawer-content">
        <div class="device-hero">
          <div class="device-icon-large">
            <el-icon><Cpu /></el-icon>
          </div>
          <h3>{{ currentDevice.name }}</h3>
          <div class="device-status-badge" :class="currentDevice.status">
            {{ currentDevice.status.toUpperCase() }}
          </div>
        </div>

        <div class="info-section">
          <h4 class="section-title">基础信息</h4>
          <div class="info-grid">
            <div class="info-item">
              <label>设备ID</label>
              <span>{{ currentDevice.id }}</span>
            </div>
            <div class="info-item">
              <label>设备类型</label>
              <span>{{ currentDevice.type }}</span>
            </div>
            <div class="info-item">
              <label>安装坐标</label>
              <span>[{{currentDevice.position.x}}, {{currentDevice.position.y}}]</span>
            </div>
            <div class="info-item">
              <label>健康指数</label>
              <span :style="{ color: getHealthColor(currentDevice.health) }">{{ currentDevice.health }}</span>
            </div>
          </div>
        </div>
        
        <div class="info-section">
          <h4 class="section-title">实时遥测</h4>
          <div class="telemetry-box">
            <div class="telemetry-row">
              <span>A相电压</span>
              <span class="value">220.5 <small>V</small></span>
            </div>
            <div class="telemetry-row">
              <span>B相电压</span>
              <span class="value">220.1 <small>V</small></span>
            </div>
            <div class="telemetry-row">
              <span>C相电压</span>
              <span class="value">219.8 <small>V</small></span>
            </div>
            <div class="telemetry-row">
              <span>有功功率</span>
              <span class="value">45.2 <small>kW</small></span>
            </div>
          </div>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useDeviceStore } from '../stores/deviceStore'
import { useRouter } from 'vue-router'
import { Search, Refresh, Location, DataBoard, Cpu } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const deviceStore = useDeviceStore()
const router = useRouter()
const search = ref('')
const drawerVisible = ref(false)
const currentDevice = ref(null)
const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据刷新成功')
  }, 1000)
}

const filteredDevices = computed(() => {
  return deviceStore.devices.filter(d => 
    !search.value || d.name.toLowerCase().includes(search.value.toLowerCase())
  )
})

const paginatedDevices = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredDevices.value.slice(start, end)
})

const handlePageChange = (val) => {
  currentPage.value = val
}

const getTempColor = (temp) => {
  if (temp < 60) return 'text-success'
  if (temp < 80) return 'text-warning'
  return 'text-danger'
}

const getLoadColor = (load) => {
  if (load < 70) return '#00ff00'
  if (load < 90) return '#ffcc00'
  return '#ff0000'
}

const getHealthColor = (percentage) => {
  if (percentage > 90) return '#00ff00'
  if (percentage > 60) return '#ffcc00'
  return '#ff0000'
}

const handleLocate = (device) => {
  deviceStore.selectDevice(device.id)
  router.push('/') // 返回首页查看 3D 定位
}

const handleDetail = (device) => {
  currentDevice.value = device
  drawerVisible.value = true
}

const tableRowClassName = ({ rowIndex }) => {
  return rowIndex % 2 === 0 ? 'row-even' : 'row-odd'
}
</script>

<style scoped>
.device-view {
  padding: 20px;
  height: 100%;
  box-sizing: border-box; /* 防止 padding 导致溢出 */
  background: rgba(0,0,0,0.8);
  display: flex;
  flex-direction: column;
}

.full-height {
  flex: 1; /* 使用 flex: 1 代替 height: 100% */
  display: flex;
  flex-direction: column;
  padding: 0;
  min-height: 0; /* 允许收缩 */
}

.view-header {
  padding: 20px;
  border-bottom: 1px solid rgba(0, 243, 255, 0.2);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-controls {
  display: flex;
  gap: 15px;
}

.tech-input {
  width: 250px;
}
:deep(.tech-input .el-input__wrapper) {
  background-color: rgba(0, 20, 40, 0.8);
  box-shadow: 0 0 0 1px rgba(0, 243, 255, 0.3) inset;
}
:deep(.tech-input .el-input__inner) {
  color: #fff;
}

.tech-btn {
  background: rgba(0, 243, 255, 0.2);
  border: 1px solid rgba(0, 243, 255, 0.5);
  color: #00f3ff;
}
.tech-btn:hover {
  background: rgba(0, 243, 255, 0.4);
  box-shadow: 0 0 10px rgba(0, 243, 255, 0.5);
}

.table-container {
  flex: 1;
  padding: 20px;
  overflow: hidden;
}

/* 表格样式定制 */
:deep(.el-table) {
  background-color: transparent;
  --el-table-tr-bg-color: transparent;
  --el-table-header-bg-color: rgba(0, 243, 255, 0.1);
  --el-table-row-hover-bg-color: rgba(0, 243, 255, 0.15);
  --el-table-border-color: rgba(0, 243, 255, 0.1);
  color: #ddd;
}

:deep(.el-table th.el-table__cell) {
  background-color: rgba(0, 20, 40, 0.8);
  color: #00f3ff;
  font-weight: bold;
  border-bottom: 1px solid rgba(0, 243, 255, 0.3);
}

:deep(.el-table td.el-table__cell) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.tech-id {
  font-family: monospace;
  color: #aaa;
}

.tech-tag {
  display: inline-block;
  padding: 2px 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  font-size: 12px;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
}
.status-indicator .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.status-indicator.normal { color: #00ff00; }
.status-indicator.normal .dot { background: #00ff00; box-shadow: 0 0 5px #00ff00; }
.status-indicator.warning { color: #ffcc00; }
.status-indicator.warning .dot { background: #ffcc00; box-shadow: 0 0 5px #ffcc00; }
.status-indicator.error { color: #ff0000; }
.status-indicator.error .dot { background: #ff0000; box-shadow: 0 0 5px #ff0000; }

.tech-progress {
  height: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.progress-bar-bg {
  flex: 1;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
}
.progress-bar {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s;
}
.progress-text {
  font-size: 12px;
  color: #aaa;
  width: 35px;
  text-align: right;
}

.action-btn {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #fff;
}
.action-btn.locate:hover { border-color: #00f3ff; color: #00f3ff; }
.action-btn.detail:hover { border-color: #ffcc00; color: #ffcc00; }

.text-success { color: #00ff00; }
.text-warning { color: #ffcc00; }
.text-danger { color: #ff0000; }

/* 抽屉样式 */
.drawer-content {
  padding: 20px;
}

.device-hero {
  text-align: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.device-icon-large {
  font-size: 48px;
  color: #00f3ff;
  margin-bottom: 10px;
}

.device-status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
  margin-top: 10px;
}
.device-status-badge.normal { background: rgba(0, 255, 0, 0.2); color: #00ff00; }
.device-status-badge.warning { background: rgba(255, 204, 0, 0.2); color: #ffcc00; }

.section-title {
  color: #00f3ff;
  border-left: 3px solid #00f3ff;
  padding-left: 10px;
  margin-bottom: 15px;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 30px;
}

.info-item {
  display: flex;
  flex-direction: column;
}
.info-item label { font-size: 12px; color: #888; margin-bottom: 4px; }
.info-item span { color: #fff; font-size: 14px; }

.telemetry-box {
  background: rgba(0, 0, 0, 0.3);
  padding: 15px;
  border-radius: 4px;
}

.telemetry-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.1);
  padding-bottom: 5px;
}
.telemetry-row:last-child { border-bottom: none; margin-bottom: 0; }
.telemetry-row .value { color: #00f3ff; font-family: monospace; font-size: 16px; }
</style>

