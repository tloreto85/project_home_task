'use client'

import { format, parseISO, isSameDay, isSameHour, setHours, setMinutes, isToday } from 'date-fns'
import { getHoursInDay, getDaysInRange, formatDate } from '@/lib/calendar-utils'
import { TaskCard } from '@/components/task-card'
import type { Task } from '@/lib/types'

interface WeekViewProps {
  start: Date
  end: Date
  tasks: Task[]
  onTaskClick: (task: Task) => void
  onSlotClick: (date: Date) => void
}

export function WeekView({ start, end, tasks, onTaskClick, onSlotClick }: WeekViewProps) {
  const hours = getHoursInDay()
  const days = getDaysInRange(start, end)

  function getTasksForDayAndHour(day: Date, hour: Date) {
    return tasks.filter((task) => {
      const taskDate = parseISO(task.start_time)
      return isSameDay(taskDate, day) && isSameHour(taskDate, hour)
    })
  }

  function handleSlotClick(day: Date, hour: Date) {
    const clickedDate = setMinutes(setHours(day, hour.getHours()), 0)
    onSlotClick(clickedDate)
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-lg border bg-card">
      {/* Header with day names */}
      <div className="flex shrink-0 border-b">
        <div className="w-14 shrink-0 border-r bg-muted/30" />
        {days.map((day) => (
          <div
            key={day.toISOString()}
            className={`flex-1 border-r p-2 text-center last:border-r-0 ${
              isToday(day) ? 'bg-primary/10' : ''
            }`}
          >
            <p className="text-xs font-medium text-muted-foreground">
              {formatDate(day, 'EEE')}
            </p>
            <p
              className={`text-lg font-bold ${
                isToday(day) ? 'text-primary' : ''
              }`}
            >
              {format(day, 'd')}
            </p>
          </div>
        ))}
      </div>

      {/* Time grid */}
      <div className="flex-1 overflow-y-auto">
        {hours.map((hour) => (
          <div
            key={hour.toISOString()}
            className="flex min-h-14 border-b last:border-b-0"
          >
            <div className="flex w-14 shrink-0 items-start justify-end border-r bg-muted/30 p-1">
              <span className="text-[10px] font-medium text-muted-foreground">
                {format(hour, 'HH:mm')}
              </span>
            </div>
            {days.map((day) => {
              const cellTasks = getTasksForDayAndHour(day, hour)
              return (
                <div
                  key={`${day.toISOString()}-${hour.toISOString()}`}
                  className={`flex-1 cursor-pointer border-r p-0.5 transition-colors last:border-r-0 hover:bg-accent/50 ${
                    isToday(day) ? 'bg-primary/5' : ''
                  }`}
                  onClick={() => handleSlotClick(day, hour)}
                >
                  <div className="space-y-0.5">
                    {cellTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onClick={() => onTaskClick(task)}
                        compact
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
