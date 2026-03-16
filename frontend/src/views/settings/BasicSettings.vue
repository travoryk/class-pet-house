<template>
  <div class="space-y-6 animation-fade-in">
    <!-- 界面主题 -->
    <div class="bg-white rounded-2xl p-6 shadow-sm space-y-4">
      <h3 class="text-lg font-bold text-gray-800 border-b pb-3 border-gray-100">🎈 界面主题</h3>
      <p class="text-sm text-gray-500 mb-2">选择全班同学们喜爱的主题配色</p>
      <div class="flex flex-wrap gap-4 pt-2">
        <button
          v-for="theme in THEMES"
          :key="theme.id"
          @click="handleThemeChange(theme.id)"
          :class="getThemeButtonClass(theme.id)"
          class="w-10 h-10 rounded-full transition-all shadow-sm"
          :style="{ backgroundColor: theme.color }"
        />
      </div>
    </div>

    <!-- 成长阶段设置 -->
    <div class="bg-white rounded-2xl p-6 shadow-sm space-y-4">
      <h3 class="text-lg font-bold text-gray-800 border-b pb-3 border-gray-100">📈 成长阶段设置</h3>
      <p class="text-sm text-gray-500 mb-2">
        定义宠物进化所需的食物数量阈值（以英文逗号分隔）。默认值：{{ DEFAULT_GROWTH_STAGES.join(',') }}
      </p>
      <input
        v-model="growthStagesText"
        type="text"
        :placeholder="`例如：${DEFAULT_GROWTH_STAGES.join(',')}`"
        class="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-accent bg-gray-50 focus:bg-white transition font-mono tracking-wider"
      />
    </div>

    <!-- 家长分享视图 -->
    <div
      v-if="isParentShareEnabled"
      class="bg-white rounded-2xl p-6 shadow-sm space-y-4 border-2 border-green-50"
    >
      <h3 class="text-lg font-bold text-gray-800 border-b pb-3 border-gray-100 flex items-center justify-between">
        <span>🔗 家长纯净分享视图</span>
        <span class="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">免密围观</span>
      </h3>
      <p class="text-sm text-gray-500 mb-2">
        生成一个专属分享链接，发给家长群即可查看本班的最新宠物列表和排行榜。纯净模式下无编辑和评分功能，**家长无需注册登录**即可访问！
      </p>

      <div
        v-if="classStore.currentClass?.share_code"
        class="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-100"
      >
        <div class="flex flex-col sm:flex-row items-center gap-2">
          <input
            :value="shareLink"
            readonly
            class="flex-1 w-full px-3 py-2 bg-white rounded-lg border border-slate-200 font-mono text-sm text-slate-600 outline-none select-all"
          />
          <div class="flex gap-2 w-full sm:w-auto shrink-0 justify-end">
            <button
              @click="copyShareLink"
              class="w-full sm:w-auto px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-bold shadow-sm transition active:scale-95"
            >
              复制链接
            </button>
          </div>
        </div>
        <div class="flex gap-2 pt-2 border-t border-slate-200 mt-2">
          <button
            @click="generateShare"
            class="px-4 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-bold transition"
          >
            🔁 重新生成分享码
          </button>
          <button
            @click="disableShare"
            class="px-4 py-1.5 bg-red-50 border border-red-100 hover:bg-red-100 text-red-600 rounded-lg text-xs font-bold transition"
          >
            ⛔ 停用此链接
          </button>
        </div>
      </div>
      <div
        v-else
        class="p-4 bg-slate-50 rounded-xl border border-slate-100 text-center"
      >
        <button
          @click="generateShare"
          class="px-6 py-3 bg-accent text-white rounded-xl text-sm font-black shadow-md hover:shadow-lg transition-all active:scale-95"
        >
          🚀 点击生成专属分享链接
        </button>
      </div>
    </div>

    <!-- 保存按钮 -->
    <button
      @click="saveSettings"
      class="w-full px-6 py-4 bg-accent text-white rounded-2xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 text-lg"
    >
      <span>💾 保存当前全部基础设置</span>
    </button>
  </div>
</template>

<script setup>
import { useClassStore } from '../../stores/class'
import { useBasicSettings } from '../../composables/useBasicSettings'
import { THEMES, DEFAULT_GROWTH_STAGES } from '../../constants/settings'

const classStore = useClassStore()
const {
  currentTheme,
  growthStagesText,
  isParentShareEnabled,
  shareLink,
  setTheme,
  saveSettings,
  generateShare,
  disableShare,
  copyShareLink,
} = useBasicSettings()

function handleThemeChange(themeId) {
  currentTheme.value = themeId
  setTheme(themeId)
}

function getThemeButtonClass(themeId) {
  return currentTheme.value === themeId
    ? 'ring-4 ring-offset-2 ring-accent scale-110'
    : 'hover:scale-110'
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
