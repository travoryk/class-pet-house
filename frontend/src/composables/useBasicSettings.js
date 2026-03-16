import { ref, computed, watch } from 'vue'
import { useClassStore } from '../stores/class'
import { DEFAULT_GROWTH_STAGES, TRUTHY_VALUES } from '../constants/settings'
import { useTheme } from './useTheme'
import api from '../utils/api'
import Dialog from '../utils/dialog'

export function useBasicSettings() {
  const classStore = useClassStore()
  const { setTheme } = useTheme()
  const currentTheme = ref('pink')
  const growthStagesText = ref('')

  const isParentShareEnabled = TRUTHY_VALUES.includes(
    String(import.meta.env.VITE_ENABLE_PARENT_SHARE_VIEW || 'false').toLowerCase()
  )

  const shareLink = computed(() => {
    if (typeof window === 'undefined') return ''
    return classStore.currentClass?.share_code
      ? `${window.location.origin}/share/${classStore.currentClass.share_code}`
      : ''
  })

  watch(() => classStore.currentClass?.id, (classId) => {
    if (!classId) return
    currentTheme.value = classStore.currentClass.theme || 'pink'
    growthStagesText.value = (classStore.currentClass.growth_stages || DEFAULT_GROWTH_STAGES).join(',')
  }, { immediate: true })

  async function saveSettings() {
    try {
      const updateData = { theme: currentTheme.value }
      if (growthStagesText.value) {
        const stages = growthStagesText.value
          .split(',')
          .map(s => parseInt(s.trim()))
          .filter(n => !isNaN(n))
        if (stages.length >= 2) updateData.growth_stages = stages
      }
      await api.put(`/classes/${classStore.currentClass.id}`, updateData)
      await classStore.fetchClasses()
      Dialog.alert('基础配置保存成功！刷新或返回前台即可生效。')
    } catch (err) {
      Dialog.alert(err.error || '保存遇到网络故障')
    }
  }

  async function generateShare() {
    try {
      const res = await api.post(`/classes/${classStore.currentClass.id}/generate-share`)
      if (classStore.currentClass) {
        classStore.currentClass.share_code = res.share_code
      }
      await classStore.fetchClasses()
      Dialog.alert('已生成全新的纯净分享链接！')
    } catch (err) {
      Dialog.alert(err.error || '生成失败')
    }
  }

  async function disableShare() {
    const confirmed = await Dialog.confirm(
      '停用后，之前发给家长的所有链接都会立即失效。确定停用此班级的分享吗？'
    )
    if (!confirmed) return
    try {
      await api.post(`/classes/${classStore.currentClass.id}/disable-share`)
      if (classStore.currentClass) {
        classStore.currentClass.share_code = null
      }
      await classStore.fetchClasses()
      Dialog.alert('班级纯净分享已立刻关闭访问权限！')
    } catch (err) {
      Dialog.alert(err.error || '关闭失败')
    }
  }

  async function copyShareLink() {
    if (!shareLink.value) return
    try {
      await navigator.clipboard.writeText(shareLink.value)
      Dialog.alert('✅ 分享链接已复制到剪贴板！快去发给家长群吧。')
    } catch (err) {
      Dialog.alert('复制失败，请手动全选文本框内容复制。')
    }
  }

  return {
    currentTheme,
    growthStagesText,
    isParentShareEnabled,
    shareLink,
    setTheme,
    saveSettings,
    generateShare,
    disableShare,
    copyShareLink,
  }
}
