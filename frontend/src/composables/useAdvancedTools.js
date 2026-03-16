import { ref } from 'vue'
import { useClassStore } from '../stores/class'
import { PETS } from '../utils/pets'
import api from '../utils/api'
import Dialog from '../utils/dialog'

export function useAdvancedTools() {
  const classStore = useClassStore()
  const copyFromClassId = ref('')
  const isAiReportModalOpen = ref(false)

  async function randomAssignPets() {
    const confirmed = await Dialog.confirm(
      '确定一键随机为班上目前还没开盲盒的学生发送宠物吗？'
    )
    if (!confirmed) return
    try {
      await api.post('/students/random-pets', {
        class_id: classStore.currentClass.id,
        pets: PETS
      })
      await classStore.fetchStudents()
      Dialog.alert('已给没宠物的孩子们完成了派发！')
    } catch (err) {
      Dialog.alert(err.error || '系统派发异常，请稍后再试')
    }
  }

  async function randomAssignGroups() {
    const confirmed = await Dialog.confirm(
      '打乱所有学生目前所属的小组，进行天命重新发配！是否继续？'
    )
    if (!confirmed) return
    try {
      await api.post('/groups/random-assign', {
        class_id: classStore.currentClass.id
      })
      await classStore.fetchGroups()
      await classStore.fetchStudents()
      Dialog.alert('重新乱序列队！分组洗牌完毕🎲')
    } catch (err) {
      Dialog.alert(err.error || '洗牌失败')
    }
  }

  async function resetAllProgress() {
    const confirmed = await Dialog.confirm(
      '🚨 危险提醒：此操作将清空所选班级所有人的现有宠物进度和历史积分累计，恢复如初，通常用于新学期排雷！继续执行？'
    )
    if (!confirmed) return
    try {
      await api.post('/students/reset-all', {
        class_id: classStore.currentClass.id
      })
      await classStore.fetchStudents()
      Dialog.alert('班级全员进度已重置')
    } catch (err) {
      Dialog.alert(err.error || '服务端拒绝了你的重置命令')
    }
  }

  async function copyConfig() {
    if (!copyFromClassId.value) return
    const confirmed = await Dialog.confirm(
      '即将强行覆盖本班的 积分项、商品项配置 为来源班级规则，确定执行？'
    )
    if (!confirmed) return
    try {
      await api.post('/classes/copy-config', {
        from_class_id: copyFromClassId.value,
        to_class_id: classStore.currentClass.id
      })
      await classStore.fetchClasses()
      await classStore.fetchScoreRules()
      Dialog.alert('一键传功复制圆满成功！')
    } catch (err) {
      Dialog.alert(err.error || '无法完成云端配置转移')
    }
  }

  return {
    copyFromClassId,
    isAiReportModalOpen,
    randomAssignPets,
    randomAssignGroups,
    resetAllProgress,
    copyConfig,
  }
}
