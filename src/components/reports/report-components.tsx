'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts'
import { cn } from '@/lib/utils'

// 1. Stats Card
interface StatsCardProps {
  title: string
  value: string | number
  description?: string
  icon: React.ReactNode
  trend?: {
    value: number
    label: string
    positive?: boolean
  }
}

export function StatsCard({ title, value, description, icon, trend }: StatsCardProps) {
  return (
    <Card className="overflow-hidden border-border/40 bg-card/40 backdrop-blur-sm hover:shadow-lg transition-all duration-300">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">{title}</CardTitle>
        <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
        {trend && (
          <div className="mt-4 flex items-center gap-1">
            <span className={cn(
              "text-[10px] font-bold px-1.5 py-0.5 rounded-full",
              trend.positive ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"
            )}>
              {trend.positive ? '+' : ''}{trend.value}%
            </span>
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">
              {trend.label}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// 2. Event Type Distribution Chart
export function EventTypeChart({ data }: { data: any[] }) {
  return (
    <Card className="h-[350px] border-border/40 bg-card/40 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Distribuição de Eventos</CardTitle>
      </CardHeader>
      <CardContent className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="count"
              nameKey="type"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
              itemStyle={{ color: '#fff' }}
            />
            <Legend verticalAlign="bottom" height={36}/>
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// 3. Attendance Trend Chart
export function AttendanceTrendChart({ data }: { data: any[] }) {
  return (
    <Card className="h-[350px] border-border/40 bg-card/40 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Tendência de Presença (%)</CardTitle>
      </CardHeader>
      <CardContent className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorPercentage" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 10, fill: '#64748b' }}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 10, fill: '#64748b' }}
              domain={[0, 100]}
            />
            <Tooltip 
              contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
            />
            <Area 
               type="monotone" 
               dataKey="percentage" 
               stroke="#3b82f6" 
               strokeWidth={3}
               fillOpacity={1} 
               fill="url(#colorPercentage)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// 4. Ranking List
export function RankingList({ title, data, type = 'count' }: { title: string, data: any[], type?: 'count' | 'percentage' }) {
  return (
    <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-bold uppercase tracking-[0.2em] text-primary/60">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.length > 0 ? data.map((item, index) => (
            <div key={item.id} className="flex items-center justify-between group">
              <div className="flex items-center gap-3 min-w-0">
                <div className={cn(
                  "w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold border",
                  index === 0 ? "bg-amber-500/10 text-amber-600 border-amber-500/20" : "bg-muted text-muted-foreground"
                )}>
                  {index + 1}
                </div>
                <span className="text-sm font-medium truncate group-hover:text-primary transition-colors">{item.name}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-bold text-foreground">
                  {type === 'percentage' ? `${Math.round(item.percentage)}%` : item.count}
                </span>
                <div className="w-12 h-1 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      type === 'percentage' 
                        ? (item.percentage > 80 ? "bg-emerald-500" : item.percentage > 50 ? "bg-amber-500" : "bg-rose-500")
                        : "bg-primary"
                    )}
                    style={{ width: `${type === 'percentage' ? item.percentage : (item.count / 10) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )) : (
            <p className="text-xs text-muted-foreground text-center py-4">Sem dados suficientes.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
