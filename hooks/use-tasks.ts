'use client'

import useSWR from 'swr'
import { createClient } from '@/lib/supabase/client'
import type { Task, Settings, CreditHistory, CreditConsolidation } from '@/lib/types'
import { CREDIT_CONFIG, getPerformanceRating, TASK_STATUS_CONFIG } from '@/lib/types'
import { startOfDay, startOfWeek, endOfDay, endOfWeek, format } from 'date-fns'

const supabase = createClient()

async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('start_time', { ascending: true })
  
  if (error) throw error
  return data || []
}

async function fetchSettings(): Promise<Settings | null> {
  const { data, error } = await supabase
    .from('settings')
    .select('*')
    .single()
  
  if (error && error.code !== 'PGRST116') throw error
  return data
}

async function fetchCreditHistory(): Promise<CreditHistory[]> {
  const { data, error } = await supabase
    .from('credit_history')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)
  
  if (error) throw error
  return data || []
}

async function fetchConsolidations(): Promise<CreditConsolidation[]> {
  const { data, error } = await supabase
    .from('credit_consolidation')
    .select('*')
    .order('period_date', { ascending: false })
    .limit(30)
  
  if (error) throw error
  return data || []
}

export function useTasks() {
  const { data, error, isLoading, mutate } = useSWR<Task[]>('tasks', fetchTasks)
  
  return {
    tasks: data || [],
    isLoading,
    error,
    mutate,
  }
}

export function useSettings() {
  const { data, error, isLoading, mutate } = useSWR<Settings | null>('settings', fetchSettings)
  
  return {
    settings: data,
    isLoading,
    error,
    mutate,
  }
}

export function useCreditHistory() {
  const { data, error, isLoading, mutate } = useSWR<CreditHistory[]>('credit_history', fetchCreditHistory)
  
  return {
    history: data || [],
    isLoading,
    error,
    mutate,
  }
}

export function useConsolidations() {
  const { data, error, isLoading, mutate } = useSWR<CreditConsolidation[]>('consolidations', fetchConsolidations)
  
  return {
    consolidations: data || [],
    isLoading,
    error,
    mutate,
  }
}

// Calcular créditos diários (máximo 100)
export function calculateDailyCredits(tasks: Task[], date: Date): { earned: number; lost: number; total: number; capped: number } {
  const dayStart = startOfDay(date)
  const dayEnd = endOfDay(date)
  
  const dayTasks = tasks.filter(task => {
    const taskDate = new Date(task.start_time)
    return taskDate >= dayStart && taskDate <= dayEnd
  })
  
  let earned = 0
  let lost = 0
  
  dayTasks.forEach(task => {
    if (task.status === 'completed') {
      // Concluída no prazo: ganha todos os créditos
      earned += task.credits
    } else if (task.status === 'late') {
      // Fora do prazo: perde metade dos créditos
      lost += Math.ceil(task.credits * 0.5)
    } else if (task.status === 'missed') {
      // Perdida: perde todos os créditos
      lost += task.credits
    }
  })
  
  const total = earned - lost
  const capped = Math.min(earned, CREDIT_CONFIG.MAX_DAILY_CREDITS) - lost
  
  return { earned, lost, total, capped }
}

// Calcular créditos semanais
export function calculateWeeklyCredits(tasks: Task[], date: Date): { 
  earned: number
  lost: number
  total: number
  dailyBreakdown: Array<{ date: Date; earned: number; lost: number; capped: number }>
  tasksCompleted: number
  tasksLate: number
  tasksMissed: number
} {
  const weekStart = startOfWeek(date, { weekStartsOn: 0 })
  const weekEnd = endOfWeek(date, { weekStartsOn: 0 })
  
  const weekTasks = tasks.filter(task => {
    const taskDate = new Date(task.start_time)
    return taskDate >= weekStart && taskDate <= weekEnd
  })
  
  let totalEarned = 0
  let totalLost = 0
  let tasksCompleted = 0
  let tasksLate = 0
  let tasksMissed = 0
  const dailyBreakdown: Array<{ date: Date; earned: number; lost: number; capped: number }> = []
  
  // Calcular por dia (aplicando o limite de 100 por dia)
  for (let i = 0; i < 7; i++) {
    const currentDay = new Date(weekStart)
    currentDay.setDate(currentDay.getDate() + i)
    
    const { earned, lost, capped } = calculateDailyCredits(tasks, currentDay)
    totalEarned += Math.min(earned, CREDIT_CONFIG.MAX_DAILY_CREDITS)
    totalLost += lost
    dailyBreakdown.push({ date: currentDay, earned, lost, capped })
  }
  
  weekTasks.forEach(task => {
    if (task.status === 'completed') tasksCompleted++
    if (task.status === 'late') tasksLate++
    if (task.status === 'missed') tasksMissed++
  })
  
  return {
    earned: totalEarned,
    lost: totalLost,
    total: totalEarned - totalLost,
    dailyBreakdown,
    tasksCompleted,
    tasksLate,
    tasksMissed,
  }
}

