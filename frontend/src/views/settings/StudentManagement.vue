<template>
  <div class="bg-white rounded-2xl p-6 shadow-sm animation-fade-in flex flex-col min-h-[400px]">
    <div class="flex flex-col sm:flex-row justify-between sm:items-center border-b pb-4 mb-4 gap-4 flex-shrink-0">
      <h3 class="text-lg font-bold text-gray-800">学生名单管理</h3>
      <button
        @click="isBatchAddModalOpen = true"
        class="px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition"
      >
        批量导入学生
      </button>
    </div>

    <div class="flex gap-2 mb-4 flex-shrink-0">
      <input
        v-model="newStudentName"
        type="text"
        placeholder="输入新学生姓名并回车..."
        @keyup.enter="addStudent"
        class="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-accent bg-gray-50 focus:bg-white transition"
      />
      <button
        @click="addStudent"
        class="px-4 sm:px-6 py-2.5 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition whitespace-nowrap shrink-0"
      >
        添加
      </button>
    </div>

    <div class="flex-1 space-y-2 pr-2">
      <div
        v-if="classStore.students.length === 0"
        class="text-center py-10 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl"
      >
        暂无学生，请在上方输入姓名添加
      </div>
      <div
        v-for="student in classStore.students"
        :key="student.id"
        class="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 hover:bg-sky-50 transition border border-transparent hover:border-sky-100 group"
      >
        <span class="font-medium text-gray-700 pl-2 select-all">{{ student.name }}</span>
        <div class="flex gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            @click="editStudent(student)"
            class="p-2 text-gray-400 hover:text-sky-500 bg-white rounded-lg shadow-sm border border-gray-100 outline-none transition"
            title="修改名字"
          >
            ✏️
          </button>
          <button
            @click="deleteStudent(student)"
            class="p-2 text-gray-400 hover:text-red-500 bg-white rounded-lg shadow-sm border border-gray-100 outline-none transition"
            title="删除学生"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
    <div class="mt-4 text-xs text-gray-400 text-center flex-shrink-0">
      此页面的添加、修改和删除操作都会自动实时保存生效。
    </div>

    <BatchAddModal
      v-if="isBatchAddModalOpen"
      @close="isBatchAddModalOpen = false"
      @added="isBatchAddModalOpen = false"
    />
  </div>
</template>

<script setup>
import { useClassStore } from '../../stores/class'
import { useStudentManagement } from '../../composables/useStudentManagement'
import BatchAddModal from '../../components/BatchAddModal.vue'

const classStore = useClassStore()
const { newStudentName, isBatchAddModalOpen, addStudent, editStudent, deleteStudent } = useStudentManagement()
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
