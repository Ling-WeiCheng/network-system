<template>
  <div ref="sceneContainer" class="three-scene"></div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { useDeviceStore } from '../stores/deviceStore'
import { storeToRefs } from 'pinia'

const sceneContainer = ref(null)
const deviceStore = useDeviceStore()
const { selectedDeviceId } = storeToRefs(deviceStore)

let scene, camera, renderer, controls, animationId, raycaster, mouse
const objects = [] // 存储可交互对象

// 初始化场景
const initScene = () => {
  scene = new THREE.Scene()
  // scene.background = new THREE.Color(0x050510) // 移除背景色，使用 CSS 背景
  scene.fog = new THREE.FogExp2(0x000000, 0.02) // 黑色雾气，增加深邃感

  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000)
  camera.position.set(20, 20, 20)
  camera.lookAt(0, 0, 0)

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }) // 开启透明
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(window.devicePixelRatio)
  sceneContainer.value.appendChild(renderer.domElement)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.maxPolarAngle = Math.PI / 2 - 0.1
  controls.autoRotate = true // 自动旋转增加动态感
  controls.autoRotateSpeed = 0.5

  // 灯光系统优化
  const ambientLight = new THREE.AmbientLight(0x000000) // 环境光调暗
  scene.add(ambientLight)

  // 主光源 - 蓝青色
  const dirLight = new THREE.DirectionalLight(0x00ffff, 1.5)
  dirLight.position.set(10, 20, 10)
  scene.add(dirLight)

  // 补光 - 紫色
  const pointLight = new THREE.PointLight(0xff00ff, 1, 50)
  pointLight.position.set(-10, 10, -10)
  scene.add(pointLight)
  
  // 科技感网格
  const grid = new THREE.GridHelper(100, 50, 0x00ffff, 0x003333)
  grid.position.y = -0.1
  scene.add(grid)

  // 生成设备模型
  createDevices()

  // 交互初始化
  raycaster = new THREE.Raycaster()
  mouse = new THREE.Vector2()
  window.addEventListener('click', onMouseClick)

  animate()
}

const createDevices = () => {
  const geometry = new THREE.BoxGeometry(2, 4, 2)
  // 线框几何体
  const edges = new THREE.EdgesGeometry(geometry)
  
  deviceStore.devices.forEach(device => {
    // 根据状态决定颜色
    let color = 0x00ffff // normal - 青色
    if (device.status === 'warning') color = 0xffaa00 // warning - 橙色
    if (device.status === 'error') color = 0xff0000 // error - 红色

    // 主体材质 - 半透明玻璃感
    const material = new THREE.MeshPhysicalMaterial({ 
      color: color,
      metalness: 0.9,
      roughness: 0.1,
      transmission: 0.6, // 透光
      transparent: true,
      opacity: 0.8,
      emissive: color,
      emissiveIntensity: 0.2
    })
    
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(device.position.x, device.position.y, device.position.z)
    mesh.userData = { id: device.id, originalColor: color }
    
    // 添加线框发光效果
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })
    const wireframe = new THREE.LineSegments(edges, lineMaterial)
    mesh.add(wireframe)

    scene.add(mesh)
    objects.push(mesh)

    // 底部光圈
    const ringGeo = new THREE.RingGeometry(1.5, 2, 32)
    const ringMat = new THREE.MeshBasicMaterial({ 
      color: color, 
      transparent: true, 
      opacity: 0.5, 
      side: THREE.DoubleSide 
    })
    const ring = new THREE.Mesh(ringGeo, ringMat)
    ring.rotation.x = -Math.PI / 2
    ring.position.y = -2
    mesh.add(ring)

    // 浮动标签连线
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 2, 0),
      new THREE.Vector3(0, 6, 0)
    ])
    const lineMat = new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.5 })
    const line = new THREE.Line(lineGeo, lineMat)
    mesh.add(line)
  })
}

// 鼠标点击交互
const onMouseClick = (event) => {
  // 计算鼠标位置
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1

  raycaster.setFromCamera(mouse, camera)
  const intersects = raycaster.intersectObjects(objects)

  if (intersects.length > 0) {
    const object = intersects[0].object
    const deviceId = object.userData.id
    deviceStore.selectDevice(deviceId)
  } else {
    deviceStore.selectDevice(null)
  }
}

// 监听选中状态，高亮模型
watch(selectedDeviceId, (newId) => {
  objects.forEach(obj => {
    if (obj.userData.id === newId) {
      obj.material.emissive.setHex(0x00ffff) // 高亮
      // 简单的相机飞入效果
      const targetPos = obj.position.clone()
      // 这里可以引入 TWEEN.js 做平滑动画，暂时直接改变位置演示
      // camera.position.set(targetPos.x + 10, targetPos.y + 10, targetPos.z + 10)
      // controls.target.copy(targetPos)
    } else {
      obj.material.emissive.setHex(0x000000) // 取消高亮
    }
  })
})

const animate = () => {
  animationId = requestAnimationFrame(animate)
  controls.update()
  renderer.render(scene, camera)
}

const handleResize = () => {
  if (!camera || !renderer) return
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
}

onMounted(() => {
  initScene()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('click', onMouseClick)
  cancelAnimationFrame(animationId)
  if (renderer) renderer.dispose()
})
</script>

<style scoped>
.three-scene {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0; /* 确保在最底层 */
}
</style>
