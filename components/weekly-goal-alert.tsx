'use client'

import { useEffect, useState } from 'react'
import { Trophy, AlertTriangle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CREDIT_CONFIG } from '@/lib/types'

interface WeeklyGoalAlertProps {
  weeklyCredits: number
}

export function WeeklyGoalAlert({ weeklyCredits }: WeeklyGoalAlertProps) {
  const [dismissed, setDismissed] = useState(false)
  const [showAlert, setShowAlert] = useState(false)

  const isGoalReached = weeklyCredits >= CREDIT_CONFIG.WEEKLY_GOAL_HIGH
  const isLowPerformance = weeklyCredits < CREDIT_CONFIG.WEEKLY_GOAL_LOW

  useEffect(() => {
    // Mostrar alerta quando atingir meta ou performance baixa
    if (isGoalReached || isLowPerformance) {
      setShowAlert(true)
      setDismissed(false)
    }
  }, [isGoalReached, isLowPerformance])

  if (!showAlert || dismissed || (!isGoalReached && !isLowPerformance)) {
    return null
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm`}
    >
      <div
        className={`relative max-w-md rounded-2xl p-8 text-center shadow-2xl ${
          isGoalReached
            ? 'bg-gradient-to-br from-green-50 to-emerald-100'
            : 'bg-gradient-to-br from-orange-50 to-amber-100'
        }`}
      >
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-2"
          onClick={() => setDismissed(true)}
        >
          <X className="h-4 w-4" />
        </Button>

        {isGoalReached ? (
          <>
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-500 text-white">
              <Trophy className="h-10 w-10" />
            </div>
            <h2 className="mb-2 text-2xl font-bold text-green-800">
              Parabens! Meta Batida!
            </h2>
            <p className="mb-4 text-green-700">
              Voce alcancou <span className="font-bold">{weeklyCredits}</span> creditos esta semana!
              A meta de {CREDIT_CONFIG.WEEKLY_GOAL_HIGH} creditos foi superada!
            </p>
            <div className="flex justify-center gap-2">
              <span className="text-4xl">🎉</span>
              <span className="text-4xl">🏆</span>
              <span className="text-4xl">⭐</span>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-orange-500 text-white">
              <AlertTriangle className="h-10 w-10" />
            </div>
            <h2 className="mb-2 text-2xl font-bold text-orange-800">
              Atencao! Desempenho Baixo
            </h2>
            <p className="mb-4 text-orange-700">
              Voce tem apenas <span className="font-bold">{weeklyCredits}</span> creditos esta semana.
              A meta minima e de {CREDIT_CONFIG.WEEKLY_GOAL_LOW} creditos.
            </p>
            <p className="text-sm text-orange-600">
              Vamos nos esforcar mais! Complete suas tarefas para melhorar!
            </p>
          </>
        )}

        <Button
          className={`mt-6 ${
            isGoalReached
              ? 'bg-green-600 hover:bg-green-700'
              : 'bg-orange-600 hover:bg-orange-700'
          }`}
          onClick={() => setDismissed(true)}
        >
          Entendi!
        </Button>
      </div>
    </div>
  )
}
