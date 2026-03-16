import { ref, computed } from 'vue'
import { useClassStore } from '../stores/class'
import { DEFAULT_RULE_ICON } from '../constants/settings'
import api from '../utils/api'
import Dialog from '../utils/dialog'

export function useScoreRules() {
  const classStore = useClassStore()
  const scoreRules = computed(() => classStore.scoreRules || [])
  const ruleFilterType = ref('add')
  const newRule = ref({ name: '', icon: DEFAULT_RULE_ICON, value: 1 })
  const isEditRuleModalOpen = ref(false)
  const currentEditingRuleId = ref(null)
  const editRuleForm = ref({ name: '', icon: DEFAULT_RULE_ICON, value: 1 })

  const filteredRules = computed(() => {
    if (!scoreRules.value?.length) return []
    if (ruleFilterType.value === 'deduct') {
      return scoreRules.value.filter(rule => Number(rule.value) < 0)
    }
    return scoreRules.value.filter(rule => Number(rule.value) > 0)
  })

  const isValidRuleValue = (value) => Number.isInteger(value) && value !== 0

  async function deleteRule(rule) {
    const confirmed = await Dialog.confirm(`你想删掉 "${rule.name}" 这组规则吗？`)
    if (!confirmed) return
    try {
      await api.delete(`/score-rules/${rule.id}`)
      await classStore.fetchScoreRules()
    } catch (err) {
      Dialog.alert(err.error || '删除失败，请稍后重试')
    }
  }

  async function addRule() {
    const ruleName = (newRule.value.name || '').trim()
    const ruleValue = Number(newRule.value.value)
    if (!ruleName || !isValidRuleValue(ruleValue)) {
      Dialog.alert('规则名称不能为空，分值必须是非0整数')
      return
    }
    try {
      await api.post('/score-rules', {
        class_id: classStore.currentClass.id,
        name: ruleName,
        icon: (newRule.value.icon || DEFAULT_RULE_ICON).trim() || DEFAULT_RULE_ICON,
        value: ruleValue
      })
      await classStore.fetchScoreRules()
      newRule.value = { name: '', icon: DEFAULT_RULE_ICON, value: 1 }
    } catch (err) {
      Dialog.alert(err.error || '添加规则失败')
    }
  }

  function editRule(rule) {
    currentEditingRuleId.value = rule.id
    editRuleForm.value = {
      name: rule.name || '',
      icon: rule.icon || DEFAULT_RULE_ICON,
      value: Number(rule.value)
    }
    isEditRuleModalOpen.value = true
  }

  function closeEditRuleModal() {
    isEditRuleModalOpen.value = false
    currentEditingRuleId.value = null
  }

  async function submitEditRule() {
    const trimmedName = (editRuleForm.value.name || '').trim()
    const trimmedIcon = (editRuleForm.value.icon || '').trim() || DEFAULT_RULE_ICON
    const value = Number(editRuleForm.value.value)

    if (!trimmedName) {
      Dialog.alert('规则名称不能为空')
      return
    }
    if (!isValidRuleValue(value)) {
      Dialog.alert('分值必须是非0整数')
      return
    }
    if (!currentEditingRuleId.value) {
      Dialog.alert('未找到要编辑的规则')
      return
    }

    try {
      await api.put(`/score-rules/${currentEditingRuleId.value}`, {
        name: trimmedName,
        icon: trimmedIcon,
        value
      })
      await classStore.fetchScoreRules()
      closeEditRuleModal()
    } catch (err) {
      Dialog.alert(err.error || '编辑规则失败')
    }
  }

  return {
    scoreRules,
    ruleFilterType,
    newRule,
    isEditRuleModalOpen,
    editRuleForm,
    filteredRules,
    deleteRule,
    addRule,
    editRule,
    closeEditRuleModal,
    submitEditRule,
  }
}
