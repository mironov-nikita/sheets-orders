function monthReport() {
  const d = new Date()
  report(new Date(d.getFullYear(), d.getMonth(), 1), new Date(d.getFullYear(), d.getMonth() + 1, 1))
}

function periodReport() {
  const ui = SpreadsheetApp.getUi()
  const a = ui.prompt('Період, наприклад 01.11.2026-30.11.2026', ui.ButtonSet.OK_CANCEL)
  if (a.getSelectedButton() != ui.Button.OK) return
  const m = a.getResponseText().match(/(\d+)\.(\d+)\.(\d+)\s*-\s*(\d+)\.(\d+)\.(\d+)/)
  if (!m) return ui.alert('Не зрозумів дати')
  report(new Date(m[3], m[2] - 1, m[1]), new Date(m[6], m[5] - 1, +m[4] + 1))
}

function report(fr, to) {
  const ss = SpreadsheetApp.getActive()
  const o = ss.getSheetByName(ORD)
  const n = o.getLastRow() - 1
  const rows = n > 0 ? o.getRange(2, 1, n, 12).getValues().filter(a => a[0] && a[1] >= fr && a[1] < to) : []
  const ok = rows.filter(a => a[8] != ST[4])
  const sum = ok.reduce((s, a) => s + a[7], 0)
  const day = d => Utilities.formatDate(d, ss.getSpreadsheetTimeZone(), 'dd.MM.yyyy')
  const title = `Звіт ${day(fr)} - ${day(new Date(to - 1))}`

  const res = [
    [title, '', ''],
    ['', '', ''],
    ['Замовлень', rows.length, ''],
    ['Сума без скасованих', sum, ''],
    ['Середній чек', ok.length ? Math.round(sum / ok.length) : 0, ''],
    ['Скасовано', rows.length - ok.length, ''],
  ]
  const heads = []
  const block = (head, data) => {
    res.push(['', '', ''])
    heads.push(res.length + 1)
    res.push(head, ...data)
  }
  block(['Статус', 'Замовлень', 'Сума'], group(rows, 8, -1).sort((a, b) => ST.indexOf(a[0]) - ST.indexOf(b[0])))
  block(['Товар', 'Продано, шт', 'Сума'], group(ok, 4, 5).slice(0, 10))
  block(['Менеджер', 'Замовлень', 'Сума'], group(ok, 9, -1))

  const r = ss.getSheetByName(REP) || ss.insertSheet(REP)
  r.clear()
  r.getRange(1, 1, res.length, 3).setValues(res)
  r.getRange('A1').setFontSize(14).setFontWeight('bold')
  r.getRange('B4:B5').setNumberFormat(MONEY)
  r.getRange(8, 3, res.length - 7).setNumberFormat(MONEY)
  heads.forEach(i => r.getRange(i, 1, 1, 3).setFontWeight('bold').setBackground('#f1f3f4'))
  r.setColumnWidth(1, 220)
  r.setColumnWidths(2, 2, 120)
  ss.setActiveSheet(r)
  SpreadsheetApp.flush()

  if (!PropertiesService.getUserProperties().getProperty('token')) return
  if (tgFile(pdf(ss, r, title), `${title}\nСума: ${sum} ₴, замовлень: ${rows.length}`)) ss.toast('Звіт відправлено в Telegram')
}

function group(rows, k, q) {
  const d = {}
  for (const a of rows) {
    const x = a[k] || '-'
    d[x] = d[x] || [x, 0, 0]
    d[x][1] += q < 0 ? 1 : a[q]
    d[x][2] += a[7]
  }
  return Object.values(d).sort((a, b) => b[2] - a[2])
}

function pdf(ss, sh, name) {
  const url = `https://docs.google.com/spreadsheets/d/${ss.getId()}/export?format=pdf&gid=${sh.getSheetId()}` +
    '&size=A4&portrait=true&fitw=true&gridlines=false&sheetnames=false&printtitle=false'
  return UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }).getBlob().setName(name + '.pdf')
}
