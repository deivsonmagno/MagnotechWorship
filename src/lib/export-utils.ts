import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function exportToCSV(data: any[], filename: string) {
  if (!data || data.length === 0) return

  const headers = Object.keys(data[0]).join(',')
  const rows = data.map(obj => 
    Object.values(obj)
      .map(val => `"${String(val).replace(/"/g, '""')}"`)
      .join(',')
  )

  const csvContent = "\uFEFF" + [headers, ...rows].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}_${format(new Date(), 'yyyy-MM-dd')}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function generateScalePDF(data: any[], title: string) {
  const doc = new jsPDF()
  
  // Header
  doc.setFontSize(22)
  doc.setTextColor(30, 41, 59) // Slate 800
  doc.text('Relatório de Escalas', 14, 22)
  
  doc.setFontSize(10)
  doc.setTextColor(100, 116, 139) // Slate 500
  doc.text(`Gerado em: ${format(new Date(), "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: ptBR })}`, 14, 30)
  doc.text(`Período: ${title}`, 14, 35)

  // Table
  autoTable(doc, {
    startY: 45,
    head: [['Evento', 'Data', 'Horário', 'Integrante', 'Instrumento']],
    body: data.map(item => [
      item.evento, 
      item.data, 
      item.horário, 
      item.integrante, 
      item.instrumento
    ]),
    headStyles: { 
      fillColor: [30, 58, 138], // Deep Blue (Blue 900)
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: 'bold'
    },
    styles: { 
      fontSize: 8,
      cellPadding: 3
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252] // Slate 50
    },
    margin: { top: 45 }
  })

  doc.save(`escalas_${format(new Date(), 'yyyy-MM-dd')}.pdf`)
}

export function generateAttendancePDF(data: any[], title: string) {
  const doc = new jsPDF()
  
  // Header
  doc.setFontSize(22)
  doc.setTextColor(30, 41, 59)
  doc.text('Relatório de Presença', 14, 22)
  
  doc.setFontSize(10)
  doc.setTextColor(100, 116, 139)
  doc.text(`Gerado em: ${format(new Date(), "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: ptBR })}`, 14, 30)
  doc.text(`Período: ${title}`, 14, 35)

  // Table
  autoTable(doc, {
    startY: 45,
    head: [['Evento', 'Data', 'Integrante', 'Status', 'Observação']],
    body: data.map(item => [
      item.evento, 
      item.data, 
      item.integrante, 
      item.status.toUpperCase(),
      item.obs
    ]),
    headStyles: { 
      fillColor: [7, 89, 133], // Indigo/Blue 800
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: 'bold'
    },
    columnStyles: {
      3: { fontStyle: 'bold' } // Status column
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 3) {
        const val = data.cell.raw as string
        if (val === 'ausente') data.cell.styles.textColor = [220, 38, 38] // Red 600
        if (val === 'presente') data.cell.styles.textColor = [5, 150, 105] // Emerald 600
        if (val === 'atrasado') data.cell.styles.textColor = [217, 119, 6] // Amber 600
      }
    },
    styles: { 
      fontSize: 8,
      cellPadding: 3
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    margin: { top: 45 }
  })

  doc.save(`presenca_${format(new Date(), 'yyyy-MM-dd')}.pdf`)
}
