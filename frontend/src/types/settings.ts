// 设置页面类型定义

export interface Tab {
  id: string
  name: string
  icon: string
}

export interface RuleForm {
  name: string
  icon: string
  value: number
}

export interface PetData {
  id: string
  name: string
  folder: string
  has_3d: boolean
  stages: Record<string, StageData>
}

export interface StageData {
  type: '3d' | 'image'
  url: string
  file_name?: string
}

export interface ClassData {
  id: number
  name: string
  theme?: string
  growth_stages?: number[]
  share_code?: string | null
}

export interface StudentData {
  id: number
  name: string
  class_id: number
}

export interface ScoreRule {
  id: number
  name: string
  icon: string
  value: number
  is_system?: boolean
}

export interface Theme {
  id: string
  color: string
}
