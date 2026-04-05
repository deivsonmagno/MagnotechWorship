import { 
  Users, 
  Calendar, 
  Music, 
  TrendingUp, 
  Clock, 
  CheckCircle2,
  ArrowRight,
  Plus,
  Play,
  BarChart3 as BarChartIcon,
  Quote
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { getDashboardStats } from './actions'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

export default async function DashboardPage() {
  const data = await getDashboardStats()

  const stats = [
    {
      title: 'Equipe Ministerial',
      value: data.totalMembers.toString(),
      description: 'Músicos ativos no corpo',
      icon: Users,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10'
    },
    {
      title: 'Escalados no Mês',
      value: data.scalesMonth.toString(),
      description: `Para ${data.eventsMonth} celebrações`,
      icon: Calendar,
      color: 'text-primary',
      bg: 'bg-primary/10'
    },
    {
      title: 'Índice de Excelência',
      value: `${data.averageAttendance}%`,
      description: 'Média de assiduidade',
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10'
    }
  ]

  return (
    <div className="space-y-10 animate-in fade-in duration-1000">
      {/* Welcome Section / Hero */}
      <div className="relative group overflow-hidden rounded-[3rem] border border-white/5 bg-slate-900 shadow-2xl p-8 md:p-12">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -mr-64 -mt-64 group-hover:bg-primary/20 transition-all duration-1000" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px] -ml-32 -mb-32" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-[0.4em]">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(var(--primary),0.8)]" />
              Worship Ecosystem • Real Time
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
              Liderança, foco e <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60 italic underline decoration-primary/20 decoration-8 underline-offset-4">excelência</span>.
            </h1>
            <p className="text-slate-400 text-lg max-w-xl font-medium leading-relaxed">
              Gerencie seu ministério com a precisão que o serviço exige. Painel consolidado para decisões rápidas.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4 bg-white/5 p-4 rounded-[2rem] border border-white/5 backdrop-blur-md">
            <Link href="/eventos">
              <Button className="rounded-2xl h-14 px-8 shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 text-primary-foreground font-black uppercase tracking-widest text-[11px] group border-none">
                <Plus className="w-4 h-4 mr-2 transition-transform group-hover:rotate-90" />
                Criar Agenda
              </Button>
            </Link>
            <Link href="/presenca">
              <Button variant="ghost" className="rounded-2xl h-14 px-8 text-white hover:bg-white/5 font-black uppercase tracking-widest text-[11px] border border-white/10">
                Check-in
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Inspirational Quote Banner */}
      <div className="flex items-center justify-center p-6 bg-gradient-to-b from-primary/5 to-transparent rounded-3xl border-x border-primary/10">
        <div className="flex items-center gap-4 text-primary italic font-medium opacity-80 animate-in zoom-in-95 duration-1000 delay-500">
          <Quote className="w-5 h-5 fill-current opacity-20" />
          <span className="tracking-wide">"Excelência não é opção, é compromisso."</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {stats.map((stat, i) => (
          <Card key={stat.title} className="border-white/5 bg-slate-900/40 backdrop-blur-xl shadow-xl hover:shadow-2xl hover:border-primary/20 transition-all duration-500 group relative overflow-hidden rounded-[2.5rem]">
            <div className={`absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-full ${stat.bg} opacity-20 group-hover:scale-150 transition-transform duration-1000`} />
            <CardHeader className="flex flex-row items-center justify-between pb-2 px-8 pt-8">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{stat.title}</CardTitle>
              <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 border border-white/5 shadow-inner`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </CardHeader>
            <CardContent className="px-8 pb-8">
              <div className="text-5xl font-black tracking-tighter leading-tight text-white">{stat.value}</div>
              <p className="text-[10px] text-slate-500 mt-3 flex items-center gap-2 font-black uppercase tracking-widest">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12 pb-10">
        {/* Agenda Ministerial */}
        <Card className="lg:col-span-8 border-white/5 bg-slate-900/40 backdrop-blur-xl shadow-xl overflow-hidden rounded-[2.5rem]">
          <CardHeader className="border-b border-white/5 bg-white/[0.02] py-8 px-10">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="text-2xl font-black tracking-tight flex items-center gap-2 text-white">
                  <Calendar className="w-6 h-6 text-primary" />
                  Agenda Ministerial
                </CardTitle>
                <CardDescription className="font-bold text-slate-500 uppercase tracking-tight text-[11px]">Próximas celebrações e ensaios</CardDescription>
              </div>
              <Link href="/eventos">
                <Button variant="ghost" size="sm" className="text-primary font-black uppercase tracking-widest text-[10px] hover:bg-primary/10 rounded-xl px-4">
                  Visualizar Agenda <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {data.upcomingEvents.length > 0 ? (
              <div className="divide-y divide-white/5">
                {data.upcomingEvents.map((item) => (
                  <div key={item.id} className="flex items-center gap-6 p-8 hover:bg-white/[0.03] transition-all group px-10">
                    <div className="flex flex-col items-center justify-center min-w-[72px] h-20 rounded-3xl bg-slate-800 border border-white/5 group-hover:border-primary/40 group-hover:bg-primary/10 group-hover:shadow-[0_0_20px_rgba(var(--primary),0.1)] transition-all duration-500">
                      <span className="text-[10px] font-black text-slate-500 group-hover:text-primary transition-colors uppercase tracking-widest">
                        {format(new Date(item.date), "EEE", { locale: ptBR })}
                      </span>
                      <span className="text-2xl font-black text-white group-hover:text-primary transition-colors mt-0.5">
                        {format(new Date(item.date), "dd")}
                      </span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xl font-black text-white group-hover:text-primary transition-colors tracking-tight">{item.title}</h4>
                      <div className="flex items-center gap-4 text-[10px] text-slate-500 font-black uppercase tracking-[0.1em] mt-2">
                        <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-primary" /> {item.time}h</span>
                        <span className="flex items-center gap-1.5 capitalize"><Music className="w-3.5 h-3.5 text-primary" /> {item.type}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {item.scales?.length > 0 ? (
                        <div className="flex flex-col items-end gap-1">
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-black text-[9px] px-3 py-1 rounded-full uppercase tracking-widest shadow-inner">
                            Escalado
                          </span>
                        </div>
                      ) : (
                        <Link href="/escalas">
                          <Button size="sm" className="rounded-xl h-10 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground border-none font-black text-[10px] uppercase tracking-widest px-6 shadow-sm">
                            Escalar
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-24 text-center">
                <div className="w-24 h-24 rounded-[2rem] bg-white/[0.02] flex items-center justify-center mb-6 border border-dashed border-white/10">
                  <Calendar className="w-10 h-10 text-slate-700" />
                </div>
                <p className="font-black text-slate-400 uppercase tracking-[0.2em] text-[10px]">Sem compromissos</p>
                <p className="text-sm text-slate-500 mt-2 font-medium max-w-xs">Nenhum evento registrado para os próximos 7 dias.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Widgets / Side Content */}
        <div className="lg:col-span-4 space-y-8">
          {/* Performance Insight */}
          <Card className="border-none bg-slate-900 shadow-2xl text-white relative overflow-hidden group rounded-[2.5rem]">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />
            <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-primary/10 rounded-full blur-[100px] group-hover:scale-150 transition-transform duration-1000" />
            <CardHeader className="pb-4 px-8 pt-8">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Nível de Serviço</CardTitle>
              <div className="flex flex-col mt-4">
                <span className="text-6xl font-black tracking-tighter leading-none">{data.averageAttendance}%</span>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-2">Média Geral de Assiduidade</span>
              </div>
            </CardHeader>
            <CardContent className="px-8 pb-8">
              <div className="space-y-6 mt-2">
                <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden shadow-inner border border-white/5">
                  <div 
                    className="h-full bg-gradient-to-r from-primary to-primary shadow-[0_0_15px_rgba(var(--primary),0.5)] transition-all duration-[1500ms] ease-out rounded-full" 
                    style={{ width: `${data.averageAttendance}%` }}
                  />
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 italic text-xs text-slate-400 font-medium leading-relaxed">
                  "O louvor ganha força na consistência da equipe e na submissão ao serviço."
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Atalhos Rápidos */}
          <Card className="border-white/5 bg-slate-900/40 backdrop-blur-xl shadow-xl rounded-[2.5rem]">
            <CardHeader className="pb-4 px-8 pt-8">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 flex items-center gap-2">
                <Play className="w-3.5 h-3.5 text-primary" /> Atalhos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-8 pb-8">
              {[
                { label: 'Revisar Inativos', desc: 'Músicos com baixa frequência', icon: Users, href: '/integrantes' },
                { label: 'Relatórios Automáticos', desc: 'Exportar dados para liderança', icon: BarChartIcon, href: '/relatorios' },
              ].map((item, i) => (
                <Link key={i} href={item.href}>
                  <div className="p-5 rounded-3xl bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-300 border border-white/5 group cursor-pointer active:scale-95">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all shadow-xl">
                        <item.icon className="w-5 h-5 transition-transform group-hover:rotate-6" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-black text-white group-hover:text-primary transition-colors uppercase tracking-tight">{item.label}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight truncate">{item.desc}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
