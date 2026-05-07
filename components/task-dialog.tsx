'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { TASK_COLORS, type Task } from '@/lib/types'
import { createTask, updateTask, deleteTask, useTasks, useSettings, useCreditHistory } from '@/hooks/use-tasks'

interface TaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: Task | null
  defaultDate?: Date
}

export function TaskDialog({ open, onOpenChange, task, defaultDate }: TaskDialogProps) {
  const { mutate: mutateTasks } = useTasks()
  const { mutate: mutateSettings } = useSettings()
  const { mutate: mutateHistory } = useCreditHistory()
  const [isLoading, setIsLoading] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '09:00',
    duration: 30,
    credits: 1,
    color: TASK_COLORS[0].value,
  })

  useEffect(() => {
    if (task) {
      const taskDate = new Date(task.start_time)
      setFormData({
        title: task.title,
        description: task.description || '',
        date: format(taskDate, 'yyyy-MM-dd'),
        time: format(taskDate, 'HH:mm'),
        duration: task.duration_minutes,
        credits: task.credits,
        color: task.color,
      })
    } else if (defaultDate) {
      setFormData({
        title: '',
        description: '',
        date: format(defaultDate, 'yyyy-MM-dd'),
        time: format(defaultDate, 'HH:mm'),
        duration: 30,
        credits: 1,
        color: TASK_COLORS[0].value,
      })
    } else {
      setFormData({
        title: '',
        description: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        time: '09:00',
        duration: 30,
        credits: 1,
        color: TASK_COLORS[0].value,
      })
    }
  }, [task, defaultDate, open])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)

    try {
      const startTime = new Date(`${formData.date}T${formData.time}:00`)
      
      const taskData = {
        title: formData.title,
        description: formData.description || null,
        start_time: startTime.toISOString(),
        duration_minutes: formData.duration,
        credits: formData.credits,
        color: formData.color,
        status: 'pending' as const,
      }

      if (task) {
        await updateTask(task.id, taskData)
      } else {
        await createTask(taskData)
      }

      mutateTasks()
      mutateSettings()
      mutateHistory()
      onOpenChange(false)
    } catch (error) {
      console.error('Erro ao salvar tarefa:', error)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleDelete() {
    if (!task) return
    setIsLoading(true)

    try {
      await deleteTask(task.id)
      mutateTasks()
      onOpenChange(false)
    } catch (error) {
      console.error('Erro ao excluir tarefa:', error)
    } finally {
      setIsLoading(false)
      setShowDeleteConfirm(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{task ? 'Editar Tarefa' : 'Nova Tarefa'}</DialogTitle>
          <DialogDescription>
            {task ? 'Atualize os detalhes da tarefa' : 'Adicione uma nova tarefa ao calendário'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Ex: Estudar matemática"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição (opcional)</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detalhes sobre a tarefa..."
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Data</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Horário</Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="duration">Duração (minutos)</Label>
              <Input
                id="duration"
                type="number"
                min={5}
                max={480}
                step={5}
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="credits">Créditos</Label>
              <Input
                id="credits"
                type="number"
                min={1}
                max={100}
                value={formData.credits}
                onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value) })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Cor</Label>
            <div className="flex flex-wrap gap-2">
              {TASK_COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, color: color.value })}
                  className={`h-8 w-8 rounded-full transition-transform ${
                    formData.color === color.value ? 'scale-110 ring-2 ring-offset-2 ring-foreground' : ''
                  }`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            {task && (
              <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isLoading}
                >
                  Excluir
                </Button>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Confirmar Exclusão</DialogTitle>
                    <DialogDescription>
                      Tem certeza que deseja excluir esta tarefa? Esta ação não pode ser desfeita.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                      Cancelar
                    </Button>
                    <Button variant="destructive" onClick={handleDelete} disabled={isLoading}>
                      Confirmar Exclusão
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Salvando...' : task ? 'Salvar Alterações' : 'Criar Tarefa'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
