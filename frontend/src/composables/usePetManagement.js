import { ref, computed, watch, toRaw } from 'vue'
import { useClassStore } from '../stores/class'
import { PETS } from '../utils/pets'
import api from '../utils/api'
import Dialog from '../utils/dialog'

export function usePetManagement() {
  const classStore = useClassStore()
  const petSearchQuery = ref('')
  const selectedPet = ref(null)
  const isPetModalOpen = ref(false)
  const isNewPet = ref(false)
  const backendPets = ref([])
  const isPetsLoading = ref(false)

  const petsSource = computed(() =>
    backendPets.value.length > 0 ? backendPets.value : PETS
  )

  const filteredPets = computed(() => {
    if (!petSearchQuery.value.trim()) return petsSource.value
    const query = petSearchQuery.value.toLowerCase()
    return petsSource.value.filter(pet =>
      pet.name.toLowerCase().includes(query) ||
      pet.id.toLowerCase().includes(query)
    )
  })

  async function loadPetsFromBackend(force = false) {
    if (!force && backendPets.value.length > 0) return
    try {
      isPetsLoading.value = true
      const petsData = await api.get('/pets')
      if (!Array.isArray(petsData)) {
        console.error('API 返回数据格式错误:', petsData)
        backendPets.value = PETS.map(p => ({ ...p, has_3d: p.id === 'white-cat', stages: [] }))
        return
      }
      backendPets.value = petsData.map(pet => ({
        id: pet.id,
        name: pet.name,
        folder: pet.folder,
        has_3d: pet.has_3d,
        stages: pet.stages || []
      }))
    } catch (err) {
      console.error('加载宠物列表失败:', err)
      backendPets.value = PETS.map(p => ({ ...p, has_3d: p.id === 'white-cat', stages: [] }))
    } finally {
      isPetsLoading.value = false
    }
  }

  function openNewPetModal() {
    console.log('打开新增宠物弹窗')
    selectedPet.value = null
    isNewPet.value = true
    isPetModalOpen.value = true
    console.log('isPetModalOpen 设置为:', isPetModalOpen.value)
  }

  async function openEditPetModal(pet) {
    console.log('打开编辑宠物弹窗:', pet.id)
    try {
      const petData = await api.get(`/pets/${pet.id}`)
      console.log('获取到宠物数据:', petData)
      selectedPet.value = petData
      isNewPet.value = false
      isPetModalOpen.value = true
      console.log('isPetModalOpen 设置为:', isPetModalOpen.value)
    } catch (err) {
      console.error('获取宠物详情失败:', err)
      selectedPet.value = pet
      isNewPet.value = false
      isPetModalOpen.value = true
    }
  }

  function closePetModal() {
    isPetModalOpen.value = false
    selectedPet.value = null
  }

  // 上传文件到服务器
  async function uploadFile(file) {
    const formData = new FormData()
    formData.append('file', file)
    const response = await api.post('/pets/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.url
  }

  // 处理阶段数据，上传 blob 文件
  async function processPetStages(stageModels, petId) {
    const processed = {}
    if (!stageModels) return processed
    
    // 获取原始对象，解除 Vue 响应式包装
    const rawStageModels = toRaw(stageModels)
    console.log('处理阶段数据:', rawStageModels)
    
    for (const [stage, data] of Object.entries(rawStageModels)) {
      const rawData = toRaw(data)
      console.log(`检查阶段 ${stage}:`, rawData)
      console.log(`  - url: ${rawData.url}`)
      console.log(`  - file:`, rawData.file)
      
      // 获取原始 file 对象
      const rawFile = rawData.file ? toRaw(rawData.file) : null
      console.log(`  - rawFile:`, rawFile)
      console.log(`  - rawFile instanceof File:`, rawFile instanceof File)
      
      if (rawData.url?.startsWith('blob:') && rawFile && rawFile instanceof File) {
        // 需要上传文件
        try {
          console.log(`上传阶段 ${stage} 的文件:`, rawFile.name)
          const permanentUrl = await uploadFile(rawFile)
          processed[stage] = {
            type: rawData.type,
            url: permanentUrl,
            file_name: rawFile.name
          }
          console.log(`阶段 ${stage} 上传成功:`, permanentUrl)
        } catch (err) {
          console.error('上传文件失败:', err)
          // 保留原始数据
          processed[stage] = rawData
        }
      } else {
        // 已经是永久链接
        processed[stage] = rawData
      }
    }
    return processed
  }

  async function savePet(petData) {
    try {
      // 先处理阶段数据，上传文件
      const processedStages = await processPetStages(petData.stageModels, petData.id)
      
      const payload = {
        id: petData.id,
        name: petData.name,
        folder: petData.folder,
        has_3d: petData.has3D,
        stages: processedStages
      }
      
      if (isNewPet.value) {
        await api.post('/pets', payload)
        Dialog.alert('宠物创建成功！')
      } else {
        await api.put(`/pets/${petData.id}`, payload)
        Dialog.alert('宠物信息已保存！')
      }
      await loadPetsFromBackend(true)
      closePetModal()
    } catch (err) {
      console.error('保存宠物失败:', err)
      let errorMsg = '保存失败'
      if (err.response) {
        errorMsg = err.response.data?.error || `服务器错误 (${err.response.status})`
      } else if (err.request) {
        errorMsg = '无法连接到服务器，请检查网络'
      } else {
        errorMsg = err.message || '未知错误'
      }
      Dialog.alert('保存失败: ' + errorMsg)
    }
  }

  return {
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
  }
}
