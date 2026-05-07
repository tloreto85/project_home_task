'use client'

import { Star, TrendingUp, TrendingDown, RotateCcw, Target } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useSettings, useCreditHistory, useTasks, resetCredits, calculateWeeklyCredits } from '@/hooks/use-tasks'
import { formatDate } from '@/lib/calendar-utils'
import { useState } from 'react'
import { CREDIT_CONFIG, getPerformanceRating, getPerformanceLabel, getPerformanceColor } from '@/lib/types'

export function CreditDisplay() {
  const { settings, mutate: mutateSettings } = useSettings()
  const { history, mutate: mutateHistory } = useCreditHistory()
  const { tasks } = useTasks()
  const [showHistory, setShowHistory] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  const totalCredits = settings?.total_credits ?? 0
  const weeklyStats = calculateWeeklyCredits(tasks, new Date())
  const weeklyRating = getPerformanceRating(weeklyStats.total)

  async function handleReset() {
    await resetCredits()
    mutateSettings()
    mutateHistory()
    setShowResetConfirm(false)
  }

  return (
    <div className="flex items-center gap-3">
      <Dialog open={showHistory} onOpenChange={setShowHistory}>
        <DialogTrigger asChild>
          <button className="flex items-center gap-2 rounded-lg bg-amber-50 px-4 py-2 transition-colors hover:bg-amber-100">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            <span className="text-lg font-bold text-amber-700">
              {totalCredits}
            </span>
            <span className="text-sm text-amber-600">creditos</span>
          </button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
              Historico de Creditos
            </DialogTitle>
            <DialogDescription>
              Total atual: {totalCredits} creditos
            </DialogDescription>
          </DialogHeader>

          {/* Resumo Semanal */}
          <div className={`rounded-lg p-3 ${getPerformanceColor(weeklyRating)}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4" />
                <span className="font-medium">Esta Semana</span>
              </div>
              <span className="font-bold">{weeklyStats.total} pts</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span>Classificacao: {getPerformanceLabel(weeklyRating)}</span>
              <span>
                {weeklyStats.total >= CREDIT_CONFIG.WEEKLY_GOAL_HIGH 
                  ? 'Meta batida!' 
                  : `Faltam ${CREDIT_CONFIG.WEEKLY_GOAL_HIGH - weeklyStats.total} para a meta`
                }
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10">
              <div 
                className="h-full bg-current opacity-50 transition-all"
                style={{ width: `${Math.min((weeklyStats.total / CREDIT_CONFIG.WEEKLY_GOAL_HIGH) * 100, 100)}%` }}
              />
            </div>
          </div>

          <div className="max-h-60 space-y-2 overflow-y-auto">
            {history.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">
                Nenhum historico ainda
              </p>
            ) : (
              history.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="flex items-center gap-3">
                    {item.credits > 0 ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <div>
                      <p className="text-sm font-medium">{item.reason}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(new Date(item.created_at), "dd/MM/yyyy 'as' HH:mm")}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-bold ${
                      item.credits > 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {item.credits > 0 ? '+' : ''}
                    {item.credits}
                  </span>
                </div>
              ))
            )}
          </div>
          <DialogFooter>
            <Dialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Resetar Creditos
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirmar Reset</DialogTitle>
                  <DialogDescription>
                    Tem certeza que deseja zerar os creditos? Esta acao nao pode
                    ser desfeita.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setShowResetConfirm(false)}
                  >
                    Cancelar
                  </Button>
                  <Button variant="destructive" onClick={handleReset}>
                    Confirmar Reset
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
