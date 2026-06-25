'use client'

import { useState } from 'react'
import { 
  BarChart3, 
  Calendar, 
  TrendingUp, 
  Award, 
  Target,
  ChevronDown,
  ChevronUp
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useTasks, useConsolidations, calculateWeeklyCredits, calculateDailyCredits, consolidateDaily, consolidateWeekly } from '@/hooks/use-tasks'
import { 
  CREDIT_CONFIG, 
  getPerformanceRating, 
  getPerformanceLabel, 
  getPerformanceColor 
} from '@/lib/types'
import { formatDate } from '@/lib/calendar-utils'
import { format, startOfWeek, isToday, isSameWeek } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function PerformanceDashboard() {
  const { tasks, mutate: mutateTasks } = useTasks()
  const { consolidations, mutate: mutateConsolidations } = useConsolidations()
  const [showDetails, setShowDetails] = useState(false)
  const [isConsolidating, setIsConsolidating] = useState(false)

  const today = new Date()
  const weeklyStats = calculateWeeklyCredits(tasks, today)
  const dailyStats = calculateDailyCredits(tasks, today)
  const weeklyRating = getPerformanceRating(weeklyStats.total)

  // Progresso da meta semanal
  const weeklyProgress = Math.min(
    (weeklyStats.total / CREDIT_CONFIG.WEEKLY_GOAL_HIGH) * 100,
    100
  )

  // Progresso do dia (máximo 100)
  const dailyProgress = Math.min(
    (dailyStats.earned / CREDIT_CONFIG.MAX_DAILY_CREDITS) * 100,
    100
  )

  async function handleConsolidate() {
    setIsConsolidating(true)
    try {
      await consolidateDaily(tasks, today)
      await consolidateWeekly(tasks, today)
      mutateConsolidations()
    } catch (error) {
      console.error('Erro ao consolidar:', error)
    }
    setIsConsolidating(false)
  }

  const weeklyConsolidations = consolidations.filter(c => c.period_type === 'weekly')
  const dailyConsolidations = consolidations.filter(c => c.period_type === 'daily')

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <BarChart3 className="h-4 w-4" />
          Desempenho
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            Painel de Desempenho
          </DialogTitle>
        </DialogHeader>

        {/* Status Atual */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Card Diário */}
          <div className="rounded-xl border bg-gradient-to-br from-blue-50 to-cyan-50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-blue-700">Hoje</span>
              <Calendar className="h-4 w-4 text-blue-500" />
            </div>
            <div className="mb-2 text-3xl font-bold text-blue-900">
              {Math.min(dailyStats.earned, CREDIT_CONFIG.MAX_DAILY_CREDITS)}
              <span className="text-lg text-blue-500">/{CREDIT_CONFIG.MAX_DAILY_CREDITS}</span>
            </div>
            <div className="mb-1 h-2 overflow-hidden rounded-full bg-blue-200">
              <div
                className="h-full rounded-full bg-blue-500 transition-all"
                style={{ width: `${dailyProgress}%` }}
              />
            </div>
            <p className="text-xs text-blue-600">
              {dailyStats.earned > CREDIT_CONFIG.MAX_DAILY_CREDITS && (
                <span className="font-medium">
                  (+{dailyStats.earned - CREDIT_CONFIG.MAX_DAILY_CREDITS} excedente nao contabilizado)
                </span>
              )}
              {dailyStats.lost > 0 && (
                <span className="text-red-600"> -{dailyStats.lost} perdidos</span>
              )}
            </p>
          </div>

          {/* Card Semanal */}
          <div className={`rounded-xl border p-4 ${getPerformanceColor(weeklyRating)}`}>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium">Esta Semana</span>
              <Target className="h-4 w-4" />
            </div>
            <div className="mb-2 text-3xl font-bold">
              {weeklyStats.total}
              <span className="text-lg opacity-70">/{CREDIT_CONFIG.WEEKLY_GOAL_HIGH}</span>
            </div>
            <div className="mb-1 h-2 overflow-hidden rounded-full bg-black/10">
              <div
                className={`h-full rounded-full transition-all ${
                  weeklyStats.total >= CREDIT_CONFIG.WEEKLY_GOAL_HIGH
                    ? 'bg-green-500'
                    : weeklyStats.total >= CREDIT_CONFIG.WEEKLY_GOAL_LOW
                    ? 'bg-blue-500'
                    : 'bg-orange-500'
                }`}
                style={{ width: `${weeklyProgress}%` }}
              />
            </div>
            <p className="mt-1 text-sm font-medium">
              Classificacao: {getPerformanceLabel(weeklyRating)}
            </p>
          </div>
        </div>

        {/* Metas */}
        <div className="rounded-lg border bg-muted/50 p-4">
          <h3 className="mb-3 font-semibold">Metas Semanais</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${weeklyStats.total >= CREDIT_CONFIG.WEEKLY_GOAL_HIGH ? 'bg-green-500' : 'bg-gray-300'}`} />
                Meta Alta ({CREDIT_CONFIG.WEEKLY_GOAL_HIGH}+ creditos)
              </span>
              <span className={weeklyStats.total >= CREDIT_CONFIG.WEEKLY_GOAL_HIGH ? 'font-bold text-green-600' : 'text-muted-foreground'}>
                {weeklyStats.total >= CREDIT_CONFIG.WEEKLY_GOAL_HIGH ? 'Alcancada!' : `Faltam ${CREDIT_CONFIG.WEEKLY_GOAL_HIGH - weeklyStats.total}`}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${weeklyStats.total >= CREDIT_CONFIG.WEEKLY_GOAL_LOW ? 'bg-blue-500' : 'bg-gray-300'}`} />
                Meta Minima ({CREDIT_CONFIG.WEEKLY_GOAL_LOW} creditos)
              </span>
              <span className={weeklyStats.total >= CREDIT_CONFIG.WEEKLY_GOAL_LOW ? 'font-bold text-blue-600' : 'text-orange-600'}>
                {weeklyStats.total >= CREDIT_CONFIG.WEEKLY_GOAL_LOW ? 'Alcancada!' : `Faltam ${CREDIT_CONFIG.WEEKLY_GOAL_LOW - weeklyStats.total}`}
              </span>
            </div>
          </div>
        </div>

        {/* Breakdown Diário da Semana */}
        <div className="rounded-lg border p-4">
          <button 
            onClick={() => setShowDetails(!showDetails)}
            className="flex w-full items-center justify-between font-semibold"
          >
            <span>Detalhes por Dia</span>
            {showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          
          {showDetails && (
            <div className="mt-4 space-y-2">
              {weeklyStats.dailyBreakdown.map((day, index) => (
                <div 
                  key={index}
                  className={`flex items-center justify-between rounded-lg p-2 ${
                    isToday(day.date) ? 'bg-primary/10 font-medium' : 'bg-muted/50'
                  }`}
                >
                  <span className="capitalize">
                    {format(day.date, 'EEEE, dd/MM', { locale: ptBR })}
                    {isToday(day.date) && ' (Hoje)'}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-green-600">+{Math.min(day.earned, CREDIT_CONFIG.MAX_DAILY_CREDITS)}</span>
                    {day.lost > 0 && <span className="text-red-600">-{day.lost}</span>}
                    <span className="font-bold">=</span>
                    <span className={day.capped >= 0 ? 'text-blue-600' : 'text-red-600'}>
                      {day.capped}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <div className="rounded-lg border bg-green-50 p-3 text-center">
            <p className="text-2xl font-bold text-green-600">{weeklyStats.tasksCompleted}</p>
            <p className="text-xs text-green-700">Concluídas no Prazo</p>
          </div>
          <div className="rounded-lg border bg-amber-50 p-3 text-center">
            <p className="text-2xl font-bold text-amber-600">{weeklyStats.tasksLate}</p>
            <p className="text-xs text-amber-700">Fora do Prazo</p>
          </div>
          <div className="rounded-lg border bg-red-50 p-3 text-center">
            <p className="text-2xl font-bold text-red-600">{weeklyStats.tasksMissed}</p>
            <p className="text-xs text-red-700">Tarefas Perdidas</p>
          </div>
          <div className="rounded-lg border bg-blue-50 p-3 text-center">
            <p className="text-2xl font-bold text-blue-600">{weeklyStats.earned}</p>
            <p className="text-xs text-blue-700">Creditos Ganhos</p>
          </div>
          <div className="rounded-lg border bg-orange-50 p-3 text-center">
            <p className="text-2xl font-bold text-orange-600">{weeklyStats.lost}</p>
            <p className="text-xs text-orange-700">Creditos Perdidos</p>
          </div>
        </div>

        {/* Histórico de Consolidações */}
        {weeklyConsolidations.length > 0 && (
          <div className="rounded-lg border p-4">
            <h3 className="mb-3 font-semibold">Historico Semanal</h3>
            <div className="space-y-2">
              {weeklyConsolidations.slice(0, 5).map((consolidation) => (
                <div 
                  key={consolidation.id}
                  className="flex items-center justify-between rounded-lg bg-muted/50 p-2 text-sm"
                >
                  <span>
                    Semana de {format(new Date(consolidation.period_date), 'dd/MM/yyyy')}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{consolidation.total_credits} pts</span>
                    {consolidation.performance_rating && (
                      <span className={`rounded px-2 py-0.5 text-xs ${getPerformanceColor(consolidation.performance_rating)}`}>
                        {getPerformanceLabel(consolidation.performance_rating)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Botão de Consolidação */}
        <Button 
          onClick={handleConsolidate} 
          disabled={isConsolidating}
          className="w-full"
        >
          <TrendingUp className="mr-2 h-4 w-4" />
          {isConsolidating ? 'Consolidando...' : 'Consolidar Creditos de Hoje'}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
