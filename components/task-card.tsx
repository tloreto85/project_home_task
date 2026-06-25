'use client'

import { Check, X, Clock, AlarmClock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatTimeRange } from '@/lib/calendar-utils'
import { completeTask, lateTask, missTask, useTasks, useSettings, useCreditHistory } from '@/hooks/use-tasks'
import type { Task } from '@/lib/types'
import { TASK_STATUS_CONFIG } from '@/lib/types'

interface TaskCardProps {
  task: Task
  onClick: () => void
  compact?: boolean
}

export function TaskCard({ task, onClick, compact = false }: TaskCardProps) {
  const { mutate: mutateTasks } = useTasks()
  const { mutate: mutateSettings } = useSettings()
  const { mutate: mutateHistory } = useCreditHistory()

  function refresh() {
    mutateTasks()
    mutateSettings()
    mutateHistory()
  }

  async function handleComplete(e: React.MouseEvent) {
    e.stopPropagation()
    await completeTask(task)
    refresh()
  }

  async function handleLate(e: React.MouseEvent) {
    e.stopPropagation()
    await lateTask(task)
    refresh()
  }

  async function handleMiss(e: React.MouseEvent) {
    e.stopPropagation()
    await missTask(task)
    refresh()
  }

  const statusStyles: Record<Task['status'], string> = {
    pending: 'border-l-4',
    completed: 'border-l-4 opacity-70 bg-green-50',
    late: 'border-l-4 opacity-70 bg-amber-50',
    missed: 'border-l-4 opacity-70 bg-red-50 line-through',
  }

  const statusTextColor: Record<Task['status'], string> = {
    pending: 'text-muted-foreground',
    completed: 'text-green-600',
    late: 'text-amber-600',
    missed: 'text-red-600',
  }

  return (
    <div
      onClick={onClick}
      className={`group cursor-pointer rounded-lg border p-2 transition-all hover:shadow-md ${statusStyles[task.status]}`}
      style={{ borderLeftColor: task.color }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className={`font-medium ${compact ? 'text-xs' : 'text-sm'} truncate`}>
            {task.title}
          </p>
          <div className={`flex items-center gap-1 text-muted-foreground ${compact ? 'text-[10px]' : 'text-xs'}`}>
            <Clock className="h-3 w-3" />
            <span>{formatTimeRange(task)}</span>
          </div>
          {!compact && task.description && (
            <p className="mt-1 text-xs text-muted-foreground line-clamp-1">
              {task.description}
            </p>
          )}
          <div className={`mt-1 flex items-center gap-1 ${compact ? 'text-[10px]' : 'text-xs'}`}>
            <span className="font-medium text-amber-600">
              {task.credits} crédito{task.credits > 1 ? 's' : ''}
            </span>
            {task.status !== 'pending' && (
              <span className={statusTextColor[task.status]}>
                ({TASK_STATUS_CONFIG[task.status].label})
              </span>
            )}
          </div>
        </div>

        {task.status === 'pending' && (
          <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7 text-green-600 hover:bg-green-100 hover:text-green-700"
              onClick={handleComplete}
              title="Concluída no prazo (créditos totais)"
            >
              <Check className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7 text-amber-600 hover:bg-amber-100 hover:text-amber-700"
              onClick={handleLate}
              title="Fora do prazo (perde metade dos créditos)"
            >
              <AlarmClock className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7 text-red-600 hover:bg-red-100 hover:text-red-700"
              onClick={handleMiss}
              title="Perdida (perde todos os créditos)"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
