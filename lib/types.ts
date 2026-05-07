export interface Task {
  id: string
  title: string
  description: string | null
  start_time: string
  duration_minutes: number
  status: 'pending' | 'completed' | 'missed'
  credits: number
  color: string
  created_at: string
  updated_at: string
}

export interface CreditHistory {
  id: string
  task_id: string | null
  credits: number
  reason: string
  created_at: string
}

export interface Settings {
  id: string
  total_credits: number
  created_at: string
  updated_at: string
}

export type ViewMode = 'day' | 'week' | 'month'

export const TASK_COLORS = [
  { name: 'Azul', value: '#3b82f6' },
  { name: 'Verde', value: '#22c55e' },
  { name: 'Amarelo', value: '#eab308' },
  { name: 'Laranja', value: '#f97316' },
  { name: 'Vermelho', value: '#ef4444' },
  { name: 'Rosa', value: '#ec4899' },
  { name: 'Roxo', value: '#a855f7' },
  { name: 'Ciano', value: '#06b6d4' },
]
