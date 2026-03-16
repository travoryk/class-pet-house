import { ref } from 'vue'
import { useClassStore } from '../stores/class'
import api from '../utils/api'
import Dialog from '../utils/dialog'

export function useStudentManagement() {
  const classStore = useClassStore()
  const newStudentName = ref('')
  const isBatchAddModalOpen = ref(false)

  async function addStudent() {
    const trimmedName = newStudentName.value.trim()
    if (!trimmedName) return
    if (classStore.students.some(s => s.name === trimmedName)) {
      Dialog.alert('该班级已有同名学生')
      return
    }
    try {
      await api.post('/students', {
        class_id: classStore.currentClass.id,
        name: trimmedName
      })
      newStudentName.value = ''
      await classStore.fetchStudents()
    } catch (err) {
      Dialog.alert(err.error || '添加失败')
    }
  }

  async function editStudent(student) {
    const name = await Dialog.prompt('修改学生姓名', student.name)
    const trimmedName = (name || '').trim()
    if (!trimmedName || trimmedName === student.name) return
    if (classStore.students.some(s => s.id !== student.id && s.name === trimmedName)) {
      Dialog.alert('该班级已有同名学生')
      return
    }
    try {
      await api.put(`/students/${student.id}`, { name: trimmedName })
      await classStore.fetchStudents()
    } catch (err) {
      Dialog.alert(err.error || '修改失败')
    }
  }

  async function deleteStudent(student) {
    const confirmed = await Dialog.confirm(
      `确定要在名单中彻底除名 "${student.name}" 吗？该学生的所有历史积分数据将被抹去。`
    )
    if (!confirmed) return
    try {
      await api.delete(`/students/${student.id}`)
      await classStore.fetchStudents()
    } catch (err) {
      Dialog.alert(err.error || '删除失败')
    }
  }

  return {
    newStudentName,
    isBatchAddModalOpen,
    addStudent,
    editStudent,
    deleteStudent,
  }
}
