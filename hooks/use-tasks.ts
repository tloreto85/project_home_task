'use client'

import useSWR from 'swr'
import { createClient } from '@/lib/supabase/client'
import type { Task, Settings, CreditHistory } from '@/lib/types'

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
  // Update task status
  await updateTask(task.id, { status: 'completed' })
  
  // Add credits
  await supabase.from('credit_history').insert({
    task_id: task.id,
    credits: task.credits,
    reason: `Tarefa concluída: ${task.title}`,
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

export async function missTask(task: Task) {
  // Update task status
  await updateTask(task.id, { status: 'missed' })
  
  // Deduct credits
  await supabase.from('credit_history').insert({
    task_id: task.id,
    credits: -task.credits,
    reason: `Tarefa perdida: ${task.title}`,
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
