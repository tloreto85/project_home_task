export interface Task {
  id: string
  title: string
  description: string | null
  start_time: string
  duration_minutes: number
  status: 'pending' | 'completed' | 'late' | 'missed'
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

export interface CreditConsolidation {
  id: string
  period_type: 'daily' | 'weekly'
  period_date: string
  credits_earned: number
  credits_lost: number
  total_credits: number
  tasks_completed: number
  tasks_missed: number
  performance_rating: PerformanceRating | null
  created_at: string
}

export type PerformanceRating = 'excellent' | 'good' | 'average' | 'low' | 'poor'

export type ViewMode = 'day' | 'week' | 'month'

// Constantes do sistema de créditos
export const CREDIT_CONFIG = {
  MAX_DAILY_CREDITS: 100,
  WEEKLY_GOAL_HIGH: 600,
  WEEKLY_GOAL_LOW: 500,
  MAX_WEEKLY_CREDITS: 700, // 100 * 7 dias
}

export function getPerformanceRating(weeklyCredits: number): PerformanceRating {
  if (weeklyCredits >= 600) return 'excellent'
  if (weeklyCredits >= 500) return 'good'
  if (weeklyCredits >= 400) return 'average'
  if (weeklyCredits >= 300) return 'low'
  return 'poor'
}

export function getPerformanceLabel(rating: PerformanceRating): string {
  const labels: Record<PerformanceRating, string> = {
    excellent: 'Excelente',
    good: 'Bom',
    average: 'Regular',
    low: 'Baixo',
    poor: 'Precisa Melhorar',
  }
  return labels[rating]
}

export function getPerformanceColor(rating: PerformanceRating): string {
  const colors: Record<PerformanceRating, string> = {
    excellent: 'text-green-600 bg-green-50',
    good: 'text-blue-600 bg-blue-50',
    average: 'text-amber-600 bg-amber-50',
    low: 'text-orange-600 bg-orange-50',
    poor: 'text-red-600 bg-red-50',
  }
  return colors[rating]
}

// Labels e configurações de status
export const TASK_STATUS_CONFIG = {
  pending: {
    label: 'Pendente',
    creditMultiplier: 0, // Não afeta créditos
    color: 'text-gray-600 bg-gray-50',
  },
  completed: {
    label: 'Concluída no Prazo',
    creditMultiplier: 1, // Ganha créditos completos
    color: 'text-green-600 bg-green-50',
  },
  late: {
    label: 'Fora do Prazo',
    creditMultiplier: -0.5, // Perde metade dos créditos
    color: 'text-amber-600 bg-amber-50',
  },
  missed: {
    label: 'Perdida',
    creditMultiplier: -1, // Perde créditos completos
    color: 'text-red-600 bg-red-50',
  },
} as const

export type TaskStatus = keyof typeof TASK_STATUS_CONFIG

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
