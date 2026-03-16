<template>
  <div class="w-full mx-auto flex flex-col md:flex-row gap-6 items-start pb-20 relative">
    <!-- 左侧/顶部 固定的菜单导航 -->
    <div
      class="w-full md:w-64 bg-white/95 backdrop-blur-md rounded-2xl p-2 sm:p-4 shadow-sm flex-shrink-0 sticky top-[90px] md:top-0 z-30 self-start"
    >
      <h2 class="text-xl font-bold text-gray-800 mb-4 px-2 hidden md:block">⚙️ 系统设置</h2>
      <nav class="flex flex-row md:flex-col gap-1.5 md:gap-2 overflow-x-auto scrollbar-hide">
        <button
          v-for="tab in TABS"
          :key="tab.id"
          @click="activeTab = tab.id"
          class="flex items-center gap-1.5 md:gap-3 px-3 md:px-4 py-1.5 sm:py-2 md:py-3 rounded-xl font-medium transition-colors whitespace-nowrap outline-none text-sm md:text-base shrink-0"
          :class="getTabButtonClass(tab.id)"
          :aria-pressed="activeTab === tab.id"
          role="tab"
        >
          <span class="text-base md:text-lg">{{ tab.icon }}</span>
          <span>{{ tab.name }}</span>
        </button>
      </nav>
    </div>

    <!-- 右侧内容区域 - 动态组件 -->
    <div class="flex-1 w-full min-w-0">
      <component :is="activeComponent" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { TABS } from '../constants/settings'
import BasicSettings from './settings/BasicSettings.vue'
import ClassManagement from './settings/ClassManagement.vue'
import StudentManagement from './settings/StudentManagement.vue'
import PetManagement from './settings/PetManagement.vue'
import ScoreRulesManagement from './settings/ScoreRulesManagement.vue'
import AdvancedTools from './settings/AdvancedTools.vue'
import AccountManagement from './settings/AccountManagement.vue'

const activeTab = ref('basic')

const componentMap = {
  basic: BasicSettings,
  classes: ClassManagement,
  students: StudentManagement,
  pets: PetManagement,
  rules: ScoreRulesManagement,
  tools: AdvancedTools,
  account: AccountManagement,
}

const activeComponent = computed(() => componentMap[activeTab.value])

function getTabButtonClass(tabId) {
  return activeTab.value === tabId
    ? 'bg-accent text-white shadow-md'
    : 'text-gray-600 hover:bg-gray-100'
}
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
