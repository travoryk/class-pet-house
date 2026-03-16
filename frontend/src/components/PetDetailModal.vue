<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        @click.self="close">
        <Transition name="scale">
          <div v-if="modelValue" class="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <!-- 头部 -->
            <div class="flex items-center justify-between p-5 border-b border-gray-100 bg-gradient-to-r from-sky-50 to-white">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center text-xl">🐾</div>
                <div>
                  <h3 class="text-lg font-bold text-gray-800">宠物详情编辑</h3>
                  <p class="text-xs text-gray-500">{{ isNew ? '添加新宠物' : '编辑现有宠物信息' }}</p>
                </div>
              </div>
              <button @click="close" class="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition">
                <span class="text-gray-400 text-xl">&times;</span>
              </button>
            </div>

            <!-- 内容区 -->
            <div class="flex-1 overflow-y-auto p-5">
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- 左侧：基本信息 -->
                <div class="space-y-4">
                  <h4 class="font-bold text-gray-700 flex items-center gap-2">
                    <span class="w-1 h-4 bg-sky-400 rounded-full"></span>
                    基本信息
                  </h4>
                  
                  <div class="space-y-3">
                    <div>
                      <label class="block text-sm font-medium text-gray-600 mb-1">宠物名称</label>
                      <input v-model="form.name" type="text" placeholder="例如：白猫"
                        class="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-sky-400 bg-gray-50 focus:bg-white transition" />
                    </div>

                    <div v-if="isNew">
                      <label class="block text-sm font-medium text-gray-600 mb-1">宠物ID</label>
                      <input v-model="form.id" type="text" placeholder="例如：white-cat"
                        class="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-sky-400 bg-gray-50 focus:bg-white transition" />
                      <p class="text-xs text-gray-400 mt-1">唯一标识，创建后不可修改</p>
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-gray-600 mb-1">文件夹名称</label>
                      <input v-model="form.folder" type="text" placeholder="例如：白猫十阶段图片"
                        class="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-sky-400 bg-gray-50 focus:bg-white transition" />
                    </div>

                    <div class="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                      <span class="text-sm font-medium text-gray-600">3D模型支持</span>
                      <label class="flex items-center gap-2 cursor-pointer">
                        <input v-model="form.has3D" type="checkbox" class="w-4 h-4 rounded border-gray-300 text-sky-500 focus:ring-sky-400" />
                        <span class="text-sm text-gray-700">启用3D模型展示</span>
                      </label>
                    </div>
                  </div>

                  <!-- 预览区 -->
                  <div class="mt-4 p-4 bg-gradient-to-br from-sky-50 to-purple-50 rounded-xl border border-sky-100">
                    <h5 class="text-sm font-medium text-gray-600 mb-2">预览 (第1阶段)</h5>
                    <div class="w-32 h-32 mx-auto bg-white rounded-xl shadow-sm flex items-center justify-center overflow-hidden">
                      <PetModel3D v-if="previewModelUrl" :model-url="previewModelUrl" class="w-full h-full" />
                      <img v-else-if="previewImage" :src="previewImage" class="w-full h-full object-contain" />
                      <span v-else class="text-4xl">🐾</span>
                    </div>
                  </div>
                </div>

                <!-- 右侧：阶段模型管理 -->
                <div class="space-y-4">
                  <h4 class="font-bold text-gray-700 flex items-center gap-2">
                    <span class="w-1 h-4 bg-purple-400 rounded-full"></span>
                    成长阶段模型
                  </h4>
                  
                  <div class="grid grid-cols-5 gap-2">
                    <div v-for="stage in 10" :key="stage" 
                      class="aspect-square rounded-xl border-2 border-dashed border-gray-200 hover:border-sky-300 hover:bg-sky-50 transition cursor-pointer flex flex-col items-center justify-center relative overflow-hidden group"
                      @click="selectStage(stage)">
                      <span class="text-xs font-bold text-gray-400">{{ stage }}阶</span>
                      <div v-if="stageModels[stage]" class="absolute inset-0 bg-white">
                        <PetModel3D v-if="stageModels[stage].type === '3d'" :model-url="stageModels[stage].url" class="w-full h-full" />
                        <img v-else :src="stageModels[stage].url" class="w-full h-full object-contain" />
                      </div>
                      <div class="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <span class="text-white text-xs">{{ stageModels[stage] ? '更换' : '添加' }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- 当前选中阶段详情 -->
                  <div v-if="selectedStage" class="p-4 bg-gray-50 rounded-xl">
                    <div class="flex items-center justify-between mb-3">
                      <h5 class="font-medium text-gray-700">第 {{ selectedStage }} 阶段</h5>
                      <button v-if="stageModels[selectedStage]" @click="removeStageModel(selectedStage)"
                        class="text-xs text-red-500 hover:text-red-600">删除</button>
                    </div>
                    
                    <div class="space-y-3">
                      <div class="flex gap-2">
                        <button @click="stageType = 'image'" 
                          class="flex-1 py-2 rounded-lg text-sm font-medium transition"
                          :class="stageType === 'image' ? 'bg-sky-100 text-sky-700' : 'bg-white text-gray-600 border'">
                          图片
                        </button>
                        <button @click="stageType = '3d'"
                          class="flex-1 py-2 rounded-lg text-sm font-medium transition"
                          :class="stageType === '3d' ? 'bg-purple-100 text-purple-700' : 'bg-white text-gray-600 border'">
                          3D模型
                        </button>
                      </div>
                      
                      <div v-if="stageType === 'image'" class="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:border-sky-400 transition cursor-pointer"
                        @click="triggerFileInput(selectedStage)">
                        <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="handleImageUpload" />
                        <span class="text-gray-400 text-sm">点击上传图片 (webp/png/jpg)</span>
                      </div>
                      
                      <div v-else class="space-y-2">
                        <input v-model="stage3DUrl" type="text" placeholder="输入GLB模型URL或路径"
                          class="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
                        <div class="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:border-purple-400 transition cursor-pointer"
                          @click="triggerGLBInput(selectedStage)">
                          <input ref="glbInput" type="file" accept=".glb" class="hidden" @change="handleGLBUpload" />
                          <span class="text-gray-400 text-sm">或点击上传GLB文件</span>
                        </div>
                      </div>

                      <button v-if="(stageType === 'image' && tempImage) || (stageType === '3d' && stage3DUrl)" 
                        @click="saveStageModel"
                        class="w-full py-2 bg-sky-500 text-white rounded-lg text-sm font-medium hover:bg-sky-600 transition">
                        保存
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 底部按钮 -->
            <div class="flex justify-end gap-3 p-5 border-t border-gray-100 bg-gray-50">
              <button @click="close" class="px-5 py-2.5 rounded-xl text-gray-600 hover:bg-gray-100 transition font-medium">
                取消
              </button>
              <button @click="save" class="px-5 py-2.5 rounded-xl bg-sky-500 text-white hover:bg-sky-600 transition font-medium shadow-sm">
                {{ isNew ? '创建宠物' : '保存修改' }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, toRaw } from 'vue'
