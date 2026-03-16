import { ref } from 'vue'
import { useClassStore } from '../stores/class'
import api from '../utils/api'
import Dialog from '../utils/dialog'

export function useClassManagement() {
  const classStore = useClassStore()
  const newClassName = ref('')

  async function createClass() {
    if (!newClassName.value.trim()) return
    try {
      const created = await api.post('/classes', { name: newClassName.value.trim() })
      newClassName.value = ''
      await classStore.fetchClasses()
      const target = classStore.classes.find(c => c.id === created.id)
      if (target) {
        await classStore.switchClass(target)
      }
      Dialog.alert('新班级已创建')
    } catch (err) {
      Dialog.alert(err.error || '创建班级失败')
    }
  }

  async function renameClass(classItem) {
    const name = await Dialog.prompt('修改班级名称', classItem.name)
    if (!name || name === classItem.name) return
    try {
      await api.put(`/classes/${classItem.id}`, { name })
      await classStore.fetchClasses()
      if (classStore.currentClass?.id === classItem.id) {
        const current = classStore.classes.find(c => c.id === classItem.id)
        if (current) classStore.currentClass = current
      }
      Dialog.alert('班级名称已更新')
    } catch (err) {
      Dialog.alert(err.error || '修改班级名称失败')
    }
  }

  async function switchClass(classItem) {
    try {
      await classStore.switchClass(classItem)
    } catch (err) {
      Dialog.alert(err.error || '切换班级失败')
    }
  }

  return {
    newClassName,
    createClass,
    renameClass,
    switchClass,
  }
}
