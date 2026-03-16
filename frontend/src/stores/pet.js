import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../utils/api'

export const usePetStore = defineStore('pet', () => {
  // State
  const pets = ref([])
  const isLoading = ref(false)
  const lastFetchTime = ref(0)

  // Getters
  const activePets = computed(() => pets.value.filter(p => p.is_active !== false))
  
  const getPetById = computed(() => (id) => {
    return pets.value.find(p => p.id === id)
  })

  // Actions
  async function fetchPets(force = false) {
    // 缓存5分钟
    const now = Date.now()
    if (!force && pets.value.length > 0 && (now - lastFetchTime.value) < 5 * 60 * 1000) {
      return pets.value
    }
    
    try {
      isLoading.value = true
      const petsData = await api.get('/pets')
      if (Array.isArray(petsData)) {
        pets.value = petsData.map(pet => ({
          id: pet.id,
          name: pet.name,
          folder: pet.folder,
          has_3d: pet.has_3d,
          is_active: pet.is_active,
          stages: pet.stages || []
        }))
        lastFetchTime.value = now
      }
    } catch (err) {
      console.error('获取宠物列表失败:', err)
    } finally {
      isLoading.value = false
    }
    return pets.value
  }

  // 获取宠物图片URL（用于img标签）
  function getPetImageUrl(petId, stage = 0) {
    const pet = pets.value.find(p => p.id === petId)
    if (!pet) return '/favicon.png'
    
    // 优先使用数据库中保存的阶段图片
    const stageData = pet.stages?.find(s => s.stage === stage + 1)
    if (stageData?.url) {
      // 如果是 GLB 3D 模型，返回默认图片（因为img标签无法显示GLB）
      if (stageData.type === '3d' || stageData.url.endsWith('.glb')) {
        return '/favicon.png'
      }
      return stageData.url
    }
    
    // 使用文件夹路径构造默认图片路径
    if (pet.folder) {
      return `/pets/${pet.folder}/stage-${stage}.png`
    }
    
    return '/favicon.png'
  }

  // 获取宠物3D模型URL（用于PetModel3D组件）
  // 优先返回指定阶段的模型，如果没有则返回第一个可用的3D模型
  function getPetModelUrl(petId, stage = 0) {
    const pet = pets.value.find(p => p.id === petId)
    if (!pet) return null
    
    // 首先查找指定阶段的3D模型
    const stageData = pet.stages?.find(s => s.stage === stage + 1)
    if (stageData?.url && (stageData.type === '3d' || stageData.url.endsWith('.glb'))) {
      return stageData.url
    }
    
    // 如果没有指定阶段的模型，查找第一个可用的3D模型
    const any3DStage = pet.stages?.find(s => s.type === '3d' || s.url?.endsWith('.glb'))
    if (any3DStage?.url) {
      return any3DStage.url
    }
    
    return null
  }

  // 判断宠物是否有3D模型
  function has3DModel(petId, stage = 0) {
    const pet = pets.value.find(p => p.id === petId)
    if (!pet) return false
    
    // 检查指定阶段或任何阶段是否有3D模型
    const stageData = pet.stages?.find(s => s.stage === stage + 1)
    if (stageData?.type === '3d' || stageData?.url?.endsWith('.glb')) {
      return true
    }
    
    // 检查是否有任何3D模型
    return pet.stages?.some(s => s.type === '3d' || s.url?.endsWith('.glb')) || false
  }

  return {
    pets,
    isLoading,
    activePets,
    getPetById,
    fetchPets,
    getPetImageUrl,
    getPetModelUrl,
    has3DModel
  }
})