import PetModel3D from './PetModel3D.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  pet: {
    type: Object,
    default: null
  },
  isNew: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'save'])

// 表单数据
const form = ref({
  id: '',
  name: '',
  folder: '',
  has3D: false
})

// 阶段模型数据
const stageModels = ref({})
const selectedStage = ref(null)
const stageType = ref('image')
const stage3DUrl = ref('')
const stage3DFile = ref(null)  // 保存3D文件对象
const tempImage = ref(null)
const model3DUrl = ref('')

// 文件输入引用
const fileInput = ref(null)
const glbInput = ref(null)

// 预览图片或模型URL - 显示第一个可用的图片或正在上传的临时文件
const previewImage = computed(() => {
  // 优先显示正在上传的临时图片
  if (stageType.value === 'image' && tempImage.value) {
    return tempImage.value.url
  }
  // 优先显示第1阶段
  if (stageModels.value[1]?.type === 'image') {
    return stageModels.value[1].url
  }
  return null
})

// 预览3D模型URL - 显示第一个可用的3D模型或正在上传的临时文件
const previewModelUrl = computed(() => {
  // 优先显示正在上传的临时3D文件
  if (stageType.value === '3d' && stage3DUrl.value) {
    return stage3DUrl.value
  }
  // 优先显示第1阶段
  if (stageModels.value[1]?.type === '3d') {
    return stageModels.value[1].url
  }
  // 如果没有第1阶段，查找其他阶段的3D模型
  for (let i = 2; i <= 10; i++) {
    if (stageModels.value[i]?.type === '3d') {
      return stageModels.value[i].url
    }
  }
  return ''
})

