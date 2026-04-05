import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function openWhatsApp(text: string) {
  const url = `https://wa.me/?text=${encodeURIComponent(text)}`
  window.open(url, '_blank')
}

export function shareScaleWhatsApp(event: any, members: any[]) {
  const dateFormatted = format(new Date(event.date), "dd/MM/yyyy")
  
  let message = `*ESCALA: ${event.title.toUpperCase()}*\n`
  message += `📅 Data: ${dateFormatted}\n`
  message += `⏰ Horário: ${event.time}h\n`
  if (event.location) message += `📍 Local: ${event.location}\n`
  message += `\n*EQUIPE ESCALADA:*\n`

  if (members && members.length > 0) {
    members.forEach((m: any) => {
      const instrument = m.instrument?.name || 'Vocal'
      message += `• *${instrument}:* ${m.member?.full_name}\n`
    })
  } else {
    message += `_Nenhum integrante escalado ainda._\n`
  }

  message += `\n_Favor confirmar presença no sistema._`

  openWhatsApp(message)
}

export function shareAttendanceWhatsApp(event: any, records: any[]) {
  const dateFormatted = format(new Date(event.date), "dd/MM/yyyy")
  
  const present = records.filter(r => r.status === 'presente').length
  const late = records.filter(r => r.status === 'atrasado').length
  const absent = records.filter(r => r.status === 'ausente').length

  let message = `*RESUMO DE PRESENÇA: ${event.title.toUpperCase()}*\n`
  message += `📅 Data: ${dateFormatted}\n\n`
  
  message += `✅ *Presentes:* ${present}\n`
  message += `⏰ *Atrasos:* ${late}\n`
  message += `❌ *Ausentes:* ${absent}\n`
  
  if (records.length > 0) {
    message += `\n*DETALHES:*\n`
    records.forEach((r: any) => {
      const statusIcon = r.status === 'presente' ? '✅' : r.status === 'atrasado' ? '⏰' : '❌'
      message += `${statusIcon} ${r.member?.full_name}${r.notes ? ` (${r.notes})` : ''}\n`
    })
  }

  openWhatsApp(message)
}

export function shareReportWhatsApp(stats: any, period: string) {
  let message = `*RELATÓRIO ADMINISTRATIVO - ${period.toUpperCase()}*\n\n`
  
  message += `👥 *Total Integrantes:* ${stats.totalMembers}\n`
  message += `📅 *Escalas no Mês:* ${stats.totalScalesMonth}\n`
  message += `📈 *Presença Média:* ${Math.round(stats.averageAttendance)}%\n`
  message += `📋 *Eventos Realizados:* ${stats.totalEventsMonth}\n\n`
  
  message += `_Resumo gerado via Banda V1.0_`

  openWhatsApp(message)
}
