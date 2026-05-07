'use client'

import { format, parseISO, isSameHour, setHours, setMinutes } from 'date-fns'
import { getHoursInDay, getTasksForDay } from '@/lib/calendar-utils'
import { TaskCard } from '@/components/task-card'
import type { Task } from '@/lib/types'

interface DayViewProps {
  date: Date
  tasks: Task[]
  onTaskClick: (task: Task) => void
  onSlotClick: (date: Date) => void
}

export function DayView({ date, tasks, onTaskClick, onSlotClick }: DayViewProps) {
  const hours = getHoursInDay()
  const dayTasks = getTasksForDay(tasks, date)

  function getTasksForHour(hour: Date) {
    return dayTasks.filter((task) => {
      const taskDate = parseISO(task.start_time)
      return isSameHour(taskDate, hour)
    })
  }

  function handleSlotClick(hour: Date) {
    const clickedDate = setMinutes(setHours(date, hour.getHours()), 0)
    onSlotClick(clickedDate)
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-lg border bg-card">
      <div className="flex-1 overflow-y-auto">
        {hours.map((hour) => {
          const hourTasks = getTasksForHour(hour)
          return (
            <div
              key={hour.toISOString()}
              className="group flex min-h-16 border-b last:border-b-0"
            >
              <div className="flex w-16 shrink-0 items-start justify-end border-r bg-muted/30 p-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {format(hour, 'HH:mm')}
                </span>
              </div>
              <div
                className="flex-1 cursor-pointer p-1 transition-colors hover:bg-accent/50"
                onClick={() => handleSlotClick(hour)}
              >
                <div className="space-y-1">
                  {hourTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onClick={() => onTaskClick(task)}
                    />
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
