<template>
  <div
    class="fixed inset-0 z-[1100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
    @click.self="handleClose"
  >
    <div class="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 p-5">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-lg font-bold text-slate-800">编辑积分规则</h4>
        <button
          @click="handleClose"
          class="w-8 h-8 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
        >
          ✕
        </button>
      </div>

      <div class="space-y-3">
        <div>
          <label class="block text-xs text-slate-500 mb-1">规则名称</label>
          <input
            v-model="localForm.name"
            type="text"
            class="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-accent bg-white"
          />
        </div>
        <div>
          <label class="block text-xs text-slate-500 mb-1">图标（Emoji）</label>
          <input
            v-model="localForm.icon"
            type="text"
            class="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-accent bg-white"
          />
        </div>
        <div>
          <label class="block text-xs text-slate-500 mb-1">分值（不能为0）</label>
          <input
            v-model.number="localForm.value"
            type="number"
            class="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-accent bg-white"
          />
        </div>
      </div>

      <div class="mt-5 flex gap-2 justify-end">
        <button
          @click="handleClose"
          class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
        >
          取消
        </button>
        <button
          @click="handleSubmit"
          class="px-4 py-2 rounded-xl bg-accent text-white hover:bg-accent-hover"
        >
          保存
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  form: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'submit'])

const localForm = ref({ ...props.form })

watch(() => props.form, (newForm) => {
  localForm.value = { ...newForm }
}, { deep: true })

function handleClose() {
  emit('close')
}

function handleSubmit() {
  emit('submit')
}
</script>
