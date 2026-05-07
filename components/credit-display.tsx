'use client'

import { Star, TrendingUp, TrendingDown, RotateCcw } from 'lucide-react'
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
import { useSettings, useCreditHistory, resetCredits } from '@/hooks/use-tasks'
import { formatDate } from '@/lib/calendar-utils'
import { useState } from 'react'

export function CreditDisplay() {
  const { settings, mutate: mutateSettings } = useSettings()
  const { history, mutate: mutateHistory } = useCreditHistory()
  const [showHistory, setShowHistory] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  const totalCredits = settings?.total_credits ?? 0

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
            <span className="text-sm text-amber-600">créditos</span>
          </button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
              Histórico de Créditos
            </DialogTitle>
            <DialogDescription>
              Total atual: {totalCredits} créditos
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {history.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">
                Nenhum histórico ainda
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
                        {formatDate(new Date(item.created_at), "dd/MM/yyyy 'às' HH:mm")}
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
                  Resetar Créditos
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirmar Reset</DialogTitle>
                  <DialogDescription>
                    Tem certeza que deseja zerar os créditos? Esta ação não pode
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
