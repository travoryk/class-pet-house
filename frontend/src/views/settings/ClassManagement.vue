<template>
  <div class="space-y-6 animation-fade-in">
    <div class="bg-white rounded-2xl p-6 shadow-sm space-y-4">
      <div class="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b pb-4 border-gray-100">
        <div>
          <h3 class="text-lg font-bold text-gray-800">班级管理</h3>
          <p class="text-sm text-gray-500 mt-1">在这里统一维护班级名称，避免和系统设置混在一起。</p>
        </div>
        <div class="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full">
          当前班级：{{ classStore.currentClass?.name || '未选择' }}
        </div>
      </div>

      <div class="flex flex-col sm:flex-row gap-2">
        <input
          v-model="newClassName"
          type="text"
          placeholder="输入新班级名称..."
          class="flex-1 px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-accent bg-gray-50 focus:bg-white transition"
        />
        <button
          @click="createClass"
          class="px-5 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition whitespace-nowrap"
        >
          ➕ 新增班级
        </button>
      </div>
    </div>

    <div class="bg-white rounded-2xl p-6 shadow-sm">
      <h3 class="text-lg font-bold text-gray-800 border-b pb-4 mb-4">已有班级</h3>

      <div
        v-if="classStore.classes.length === 0"
        class="text-center py-10 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl"
      >
        暂无班级
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="classItem in classStore.classes"
          :key="classItem.id"
          class="w-full flex items-center justify-between p-4 rounded-2xl border transition text-left group cursor-pointer"
          :class="getClassCardClass(classItem.id)"
          @click="switchClass(classItem)"
        >
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="font-bold text-gray-800 truncate">{{ classItem.name }}</span>
              <span
                v-if="classItem.id === classStore.currentClass?.id"
                class="text-[11px] font-bold text-accent bg-white/80 px-2 py-0.5 rounded-full"
              >
                当前
              </span>
            </div>
            <p class="text-xs text-gray-400 mt-1">点击可切换到该班级</p>
          </div>
          <button
            @click.stop="renameClass(classItem)"
            class="p-2.5 text-gray-400 hover:text-sky-500 bg-white rounded-xl shadow-sm border border-gray-100 outline-none transition opacity-100 sm:opacity-0 group-hover:opacity-100"
            title="编辑班级名称"
          >
            ✏️
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useClassStore } from '../../stores/class'
import { useClassManagement } from '../../composables/useClassManagement'

const classStore = useClassStore()
const { newClassName, createClass, renameClass, switchClass } = useClassManagement()

function getClassCardClass(classId) {
  return classId === classStore.currentClass?.id
    ? 'border-accent bg-theme-light shadow-sm'
    : 'border-gray-100 bg-gray-50 hover:bg-white hover:border-gray-200'
}
</script>

<style scoped>
.animation-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateX(10px); }
  to { opacity: 1; transform: translateX(0); }
}
</style>
