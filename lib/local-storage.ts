import type { Task, Settings, CreditHistory, CreditConsolidation } from '@/lib/types'

// Chaves usadas para persistir os dados no navegador
const KEYS = {
  tasks: 'quadro-tarefas:tasks',
  settings: 'quadro-tarefas:settings',
  creditHistory: 'quadro-tarefas:credit_history',
  consolidations: 'quadro-tarefas:credit_consolidation',
} as const

function isBrowser() {
  return typeof window !== 'undefined'
}

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch (error) {
    console.error('[v0] Erro ao ler do localStorage:', error)
    return fallback
  }
}

function write<T>(key: string, value: T) {
  if (!isBrowser()) return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error('[v0] Erro ao gravar no localStorage:', error)
  }
}

function generateId(): string {
  if (isBrowser() && window.crypto?.randomUUID) {
    return window.crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

function now(): string {
  return new Date().toISOString()
}

// ---------- Tasks ----------

export function getTasks(): Task[] {
  const tasks = read<Task[]>(KEYS.tasks, [])
  return [...tasks].sort(
    (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
  )
}

export function insertTask(
  task: Omit<Task, 'id' | 'created_at' | 'updated_at'>
): Task {
  const tasks = read<Task[]>(KEYS.tasks, [])
  const newTask: Task = {
    ...task,
    id: generateId(),
    created_at: now(),
    updated_at: now(),
  }
  write(KEYS.tasks, [...tasks, newTask])
  return newTask
}

export function updateTaskRecord(id: string, updates: Partial<Task>): Task | null {
  const tasks = read<Task[]>(KEYS.tasks, [])
  let updated: Task | null = null
  const next = tasks.map((t) => {
    if (t.id === id) {
      updated = { ...t, ...updates, updated_at: now() }
      return updated
    }
    return t
  })
  write(KEYS.tasks, next)
  return updated
}

export function deleteTaskRecord(id: string) {
  const tasks = read<Task[]>(KEYS.tasks, [])
  write(
    KEYS.tasks,
    tasks.filter((t) => t.id !== id)
  )
}

// ---------- Settings ----------

export function getSettings(): Settings {
  const settings = read<Settings | null>(KEYS.settings, null)
  if (settings) return settings

  const initial: Settings = {
    id: generateId(),
    total_credits: 0,
    created_at: now(),
    updated_at: now(),
  }
  write(KEYS.settings, initial)
  return initial
}

export function updateSettings(updates: Partial<Settings>): Settings {
  const current = getSettings()
  const next: Settings = { ...current, ...updates, updated_at: now() }
  write(KEYS.settings, next)
  return next
}

// ---------- Credit history ----------

export function getCreditHistory(): CreditHistory[] {
  const history = read<CreditHistory[]>(KEYS.creditHistory, [])
  return [...history]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 50)
}

export function insertCreditHistory(
  entry: Omit<CreditHistory, 'id' | 'created_at'>
): CreditHistory {
  const history = read<CreditHistory[]>(KEYS.creditHistory, [])
  const newEntry: CreditHistory = {
    ...entry,
    id: generateId(),
    created_at: now(),
  }
  write(KEYS.creditHistory, [newEntry, ...history])
  return newEntry
}

// ---------- Consolidations ----------

export function getConsolidations(): CreditConsolidation[] {
  const consolidations = read<CreditConsolidation[]>(KEYS.consolidations, [])
  return [...consolidations]
    .sort((a, b) => new Date(b.period_date).getTime() - new Date(a.period_date).getTime())
    .slice(0, 30)
}

export function upsertConsolidation(
  entry: Omit<CreditConsolidation, 'id' | 'created_at'>
): CreditConsolidation {
  const consolidations = read<CreditConsolidation[]>(KEYS.consolidations, [])
  const existingIndex = consolidations.findIndex(
    (c) => c.period_type === entry.period_type && c.period_date === entry.period_date
  )

  if (existingIndex >= 0) {
    const updated: CreditConsolidation = {
      ...consolidations[existingIndex],
      ...entry,
    }
    const next = [...consolidations]
    next[existingIndex] = updated
    write(KEYS.consolidations, next)
    return updated
  }

  const newEntry: CreditConsolidation = {
    ...entry,
    id: generateId(),
    created_at: now(),
  }
  write(KEYS.consolidations, [newEntry, ...consolidations])
  return newEntry
}
