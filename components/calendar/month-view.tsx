'use client'

import { format, parseISO, isSameDay, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isToday, setHours, setMinutes } from 'date-fns'
import { formatDate } from '@/lib/calendar-utils'
import { TaskCard } from '@/components/task-card'
import type { Task } from '@/lib/types'

interface MonthViewProps {
  date: Date
  tasks: Task[]
  onTaskClick: (task: Task) => void
  onSlotClick: (date: Date) => void
}

export function MonthView({ date, tasks, onTaskClick, onSlotClick }: MonthViewProps) {
  // Get all days to display (including days from prev/next month to fill the grid)
  const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
  const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })
  
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd })
  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

  function getTasksForDay(day: Date) {
    return tasks.filter((task) => {
      const taskDate = parseISO(task.start_time)
      return isSameDay(taskDate, day)
    })
  }

  function handleSlotClick(day: Date) {
    const clickedDate = setMinutes(setHours(day, 9), 0)
    onSlotClick(clickedDate)
  }

  // Group days into weeks
  const weeks: Date[][] = []
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7))
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-lg border bg-card">
      {/* Header with day names */}
      <div className="grid grid-cols-7 border-b">
        {weekDays.map((day) => (
          <div
            key={day}
            className="border-r p-2 text-center last:border-r-0 bg-muted/30"
          >
            <span className="text-xs font-medium text-muted-foreground">
              {day}
            </span>
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="flex flex-1 flex-col overflow-y-auto">
        {weeks.map((week, weekIndex) => (
          <div
            key={weekIndex}
            className="grid min-h-24 flex-1 grid-cols-7 border-b last:border-b-0"
          >
            {week.map((day) => {
              const dayTasks = getTasksForDay(day)
              const isCurrentMonth = isSameMonth(day, date)
              const isCurrentDay = isToday(day)

              return (
                <div
                  key={day.toISOString()}
                  className={`flex flex-col border-r p-1 last:border-r-0 cursor-pointer transition-colors hover:bg-accent/50 ${
                    !isCurrentMonth ? 'bg-muted/20 opacity-50' : ''
                  } ${isCurrentDay ? 'bg-primary/10' : ''}`}
                  onClick={() => handleSlotClick(day)}
                >
                  <span
                    className={`mb-1 text-xs font-medium ${
                      isCurrentDay
                        ? 'flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {format(day, 'd')}
                  </span>
                  <div className="flex-1 space-y-0.5 overflow-hidden">
                    {dayTasks.slice(0, 3).map((task) => (
                      <div
                        key={task.id}
                        onClick={(e) => {
                          e.stopPropagation()
                          onTaskClick(task)
                        }}
                        className={`cursor-pointer truncate rounded px-1 py-0.5 text-[10px] font-medium text-white transition-opacity hover:opacity-80 ${
                          task.status === 'completed' ? 'opacity-60' : ''
                        } ${task.status === 'late' ? 'opacity-60' : ''} ${task.status === 'missed' ? 'opacity-60 line-through' : ''}`}
                        style={{ backgroundColor: task.color }}
                      >
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <span className="text-[10px] text-muted-foreground">
                        +{dayTasks.length - 3} mais
                      </span>
                    )}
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
