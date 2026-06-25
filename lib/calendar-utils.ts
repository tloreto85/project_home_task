import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  eachHourOfInterval,
  format,
  isSameDay,
  isWithinInterval,
  addMinutes,
  parseISO,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { Task, ViewMode } from './types'

export function getDateRange(date: Date, view: ViewMode) {
  switch (view) {
    case 'day':
      return { start: startOfDay(date), end: endOfDay(date) }
    case 'week':
      return { 
        start: startOfWeek(date, { weekStartsOn: 0 }), 
        end: endOfWeek(date, { weekStartsOn: 0 }) 
      }
    case 'month':
      return { start: startOfMonth(date), end: endOfMonth(date) }
  }
}

export function getDaysInRange(start: Date, end: Date) {
  return eachDayOfInterval({ start, end })
}

export function getHoursInDay() {
  const start = new Date()
  start.setHours(6, 0, 0, 0)
  const end = new Date()
  end.setHours(22, 0, 0, 0)
  return eachHourOfInterval({ start, end })
}

export function formatDate(date: Date, formatStr: string) {
  return format(date, formatStr, { locale: ptBR })
}

export function getTasksForDay(tasks: Task[], date: Date) {
  return tasks.filter((task) => {
    const taskDate = parseISO(task.start_time)
    return isSameDay(taskDate, date)
  })
}

export function getTasksForWeek(tasks: Task[], start: Date, end: Date) {
  return tasks.filter((task) => {
    const taskDate = parseISO(task.start_time)
    return isWithinInterval(taskDate, { start, end })
  })
}

export function getTaskPosition(task: Task, containerHeight: number) {
  const taskDate = parseISO(task.start_time)
  const hours = taskDate.getHours()
  const minutes = taskDate.getMinutes()
  
  // Start from 6am
  const startHour = 6
  const totalHours = 16 // 6am to 10pm
  
  const hourOffset = hours - startHour
  const minuteOffset = minutes / 60
  const top = ((hourOffset + minuteOffset) / totalHours) * containerHeight
  const height = (task.duration_minutes / 60 / totalHours) * containerHeight
  
  return { top: Math.max(0, top), height: Math.max(20, height) }
}

export function getTaskEndTime(task: Task) {
  const startDate = parseISO(task.start_time)
  return addMinutes(startDate, task.duration_minutes)
}

export function formatTimeRange(task: Task) {
  const start = parseISO(task.start_time)
  const end = getTaskEndTime(task)
  return `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`
}

export function generateWeeklyReport(tasks: Task[], start: Date, end: Date) {
  const weekTasks = getTasksForWeek(tasks, start, end)
  const days = getDaysInRange(start, end)
  
  let report = `QUADRO SEMANAL DE ATIVIDADES\n`
  report += `Período: ${formatDate(start, "dd 'de' MMMM")} a ${formatDate(end, "dd 'de' MMMM 'de' yyyy")}\n`
  report += `${'='.repeat(60)}\n\n`
  
  days.forEach((day) => {
    const dayTasks = getTasksForDay(weekTasks, day)
    if (dayTasks.length > 0) {
      report += `${formatDate(day, "EEEE, dd 'de' MMMM").toUpperCase()}\n`
      report += `${'-'.repeat(40)}\n`
      
      dayTasks
        .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
        .forEach((task) => {
          const timeRange = formatTimeRange(task)
          const duration = task.duration_minutes >= 60 
            ? `${Math.floor(task.duration_minutes / 60)}h${task.duration_minutes % 60 > 0 ? ` ${task.duration_minutes % 60}min` : ''}`
            : `${task.duration_minutes}min`
          const status =
            task.status === 'completed'
              ? '[OK]'
              : task.status === 'late'
                ? '[ATRASO]'
                : task.status === 'missed'
                  ? '[X]'
                  : '[ ]'
          
          report += `${status} ${timeRange} (${duration})\n`
          report += `   ${task.title}\n`
          if (task.description) {
            report += `   ${task.description}\n`
          }
          report += `   Créditos: ${task.credits}\n\n`
        })
    }
  })
  
  const totalCredits = weekTasks.reduce((acc, task) => {
    if (task.status === 'completed') return acc + task.credits
    if (task.status === 'late') return acc - Math.ceil(task.credits * 0.5)
    if (task.status === 'missed') return acc - task.credits
    return acc
  }, 0)
  
  report += `${'='.repeat(60)}\n`
  report += `RESUMO DA SEMANA\n`
  report += `Total de tarefas: ${weekTasks.length}\n`
  report += `Concluídas no prazo: ${weekTasks.filter(t => t.status === 'completed').length}\n`
  report += `Fora do prazo: ${weekTasks.filter(t => t.status === 'late').length}\n`
  report += `Perdidas: ${weekTasks.filter(t => t.status === 'missed').length}\n`
  report += `Pendentes: ${weekTasks.filter(t => t.status === 'pending').length}\n`
  report += `Créditos da semana: ${totalCredits >= 0 ? '+' : ''}${totalCredits}\n`
  
  return report
}
