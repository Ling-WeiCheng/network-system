import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useDeviceStore = defineStore('device', () => {
  // 模拟设备数据
  const devices = ref([
    { id: 1, name: '主变压器 #1', type: 'transformer', status: 'normal', position: { x: 0, y: 2, z: 0 }, temp: 45, load: 80, health: 98 },
    { id: 2, name: '主变压器 #2', type: 'transformer', status: 'warning', position: { x: 10, y: 2, z: 0 }, temp: 78, load: 92, health: 75 },
    { id: 3, name: '断路器 A', type: 'breaker', status: 'normal', position: { x: -10, y: 1, z: 5 }, temp: 30, load: 45, health: 100 },
    { id: 4, name: '断路器 B', type: 'breaker', status: 'error', position: { x: -10, y: 1, z: -5 }, temp: 95, load: 0, health: 40 },
    { id: 5, name: '隔离开关 I', type: 'switch', status: 'normal', position: { x: 5, y: 1, z: 10 }, temp: 25, load: 0, health: 99 },
    { id: 6, name: '互感器 CT-01', type: 'sensor', status: 'normal', position: { x: 15, y: 1, z: 5 }, temp: 35, load: 60, health: 95 },
    { id: 7, name: '互感器 PT-02', type: 'sensor', status: 'normal', position: { x: 15, y: 1, z: -5 }, temp: 36, load: 58, health: 96 },
    { id: 8, name: '避雷器 LA-A', type: 'arrester', status: 'normal', position: { x: -20, y: 3, z: 0 }, temp: 28, load: 0, health: 92 },
    { id: 9, name: '电容器组 C1', type: 'capacitor', status: 'warning', position: { x: 0, y: 1, z: 15 }, temp: 65, load: 88, health: 68 },
    { id: 10, name: '电抗器 L1', type: 'reactor', status: 'normal', position: { x: 0, y: 1, z: -15 }, temp: 55, load: 70, health: 88 },
    { id: 11, name: 'GIS组合电器', type: 'gis', status: 'normal', position: { x: 25, y: 2, z: 0 }, temp: 42, load: 65, health: 94 },
    { id: 12, name: '主变压器 #3', type: 'transformer', status: 'normal', position: { x: -30, y: 2, z: 0 }, temp: 48, load: 75, health: 97 },
    { id: 13, name: '断路器 C', type: 'breaker', status: 'normal', position: { x: -15, y: 1, z: 8 }, temp: 32, load: 40, health: 99 },
    { id: 14, name: '断路器 D', type: 'breaker', status: 'normal', position: { x: -15, y: 1, z: -8 }, temp: 33, load: 42, health: 99 },
    { id: 15, name: '隔离开关 II', type: 'switch', status: 'normal', position: { x: 8, y: 1, z: 12 }, temp: 26, load: 0, health: 98 },
  ])

  const selectedDeviceId = ref(null)

  // 选中设备
  const selectDevice = (id) => {
    selectedDeviceId.value = id
  }

  // 获取当前选中设备详情
  const currentDevice = () => {
    return devices.value.find(d => d.id === selectedDeviceId.value)
  }

  return { devices, selectedDeviceId, selectDevice, currentDevice }
})
