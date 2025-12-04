<template>
  <div class="alarm-view">
    <div class="charts-row">
      <div class="tech-card chart-box">
        <h3 class="tech-title">告警类型统计 (近30天)</h3>
        <div ref="barChartRef" style="height: 250px;"></div>
      </div>
      <div class="tech-card chart-box">
        <h3 class="tech-title">故障区域分布</h3>
        <div ref="radarChartRef" style="height: 250px;"></div>
      </div>
    </div>

    <div class="tech-card list-box">
      <div class="view-header">
        <h3 class="tech-title">历史告警记录</h3>
        <div class="header-controls">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            size="small"
            class="tech-date-picker"
          />
          <el-button type="primary" class="tech-btn" size="small" @click="handleExport">
            <el-icon><Download /></el-icon> 导出
          </el-button>
        </div>
      </div>
      
      <div class="table-container">
        <el-table 
          :data="alarmHistory" 
          style="width: 100%;" 
          height="100%"
          header-row-class-name="tech-table-header"
          :row-class-name="tableRowClassName"
        >
          <el-table-column prop="time" label="发生时间" width="180">
            <template #default="scope">
              <span class="tech-time">{{ scope.row.time }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="level" label="等级" width="100">
            <template #default="scope">
              <div class="level-tag" :class="scope.row.level">
                {{ scope.row.level === 'critical' ? '严重' : '警告' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="device" label="涉及设备" width="150" />
          <el-table-column prop="message" label="告警内容">
            <template #default="scope">
              <span :class="scope.row.level === 'critical' ? 'text-danger' : ''">{{ scope.row.message }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="处理状态" width="120">
            <template #default="scope">
              <div class="status-badge" :class="scope.row.status">
                {{ scope.row.status === 'resolved' ? '已解决' : '待处理' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="scope">
              <el-button link type="primary" size="small">查看详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import { Download } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const barChartRef = ref(null)
const radarChartRef = ref(null)
const dateRange = ref('')
let barChartInstance = null
let radarChartInstance = null

const handleExport = () => {
  ElMessage.success('告警记录导出成功！')
}

const alarmHistory = ref([
  { time: '2025-11-29 14:23:01', level: 'critical', device: '主变压器 #1', message: '油温超限 (85°C)', status: 'resolved' },
  { time: '2025-11-29 10:11:45', level: 'warning', device: '断路器 A', message: '气压偏低', status: 'resolved' },
  { time: '2025-11-28 23:05:12', level: 'warning', device: '隔离开关 I', message: '操作响应超时', status: 'resolved' },
  { time: '2025-11-28 18:30:00', level: 'critical', device: '主变压器 #2', message: '局部放电异常', status: 'pending' },
  { time: '2025-11-27 09:15:33', level: 'warning', device: '10kV 母线', message: '电压波动过大', status: 'resolved' },
  { time: '2025-11-27 08:00:00', level: 'info', device: '系统', message: '例行巡检完成', status: 'resolved' },
  { time: '2025-11-26 15:45:22', level: 'warning', device: '电容器组', message: '谐波超标', status: 'resolved' },
  { time: '2025-11-26 12:20:11', level: 'critical', device: 'GIS组合电器', message: 'SF6气体泄漏', status: 'resolved' },
  { time: '2025-11-25 09:10:05', level: 'warning', device: '互感器 CT-01', message: '二次回路开路', status: 'resolved' },
  { time: '2025-11-24 22:00:00', level: 'info', device: '系统', message: '数据库自动备份', status: 'resolved' },
  { time: '2025-11-24 14:15:30', level: 'critical', device: '避雷器 LA-A', message: '动作次数异常', status: 'resolved' },
  { time: '2025-11-23 11:30:45', level: 'warning', device: '主变压器 #1', message: '冷却器故障', status: 'resolved' },
  { time: '2025-11-22 08:45:12', level: 'warning', device: '断路器 B', message: '弹簧未储能', status: 'resolved' },
  { time: '2025-11-21 16:20:33', level: 'critical', device: '110kV 线路', message: '接地距离保护动作', status: 'resolved' },
  { time: '2025-11-20 10:05:55', level: 'info', device: '安防系统', message: '门禁异常开启', status: 'resolved' },
])

const tableRowClassName = ({ row }) => {
  if (row.level === 'critical') return 'row-critical'
  return ''
}

onMounted(() => {
  // 柱状图
  barChartInstance = echarts.init(barChartRef.value)
  barChartInstance.setOption({
    tooltip: { 
      trigger: 'axis',
      backgroundColor: 'rgba(0,0,0,0.8)',
      borderColor: '#ff0000',
      textStyle: { color: '#fff' }
    },
    grid: { top: 30, bottom: 20, left: 40, right: 20, containLabel: true },
    xAxis: { 
      type: 'category', 
      data: ['油温过高', '气压异常', '操作超时', '电压波动', '通信中断'],
      axisLabel: { color: '#aaa' },
      axisLine: { lineStyle: { color: '#555' } }
    },
    yAxis: { 
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
      axisLabel: { color: '#aaa' }
    },
    series: [{
      data: [12, 5, 8, 15, 3],
      type: 'bar',
      itemStyle: { 
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#ff0000' },
          { offset: 1, color: 'rgba(255, 0, 0, 0.1)' }
        ])
      },
      barWidth: '30%'
    }]
  })

  // 雷达图
  radarChartInstance = echarts.init(radarChartRef.value)
  radarChartInstance.setOption({
    tooltip: {},
    radar: {
      indicator: [
        { name: '一号变电站', max: 20 },
        { name: '二号变电站', max: 20 },
        { name: '工业园区', max: 20 },
        { name: '居民区配网', max: 20 },
        { name: '输电线路', max: 20 }
      ],
      axisName: { color: '#00f3ff' },
      splitArea: { areaStyle: { color: ['rgba(0, 243, 255, 0.05)', 'rgba(0, 243, 255, 0.1)'] } },
      splitLine: { lineStyle: { color: 'rgba(0, 243, 255, 0.2)' } }
    },
    series: [{
      name: '告警分布',
      type: 'radar',
      data: [
        {
          value: [15, 8, 12, 5, 10],
          name: '本月告警数',
          areaStyle: { color: 'rgba(0, 243, 255, 0.3)' },
          lineStyle: { color: '#00f3ff' },
          itemStyle: { color: '#fff' }
        }
      ]
    }]
  })
  
  window.addEventListener('resize', handleResize)
})

const handleResize = () => {
  barChartInstance?.resize()
  radarChartInstance?.resize()
}

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.alarm-view {
  padding: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  background: rgba(0,0,0,0.8);
}

.charts-row {
  display: flex;
  gap: 20px;
  height: 320px;
}

.chart-box {
  flex: 1;
  padding: 15px;
  display: flex;
  flex-direction: column;
}

.list-box {
  flex: 1;
  padding: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.view-header {
  padding: 15px 20px;
  border-bottom: 1px solid rgba(0, 243, 255, 0.2);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-controls {
  display: flex;
  gap: 15px;
}

.tech-date-picker {
  background: transparent;
}
:deep(.tech-date-picker .el-range-input) {
  color: #fff;
  background: transparent;
}
:deep(.tech-date-picker .el-range-separator) {
  color: #aaa;
}

.tech-btn {
  background: rgba(0, 243, 255, 0.1);
  border: 1px solid rgba(0, 243, 255, 0.3);
  color: #00f3ff;
}

.table-container {
  flex: 1;
  padding: 20px;
  overflow: hidden;
}

/* 表格样式 */
:deep(.el-table) {
  background-color: transparent;
  --el-table-tr-bg-color: transparent;
  --el-table-header-bg-color: rgba(0, 243, 255, 0.1);
  --el-table-row-hover-bg-color: rgba(255, 255, 255, 0.05);
  --el-table-border-color: rgba(255, 255, 255, 0.05);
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

:deep(.row-critical) {
  background: rgba(255, 0, 0, 0.1) !important;
}

.tech-time {
  font-family: monospace;
  color: #aaa;
}

.level-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 2px;
  font-size: 12px;
  font-weight: bold;
}
.level-tag.critical { background: rgba(255, 0, 0, 0.2); color: #ff0000; border: 1px solid rgba(255, 0, 0, 0.3); }
.level-tag.warning { background: rgba(255, 204, 0, 0.2); color: #ffcc00; border: 1px solid rgba(255, 204, 0, 0.3); }
.level-tag.info { background: rgba(0, 243, 255, 0.2); color: #00f3ff; border: 1px solid rgba(0, 243, 255, 0.3); }

.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
}
.status-badge.resolved { background: rgba(0, 255, 0, 0.1); color: #00ff00; }
.status-badge.pending { background: rgba(255, 255, 255, 0.1); color: #aaa; }

.text-danger { color: #ff4d4f; }
</style>

