<template>
  <div class="bg-white rounded-2xl p-6 shadow-sm animation-fade-in flex flex-col min-h-[400px]">
    <h3 class="text-lg font-bold text-gray-800 border-b pb-4 mb-4 flex-shrink-0">奖励与扣查项目配置</h3>

    <div class="bg-orange-50/50 p-4 rounded-xl mb-4 border border-orange-100 flex-shrink-0">
      <h4 class="text-sm font-bold text-gray-700 mb-3">🛠️ 新增规则指令</h4>
      <div class="flex flex-wrap gap-2">
        <input
          v-model="newRule.name"
          placeholder="名称，例如: 积极发言"
          class="flex-1 min-w-[120px] px-3 py-2.5 rounded-lg border border-gray-200 outline-none focus:border-accent bg-white"
        />
        <input
          v-model="newRule.icon"
          placeholder="图标"
          maxlength="2"
          class="w-16 px-2 py-2.5 rounded-lg border border-gray-200 outline-none text-center focus:border-accent bg-white text-lg"
          title="输入一个Emoji表情"
        />
        <input
          v-model.number="newRule.value"
          type="number"
          placeholder="+1或-1"
          class="w-24 px-2 py-2.5 rounded-lg border border-gray-200 outline-none text-center focus:border-accent bg-white"
          title="正数加分，负数扣分"
        />
        <button
          @click="addRule"
          class="px-6 py-2.5 bg-accent text-white font-medium rounded-lg hover:bg-accent-hover transition shadow-sm"
        >
          提交新建
        </button>
      </div>

      <div class="mt-3 flex items-center gap-2">
        <button
          @click="ruleFilterType = 'add'"
          class="px-3 py-1.5 rounded-full text-xs font-bold border transition"
          :class="getFilterButtonClass('add')"
        >
          + 加分项
        </button>
        <button
          @click="ruleFilterType = 'deduct'"
          class="px-3 py-1.5 rounded-full text-xs font-bold border transition"
          :class="getFilterButtonClass('deduct')"
        >
          - 扣分项
        </button>
      </div>
    </div>

    <div class="flex-1 space-y-2 pr-2">
      <div
        v-if="filteredRules.length === 0"
        class="text-center py-10 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl"
      >
        当前分类下还没配置积分规则
      </div>
      <div
        v-for="rule in filteredRules"
        :key="rule.id"
        class="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 hover:bg-orange-50 transition border border-transparent hover:border-orange-100 group"
      >
        <div class="flex items-center gap-4">
          <span class="text-2xl inline-flex items-center justify-center w-10 h-10 bg-white rounded-xl shadow-sm border border-gray-100">
            {{ rule.icon }}
          </span>
          <div class="flex items-center gap-2">
            <span class="font-bold text-gray-700">{{ rule.name }}</span>
            <span
              v-if="rule.is_system"
              class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-500"
            >
              系统默认
            </span>
          </div>
          <span
            :class="getScoreBadgeClass(rule.value)"
            class="px-3 py-1 rounded-full text-sm font-black border"
          >
            {{ formatScore(rule.value) }}
          </span>
        </div>
        <div class="flex gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            @click="editRule(rule)"
            class="p-2 text-gray-300 hover:text-sky-500 bg-white rounded-lg shadow-sm border border-gray-100 outline-none transition"
            title="编辑规则"
          >
            ✏️
          </button>
          <button
            v-if="!rule.is_system"
            @click="deleteRule(rule)"
            class="p-2 text-gray-300 hover:text-red-500 bg-white rounded-lg shadow-sm border border-gray-100 outline-none transition"
            title="删除规则"
          >
            🗑️
          </button>
          <span
            v-else
            class="p-2 text-slate-300 bg-white rounded-lg shadow-sm border border-gray-100 cursor-not-allowed"
            title="系统默认规则不可删除"
          >
            🔒
          </span>
        </div>
      </div>
    </div>
    <div class="mt-4 text-xs text-gray-400 text-center flex-shrink-0">
      提示：正数分值会在点击学生时产生"喂食"金币效果，负数则是扣分。配置实时生效。
    </div>

    <!-- 编辑规则弹窗 -->
    <EditRuleModal
      v-if="isEditRuleModalOpen"
      :form="editRuleForm"
      @close="closeEditRuleModal"
      @submit="submitEditRule"
    />
  </div>
</template>

<script setup>
import { useScoreRules } from '../../composables/useScoreRules'
import EditRuleModal from '../../components/settings/EditRuleModal.vue'

const {
  ruleFilterType,
  newRule,
  isEditRuleModalOpen,
  editRuleForm,
  filteredRules,
  deleteRule,
  addRule,
  editRule,
  closeEditRuleModal,
  submitEditRule,
} = useScoreRules()

function getFilterButtonClass(type) {
  return ruleFilterType.value === type
    ? type === 'add'
      ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
      : 'bg-red-100 text-red-700 border-red-200'
    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
}

function getScoreBadgeClass(value) {
  return value > 0
    ? 'bg-green-100 text-green-700 border-green-200'
    : 'bg-red-100 text-red-700 border-red-200'
}

function formatScore(value) {
  return value > 0 ? `+${value}` : value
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