export async function createTask(task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('tasks')
    .insert(task)
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function updateTask(id: string, updates: Partial<Task>) {
  const { data, error } = await supabase
    .from('tasks')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function deleteTask(id: string) {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id)
  
  if (error) throw error
}

export async function completeTask(task: Task) {
  // Update task status - Concluída no Prazo: ganha todos os créditos
  await updateTask(task.id, { status: 'completed' })
  
  // Add credits (positivo)
  await supabase.from('credit_history').insert({
    task_id: task.id,
    credits: task.credits,
    reason: `Tarefa concluída no prazo: ${task.title} (+${task.credits} créditos)`,
  })
  
  // Update total credits
  const { data: settings } = await supabase.from('settings').select('*').single()
  if (settings) {
    await supabase
      .from('settings')
      .update({ 
        total_credits: settings.total_credits + task.credits,
        updated_at: new Date().toISOString(),
      })
      .eq('id', settings.id)
  }
}

export async function lateTask(task: Task) {
  // Update task status - Fora do Prazo: perde metade dos créditos
  await updateTask(task.id, { status: 'late' })
  
  const creditsLost = Math.ceil(task.credits * 0.5)
  
  // Deduct half credits (negativo)
  await supabase.from('credit_history').insert({
    task_id: task.id,
    credits: -creditsLost,
    reason: `Tarefa fora do prazo: ${task.title} (-${creditsLost} créditos)`,
  })
  
  // Update total credits
  const { data: settings } = await supabase.from('settings').select('*').single()
  if (settings) {
    await supabase
      .from('settings')
      .update({ 
        total_credits: settings.total_credits - creditsLost,
        updated_at: new Date().toISOString(),
      })
      .eq('id', settings.id)
  }
}

export async function missTask(task: Task) {
  // Update task status
  await updateTask(task.id, { status: 'missed' })
  
  // Deduct credits
  await supabase.from('credit_history').insert({
    task_id: task.id,
    credits: -task.credits,
    reason: `Tarefa perdida: ${task.title} (-${task.credits} créditos)`,
  })
  
  // Update total credits
  const { data: settings } = await supabase.from('settings').select('*').single()
  if (settings) {
    await supabase
      .from('settings')
      .update({ 
        total_credits: settings.total_credits - task.credits,
        updated_at: new Date().toISOString(),
      })
      .eq('id', settings.id)
  }
}

export async function resetCredits() {
  const { data: settings } = await supabase.from('settings').select('*').single()
  if (settings) {
    await supabase
      .from('settings')
      .update({ 
        total_credits: 0,
        updated_at: new Date().toISOString(),
      })
      .eq('id', settings.id)
    
    await supabase.from('credit_history').insert({
      credits: -settings.total_credits,
      reason: 'Créditos resetados',
    })
  }
}

// Consolidar créditos do dia
export async function consolidateDaily(tasks: Task[], date: Date) {
  const { earned, lost, capped } = calculateDailyCredits(tasks, date)
  const dayTasks = tasks.filter(task => {
    const taskDate = new Date(task.start_time)
    const dayStart = startOfDay(date)
    const dayEnd = endOfDay(date)
    return taskDate >= dayStart && taskDate <= dayEnd
  })
  
  const tasksCompleted = dayTasks.filter(t => t.status === 'completed').length
  const tasksMissed = dayTasks.filter(t => t.status === 'missed' || t.status === 'late').length
  
  const periodDate = format(date, 'yyyy-MM-dd')
  
  const { error } = await supabase
    .from('credit_consolidation')
    .upsert({
      period_type: 'daily',
      period_date: periodDate,
      credits_earned: Math.min(earned, CREDIT_CONFIG.MAX_DAILY_CREDITS),
      credits_lost: lost,
      total_credits: capped,
      tasks_completed: tasksCompleted,
      tasks_missed: tasksMissed,
      performance_rating: null,
    }, {
      onConflict: 'period_type,period_date'
    })
  
  if (error) throw error
}

// Consolidar créditos da semana
export async function consolidateWeekly(tasks: Task[], date: Date) {
  const weekStart = startOfWeek(date, { weekStartsOn: 0 })
  const { earned, lost, total, tasksCompleted, tasksMissed } = calculateWeeklyCredits(tasks, date)
  
  const rating = getPerformanceRating(total)
  const periodDate = format(weekStart, 'yyyy-MM-dd')
  
  const { error } = await supabase
    .from('credit_consolidation')
    .upsert({
      period_type: 'weekly',
      period_date: periodDate,
      credits_earned: earned,
      credits_lost: lost,
      total_credits: total,
      tasks_completed: tasksCompleted,
      tasks_missed: tasksMissed,
      performance_rating: rating,
    }, {
      onConflict: 'period_type,period_date'
    })
  
  if (error) throw error
}
