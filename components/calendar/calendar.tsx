'use client'

import { useState, useCallback } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Download,
  CalendarDays,
} from 'lucide-react'
import { addDays, addWeeks, addMonths, subDays, subWeeks, subMonths } from 'date-fns'
import { Button } from '@/components/ui/button'
import { CreditDisplay } from '@/components/credit-display'
import { TaskDialog } from '@/components/task-dialog'
import { DayView } from './day-view'
import { WeekView } from './week-view'
import { MonthView } from './month-view'
import { useTasks, calculateWeeklyCredits } from '@/hooks/use-tasks'
import { getDateRange, formatDate, generateWeeklyReport } from '@/lib/calendar-utils'
import type { Task, ViewMode } from '@/lib/types'
import { WeeklyGoalAlert } from '@/components/weekly-goal-alert'
import { PerformanceDashboard } from '@/components/performance-dashboard'

export function Calendar() {
  const { tasks, isLoading } = useTasks()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>('week')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [defaultDate, setDefaultDate] = useState<Date | undefined>()

  const { start, end } = getDateRange(currentDate, viewMode)

  // Calcular créditos semanais para o alerta de metas
  const weeklyStats = calculateWeeklyCredits(tasks, currentDate)

  const navigate = useCallback(
    (direction: 'prev' | 'next') => {
      const modifier = direction === 'next' ? 1 : -1
      switch (viewMode) {
        case 'day':
          setCurrentDate((d) =>
            direction === 'next' ? addDays(d, 1) : subDays(d, 1)
          )
          break
        case 'week':
          setCurrentDate((d) =>
            direction === 'next' ? addWeeks(d, 1) : subWeeks(d, 1)
          )
          break
        case 'month':
          setCurrentDate((d) =>
            direction === 'next' ? addMonths(d, 1) : subMonths(d, 1)
          )
          break
      }
    },
    [viewMode]
  )

  function handleTaskClick(task: Task) {
    setSelectedTask(task)
    setDefaultDate(undefined)
    setDialogOpen(true)
  }

  function handleSlotClick(date: Date) {
    setSelectedTask(null)
    setDefaultDate(date)
    setDialogOpen(true)
  }

  function handleNewTask() {
    setSelectedTask(null)
    setDefaultDate(new Date())
    setDialogOpen(true)
  }

  function handleExport() {
    const weekStart = getDateRange(currentDate, 'week').start
    const weekEnd = getDateRange(currentDate, 'week').end
    const report = generateWeeklyReport(tasks, weekStart, weekEnd)
    
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `quadro-semanal-${formatDate(weekStart, 'yyyy-MM-dd')}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  function getTitle() {
    switch (viewMode) {
      case 'day':
        return formatDate(currentDate, "EEEE, d 'de' MMMM 'de' yyyy")
      case 'week':
        return `${formatDate(start, "d 'de' MMM")} - ${formatDate(end, "d 'de' MMM 'de' yyyy")}`
      case 'month':
        return formatDate(currentDate, "MMMM 'de' yyyy")
    }
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex shrink-0 flex-col gap-4 border-b bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">Quadro de Tarefas</h1>
          </div>
          <CreditDisplay />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PerformanceDashboard />
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Exportar Semana
          </Button>
          <Button size="sm" onClick={handleNewTask}>
            <Plus className="mr-2 h-4 w-4" />
            Nova Tarefa
          </Button>
        </div>
      </header>

      {/* Navigation & View Selector */}
      <div className="flex shrink-0 flex-col gap-2 border-b bg-card/50 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate('prev')}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentDate(new Date())}
          >
            Hoje
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate('next')}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <h2 className="ml-2 text-lg font-semibold capitalize">{getTitle()}</h2>
        </div>

        <div className="flex rounded-lg border bg-muted p-1">
          {(['day', 'week', 'month'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                viewMode === mode
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {mode === 'day' ? 'Dia' : mode === 'week' ? 'Semana' : 'Mês'}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar View */}
      <div className="flex flex-1 flex-col overflow-hidden p-4">
        {isLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : (
          <>
            {viewMode === 'day' && (
              <DayView
                date={currentDate}
                tasks={tasks}
                onTaskClick={handleTaskClick}
                onSlotClick={handleSlotClick}
              />
            )}
            {viewMode === 'week' && (
              <WeekView
                start={start}
                end={end}
                tasks={tasks}
                onTaskClick={handleTaskClick}
                onSlotClick={handleSlotClick}
              />
            )}
            {viewMode === 'month' && (
              <MonthView
                date={currentDate}
                tasks={tasks}
                onTaskClick={handleTaskClick}
                onSlotClick={handleSlotClick}
              />
            )}
          </>
        )}
      </div>

      {/* Task Dialog */}
      <TaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        task={selectedTask}
        defaultDate={defaultDate}
      />

      {/* Alerta de Meta Semanal */}
      <WeeklyGoalAlert weeklyCredits={weeklyStats.total} />
    </div>
  )
}
