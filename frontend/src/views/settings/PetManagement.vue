<template>
  <div class="bg-white rounded-2xl p-6 shadow-sm animation-fade-in flex flex-col min-h-[400px]">
    <div class="flex flex-col sm:flex-row justify-between sm:items-center border-b pb-4 mb-4 gap-4 flex-shrink-0">
      <h3 class="text-lg font-bold text-gray-800">宠物管理</h3>
      <button
        @click="openNewPetModal"
        class="px-4 py-2 bg-accent text-white font-medium rounded-lg hover:bg-accent-hover transition"
      >
        ➕ 新增宠物
      </button>
    </div>

    <div class="flex gap-2 mb-4 flex-shrink-0">
      <input
        v-model="petSearchQuery"
        type="text"
        placeholder="搜索宠物名称或ID..."
        class="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-accent bg-gray-50 focus:bg-white transition"
      />
    </div>

    <div class="flex-1 space-y-2 pr-2">
      <div
        v-if="isPetsLoading"
        class="text-center py-10 text-gray-400"
      >
        加载中...
      </div>
      <div
        v-else-if="filteredPets.length === 0"
        class="text-center py-10 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl"
      >
        暂无宠物
      </div>
      <div
        v-for="pet in filteredPets"
        :key="pet.id"
        class="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 hover:bg-sky-50 transition border border-transparent hover:border-sky-100 group"
      >
        <div class="flex items-center gap-4">
          <img
            v-if="pet.folder"
            :src="`/pets/${pet.folder}/stage-0.png`"
            class="w-12 h-12 rounded-lg object-cover"
            :alt="pet.name"
            @error="$event.target.style.display='none'"
          />
          <div>
            <span class="font-bold text-gray-700">{{ pet.name }}</span>
            <span class="text-xs text-gray-400 ml-2">{{ pet.id }}</span>
          </div>
          <span
            v-if="pet.has_3d"
            class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-600"
          >
            3D
          </span>
        </div>
        <div class="flex gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            @click="openEditPetModal(pet)"
            class="p-2 text-gray-400 hover:text-sky-500 bg-white rounded-lg shadow-sm border border-gray-100 outline-none transition"
            title="编辑宠物"
          >
            ✏️
          </button>
        </div>
      </div>
    </div>

    <!-- 宠物详情弹窗 -->
    <PetDetailModal
      v-model="isPetModalOpen"
      :pet="selectedPet"
      :is-new="isNewPet"
      @save="savePet"
    />
    
    <!-- 调试信息 -->
    <div class="fixed bottom-4 right-4 bg-yellow-100 p-4 rounded-lg shadow-lg z-[9999]">
      <p>isPetModalOpen: {{ isPetModalOpen }}</p>
      <p>selectedPet: {{ selectedPet?.id }}</p>
      <p>isNewPet: {{ isNewPet }}</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted, watch } from 'vue'
import { usePetManagement } from '../../composables/usePetManagement'
import PetDetailModal from '../../components/PetDetailModal.vue'

const {
  petSearchQuery,
  selectedPet,
  isPetModalOpen,
  isNewPet,
  isPetsLoading,
  filteredPets,
  loadPetsFromBackend,
  openNewPetModal,
  openEditPetModal,
  closePetModal,
  savePet,
} = usePetManagement()

// 调试：监听弹窗状态变化
watch(isPetModalOpen, (newVal) => {
  console.log('isPetModalOpen changed:', newVal)
})

onMounted(() => {
  loadPetsFromBackend()
})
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
