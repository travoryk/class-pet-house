<template>
  <div class="fixed inset-0 bg-black/30 z-[1000] flex items-center justify-center p-4" @click.self="$emit('close')">
    <div class="bg-white rounded-2xl shadow-xl w-full max-w-md p-5 max-h-[80vh] overflow-y-auto">
      <h3 class="text-center font-bold text-gray-700 mb-1">🏅 {{ student.name }} 的徽章墙</h3>
      <p class="text-center text-xs text-gray-400 mb-4">
        共 {{ badges.length }} 枚徽章
      </p>

      <div v-if="badges.length" class="grid grid-cols-4 gap-3">
        <div v-for="(badge, i) in badges" :key="i"
          class="flex flex-col items-center p-2 rounded-xl bg-yellow-50 border border-yellow-200">
          <PetModel3D v-if="badge.pet_type === 'white-cat'" model-url="/models/galaxy-s22-ultra-burgundy-viewer.glb" class="w-12 h-12" />
          <img v-else :src="getBadgeImage(badge)" class="w-12 h-12 object-contain" />
          <span class="text-xs text-gray-600 mt-1">{{ getPetName(badge.pet_type) }}</span>
          <span v-if="badge.pet_name" class="text-xs text-gray-400">{{ badge.pet_name }}</span>
        </div>
      </div>

      <div v-else class="text-center py-10 text-gray-400">
        <p class="text-3xl mb-2">🥚</p>
        <p class="text-sm">还没有徽章，继续加油！</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useEscClose } from '../composables/useEscClose'
import { usePetStore } from '../stores/pet'
import PetModel3D from './PetModel3D.vue'

const props = defineProps({ student: Object })
const emit = defineEmits(['close'])
useEscClose(emit)

const petStore = usePetStore()

// 组件挂载时获取宠物数据
onMounted(() => {
  petStore.fetchPets()
})

const petImageUrl = computed(() => {
  if (!props.student || !props.student.pet_type) return ''
  const pet = petStore.getPetById(props.student.pet_type)
  return pet ? petStore.getPetImageUrl(pet.id, 9) : ''
})

const badges = computed(() => props.student.badges || [])

function getPetName(petType) {
  const pet = petStore.getPetById(petType)
  return pet ? pet.name : '未知'
}

function getBadgeImage(badge) {
  const pet = petStore.getPetById(badge.pet_type)
  if (!pet) return ''
  return petStore.getPetImageUrl(pet.id, 9)
}
</script>
