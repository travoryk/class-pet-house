<template>
  <div class="space-y-6 animation-fade-in">
    <!-- AI 智能助手 -->
    <div class="bg-white rounded-2xl p-6 shadow-sm">
      <h3 class="text-lg font-bold text-gray-800 border-b pb-3 mb-6">🤖 AI 智能超级助手</h3>
      <div class="flex flex-col sm:flex-row items-center justify-between p-5 bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl border border-purple-100 gap-4">
        <div class="flex-1">
          <h4 class="text-lg font-bold text-purple-800 mb-1">班级自动周报与月报</h4>
          <p class="text-sm text-purple-600/80 leading-relaxed max-w-lg">
            利用AI深度大语言模型分析这周内全班所有积分操作明细、红黑榜与学生行为表现，提取总结出高度友好的班级总结，方便直接复制发送给家长群审阅。
          </p>
        </div>
        <button
          @click="isAiReportModalOpen = true"
          class="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all active:scale-95 whitespace-nowrap"
        >
          ✨ 立即生成周报
        </button>
      </div>
    </div>

    <!-- 快速调整工具 -->
    <div class="bg-white rounded-2xl p-6 shadow-sm">
      <h3 class="text-lg font-bold text-gray-800 border-b pb-3 mb-6">🛠️ 快速调整工具</h3>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          @click="randomAssignPets"
          class="p-5 bg-teal-50 border border-teal-100 text-teal-800 rounded-2xl text-left hover:bg-teal-100 transition group flex flex-col gap-2"
        >
          <div class="text-3xl group-hover:scale-110 transition-transform origin-left">🐾</div>
          <div class="font-bold text-lg">全班一键盲盒摸宠</div>
          <div class="text-sm opacity-75">
            如果同学们嫌自己一个一个挑选麻烦，点击这里，系统会为所有尚未领养宠物的同学随机发一只开局萌宠。
          </div>
        </button>

        <button
          @click="randomAssignGroups"
          class="p-5 bg-sky-50 border border-sky-100 text-sky-800 rounded-2xl text-left hover:bg-sky-100 transition group flex flex-col gap-2"
        >
          <div class="text-3xl group-hover:scale-110 transition-transform origin-left">🎲</div>
          <div class="font-bold text-lg">打乱全班随机分组</div>
          <div class="text-sm opacity-75">
            上课需要重新分组？一键将当前所有同学完全打乱，随机且平均地塞回你已经建好的各个空缺小组名下。
          </div>
        </button>
      </div>
    </div>

    <!-- 危险与维护区 -->
    <div class="bg-white rounded-2xl p-6 shadow-sm">
      <h3 class="text-lg font-bold text-red-600 border-b border-red-100 pb-3 mb-6">⚠️ 危险与维护区</h3>

      <div class="space-y-4">
        <div class="flex flex-col sm:flex-row items-center justify-between p-5 bg-red-50 border border-red-100 rounded-2xl gap-4">
          <div class="flex-1">
            <h4 class="font-bold text-red-800">新学期·清空全班进度记录</h4>
            <p class="text-xs sm:text-sm text-red-600/80 mt-1 max-w-md">
              慎重！这将清空整个班级所有同学当前的食物数量，并将他们所有的宠物退化回第0阶段的幼崽形态。且不会保留任何恢复备份！
            </p>
          </div>
          <button
            @click="resetAllProgress"
            class="w-full sm:w-auto px-5 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition shadow-sm whitespace-nowrap active:scale-95"
          >
            🧨 确定重置数据
          </button>
        </div>

        <div
          v-if="classStore.classes.length > 1"
          class="flex flex-col justify-start p-5 bg-gray-50 border border-gray-200 rounded-2xl gap-4"
        >
          <div>
            <h4 class="font-bold text-gray-800">复刻其他班级配置清单</h4>
            <p class="text-sm text-gray-500 mt-1">
              你的账号下管理了多个平行班级？可以从指定班级完全复制"加扣分规则大全"、"小卖部奖品列表"、"成长门槛"这三项配置到本班，免去一条条录入的麻烦。
            </p>
          </div>
          <div class="flex flex-col sm:flex-row gap-2 w-full max-w-md">
            <select
              v-model="copyFromClassId"
              class="flex-1 px-4 py-3 rounded-xl border border-gray-300 outline-none bg-white focus:border-accent font-medium"
            >
              <option value="">-- 点击选择复刻源班级 --</option>
              <option
                v-for="classItem in otherClasses"
                :key="classItem.id"
                :value="classItem.id"
              >
                {{ classItem.name }}
              </option>
            </select>
            <button
              @click="copyConfig"
              :disabled="!copyFromClassId"
              class="px-6 py-3 bg-gray-800 text-white rounded-xl font-bold hover:bg-gray-900 disabled:opacity-40 transition active:scale-95 whitespace-nowrap"
            >
              开始复刻转移
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- AI 报告弹窗 -->
    <AiReportModal
      v-if="isAiReportModalOpen"
      :show="isAiReportModalOpen"
      :class-id="classStore.currentClass?.id"
      @close="isAiReportModalOpen = false"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useClassStore } from '../../stores/class'
import { useAdvancedTools } from '../../composables/useAdvancedTools'
import AiReportModal from '../../components/AiReportModal.vue'

const classStore = useClassStore()
const {
  copyFromClassId,
  isAiReportModalOpen,
  randomAssignPets,
  randomAssignGroups,
  resetAllProgress,
  copyConfig,
} = useAdvancedTools()

const otherClasses = computed(() =>
  classStore.classes.filter(c => c.id !== classStore.currentClass?.id)
)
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