// 直接从 props 初始化数据
watch(() => props.pet, (newPet) => {
  if (!newPet) {
    if (props.isNew) {
      form.value = { id: '', name: '', folder: '', has3D: false }
      stageModels.value = {}
      model3DUrl.value = ''
    }
    return
  }
  
  // 直接使用 props.pet
  const pet = newPet
  const isWhiteCat = pet.id === 'white-cat'
  const defaultModelUrl = '/models/galaxy-s22-ultra-burgundy-viewer.glb'
  
  console.log('初始化宠物数据:', pet)
  
  // 设置表单
  form.value = {
    id: pet.id || '',
    name: pet.name || '',
    folder: pet.folder || '',
    has3D: pet.has_3d || isWhiteCat || false
  }
  
  // 处理阶段数据
  const petStages = pet.stages || pet.stageModels || []
  if (Array.isArray(petStages) && petStages.length > 0) {
    // 数组格式
    const stages = {}
    for (const s of petStages) {
      if (s.stage) {
        stages[s.stage] = { type: s.type, url: s.url, file_name: s.file_name }
      }
    }
    stageModels.value = stages
  } else if (typeof petStages === 'object' && Object.keys(petStages).length > 0) {
    // 对象格式
    stageModels.value = { ...petStages }
  } else if (isWhiteCat) {
    // 白猫默认
    stageModels.value = { 1: { type: '3d', url: defaultModelUrl } }
  } else {
    stageModels.value = {}
  }
  
  model3DUrl.value = stageModels.value[1]?.url || ''
}, { immediate: true, deep: true })

// 选择阶段
const selectStage = (stage) => {
  selectedStage.value = stage
  stageType.value = stageModels.value[stage]?.type || 'image'
  stage3DUrl.value = stageModels.value[stage]?.type === '3d' ? stageModels.value[stage].url : ''
  tempImage.value = null
}

// 触发文件选择
const triggerFileInput = (stage) => {
  selectedStage.value = stage
  fileInput.value?.click()
}

const triggerGLBInput = (stage) => {
  selectedStage.value = stage
  glbInput.value?.click()
}

// 处理图片上传
const handleImageUpload = (e) => {
  const file = e.target.files[0]
  if (file) {
    const url = URL.createObjectURL(file)
    tempImage.value = { file, url }
  }
}

// 处理GLB上传
const handleGLBUpload = (e) => {
  const file = e.target.files[0]
  if (file) {
    const url = URL.createObjectURL(file)
    stage3DUrl.value = url
    stage3DFile.value = file  // 保存文件对象
  }
}

// 保存阶段模型
const saveStageModel = () => {
  if (!selectedStage.value) return

  if (stageType.value === 'image' && tempImage.value) {
    stageModels.value[selectedStage.value] = {
      type: 'image',
      url: tempImage.value.url,
      file: tempImage.value.file
    }
  } else if (stageType.value === '3d' && stage3DUrl.value) {
    stageModels.value[selectedStage.value] = {
      type: '3d',
      url: stage3DUrl.value,
      file: stage3DFile.value  // 保存文件对象
    }
  }

  tempImage.value = null
  stage3DUrl.value = ''
  stage3DFile.value = null
}

// 删除阶段模型
const removeStageModel = (stage) => {
  delete stageModels.value[stage]
}

// 关闭弹窗
const close = () => {
  emit('update:modelValue', false)
  selectedStage.value = null
  tempImage.value = null
}

// 保存
const save = () => {
  console.log('保存时的 props.pet:', props.pet)
  
  // 直接使用 props.pet 的 ID
  const petId = props.pet?.id || form.value.id
  
  console.log('最终使用的宠物ID:', petId)
  
  const data = {
    ...form.value,
    id: petId,
    stageModels: stageModels.value
  }
  console.log('弹窗保存数据:', data)
  emit('save', data)
  close()
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.scale-enter-active,
.scale-leave-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.scale-enter-from,
.scale-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
