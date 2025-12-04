import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import DeviceView from '../views/DeviceView.vue'
import AlarmView from '../views/AlarmView.vue'
import SettingsView from '../views/SettingsView.vue'
import BigScreenView from '../views/BigScreenView.vue'
import SurveillanceView from '../views/SurveillanceView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/devices',
      name: 'devices',
      component: DeviceView
    },
    {
      path: '/alarms',
      name: 'alarms',
      component: AlarmView
    },
    {
      path: '/settings',
      name: 'settings',
      component: SettingsView
    },
    {
      path: '/big-screen',
      name: 'big-screen',
      component: BigScreenView
    },
    {
      path: '/surveillance',
      name: 'surveillance',
      component: SurveillanceView
    }
  ]
})

export default router
