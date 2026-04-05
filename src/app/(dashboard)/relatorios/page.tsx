'use client'

import * as React from 'react'
import { 
  BarChart3, 
  Download, 
  Users, 
  Calendar, 
  ClipboardCheck, 
  FileText,
  FileSpreadsheet,
  TrendingUp,
  AlertCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Share2
} from 'lucide-react'
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  addMonths, 
  subMonths 
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { 
  StatsCard, 
  EventTypeChart, 
  AttendanceTrendChart,
  RankingList 
} from '@/components/reports/report-components'
import { 
  getDashboardStats, 
  getMemberScaleRankings, 
  getMemberAttendanceRankings,
  getEventTypeDistribution,
  getAttendanceTrend,
  getExportData
} from '@/app/(dashboard)/relatorios/actions'
import { 
  exportToCSV, 
  generateScalePDF, 
  generateAttendancePDF 
} from '@/lib/export-utils'
import { shareReportWhatsApp } from '@/lib/share-utils'
import { useToast } from '@/hooks/use-toast'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export default function RelatoriosPage() {
  const [date, setDate] = React.useState(new Date())
  const [isLoading, setIsLoading] = React.useState(true)
  const [isExporting, setIsExporting] = React.useState(false)
  const [data, setData] = React.useState<any>(null)
  const { toast } = useToast()

  const loadData = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const start = format(startOfMonth(date), 'yyyy-MM-dd')
      const end = format(endOfMonth(date), 'yyyy-MM-dd')

      const [stats, scales, attendance, distribution, trend] = await Promise.all([
        getDashboardStats(start, end),
        getMemberScaleRankings(start, end),
        getMemberAttendanceRankings(start, end),
        getEventTypeDistribution(start, end),
        getAttendanceTrend()
      ])

      setData({ stats, scales, attendance, distribution, trend })
    } catch (error) {
      console.error('Erro ao carregar relatórios:', error)
      toast({ title: 'Erro ao carregar dados', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }, [date])

  React.useEffect(() => {
    loadData()
  }, [loadData])

  const nextMonth = () => setDate(addMonths(date, 1))
  const prevMonth = () => setDate(subMonths(date, 1))

  async function handleExportCSV(type: 'members' | 'scales' | 'attendance') {
    setIsExporting(true)
    try {
      const start = format(startOfMonth(date), 'yyyy-MM-dd')
      const end = format(endOfMonth(date), 'yyyy-MM-dd')
      const exportData = await getExportData(type, start, end)
      exportToCSV(exportData, `relatorio_${type}`)
      toast({ title: 'Sucesso', description: 'Planilha gerada com sucesso.' })
    } finally {
      setIsExporting(false)
    }
  }

  async function handleExportPDF(type: 'scales' | 'attendance') {
    setIsExporting(true)
    try {
      const start = format(startOfMonth(date), 'yyyy-MM-dd')
      const end = format(endOfMonth(date), 'yyyy-MM-dd')
      const exportData = await getExportData(type, start, end)
      const periodTitle = format(date, "MMMM 'de' yyyy", { locale: ptBR })
      
      if (type === 'scales') generateScalePDF(exportData, periodTitle)
      if (type === 'attendance') generateAttendancePDF(exportData, periodTitle)
      
      toast({ title: 'Sucesso', description: 'Relatório PDF gerado.' })
    } finally {
      setIsExporting(false)
    }
  }

  async function handleShareWhatsApp() {
    if (!data) return
    const periodTitle = format(date, "MMMM 'de' yyyy", { locale: ptBR })
    shareReportWhatsApp(data.stats, periodTitle)
    toast({ title: 'Resumo Compartilhado', description: 'Abrindo o WhatsApp...' })
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 rounded-lg bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Relatórios e Inteligência</h1>
          </div>
          <p className="text-muted-foreground text-sm">Analise o desempenho, presença e engajamento da equipe.</p>
        </div>

        {/* Seletor de Período */}
        <div className="flex items-center gap-4 bg-card/40 backdrop-blur-sm p-2 rounded-2xl border border-border/40 shadow-sm">
          <Button variant="ghost" size="icon" onClick={prevMonth} className="h-10 w-10 hover:bg-muted/50 rounded-xl">
            <ChevronLeft className="w-5 h-5 text-muted-foreground" />
          </Button>
          <div className="text-center min-w-[140px]">
            <p className="text-xs font-bold uppercase tracking-widest text-primary/60 mb-0.5">Relatório de</p>
            <p className="text-sm font-bold text-foreground capitalize">
              {format(date, 'MMMM yyyy', { locale: ptBR })}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={nextMonth} className="h-10 w-10 hover:bg-muted/50 rounded-xl">
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-6">
          <div className="w-20 h-20 rounded-full border-[3px] border-primary/10 border-t-primary animate-spin" />
          <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Consolidando dados...</p>
        </div>
      ) : (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {/* Dashboard KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard 
              title="Integrantes" 
              value={data.stats.totalMembers} 
              description={`${data.stats.activeMembers} ativos no momento`}
              icon={<Users className="w-5 h-5" />}
            />
            <StatsCard 
              title="Escalas do Mês" 
              value={data.stats.totalScalesMonth} 
              description="Total de participações individuais"
              icon={<Calendar className="w-5 h-5" />}
              trend={{ value: 12, label: 'vs mês anterior', positive: true }}
            />
            <StatsCard 
              title="Presença Média" 
              value={`${Math.round(data.stats.averageAttendance)}%`} 
              description="Considerando todos os eventos"
              icon={<TrendingUp className="w-5 h-5" />}
            />
            <StatsCard 
              title="Eventos Realizados" 
              value={data.stats.totalEventsMonth} 
              description={`Mês de ${format(date, 'MMMM', { locale: ptBR })}`}
              icon={<ClipboardCheck className="w-5 h-5" />}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Gráficos Recharts */}
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
              <EventTypeChart data={data.distribution} />
              <AttendanceTrendChart data={data.trend} />
            </div>

            {/* Ações de Exportação */}
            <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Download className="w-4 h-4 text-primary" />
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Exportar Dados</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Documentos PDF (Oficiais)</p>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start rounded-xl h-12 border-border/40 hover:bg-primary/5 hover:text-primary transition-all group"
                    onClick={() => handleExportPDF('scales')}
                    disabled={isExporting}
                  >
                    <FileText className="w-4 h-4 mr-3 text-red-500 group-hover:scale-110 transition-transform" />
                    Gerar PDF de Escalas do Mês
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start rounded-xl h-12 border-border/40 hover:bg-primary/5 hover:text-primary transition-all group"
                    onClick={() => handleExportPDF('attendance')}
                    disabled={isExporting}
                  >
                    <FileText className="w-4 h-4 mr-3 text-red-500 group-hover:scale-110 transition-transform" />
                    Relatórios de Presença (PDF)
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start rounded-xl h-12 border-primary/20 text-primary hover:bg-primary/5 transition-all group font-bold"
                    onClick={handleShareWhatsApp}
                    disabled={isLoading}
                  >
                    <Share2 className="w-4 h-4 mr-3 text-primary group-hover:scale-110 transition-transform" />
                    Compartilhar Resumo (Zap)
                  </Button>
                </div>

                <Separator className="bg-border/40" />

                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Planilhas (Administrativo)</p>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start rounded-xl h-12 border-border/40 hover:bg-primary/5 hover:text-primary transition-all group"
                    onClick={() => handleExportCSV('members')}
                    disabled={isExporting}
                  >
                    <FileSpreadsheet className="w-4 h-4 mr-3 text-emerald-500 group-hover:scale-110 transition-transform" />
                    Lista de Integrantes (CSV)
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start rounded-xl h-12 border-border/40 hover:bg-primary/5 hover:text-primary transition-all group"
                    onClick={() => handleExportCSV('attendance')}
                    disabled={isExporting}
                  >
                    <FileSpreadsheet className="w-4 h-4 mr-3 text-emerald-500 group-hover:scale-110 transition-transform" />
                    Histórico de Presença (CSV)
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Rankings e Listas */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <RankingList title="Mais Escalados" data={data.scales.most} />
            <RankingList title="Menos Escalados" data={data.scales.least} />
            <RankingList title="Melhor Presença" data={data.attendance.best} type="percentage" />
            <RankingList title="Mais Faltas" data={data.attendance.worst} type="percentage" />
          </div>

          {/* Aviso Especial Santa Ceia */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex gap-4 items-start">
            <div className="p-2 rounded-lg bg-amber-500 text-white shadow-lg shadow-amber-500/20">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-amber-600">Atenção com a Santa Ceia</p>
              <p className="text-xs text-amber-600/80 mt-1">
                Relatórios de presença em cultos de Santa Ceia são fundamentais para o conselho. 
                Certifique-se de que todas as listas do mês foram finalizadas para que os relatórios PDF sejam precisos.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
