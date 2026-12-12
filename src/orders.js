function onEditOrder(e) {
  const sh = e.range.getSheet()
  if (sh.getName() != ORD) return
  const r0 = Math.max(e.range.getRow(), 2), r1 = e.range.getLastRow()
  if (r1 < r0) return
  const c0 = e.range.getColumn(), c1 = e.range.getLastColumn()
  const edited = c => c0 <= c && c <= c1

  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  const ss = SpreadsheetApp.getActive()
  const st = ss.getSheetByName(STOCK)
  const sv = st.getLastRow() > 1 ? st.getRange(2, 1, st.getLastRow() - 1, 4).getValues() : []
  const rows = sh.getRange(r0, 1, r1 - r0 + 1, 12).getValues()
  const msgs = []
  let id = -1, moved = false

  for (const a of rows) {
    if (!a[2] && !a[4]) continue
    const p = sv.find(x => x[0] == a[4])
    if (p && (edited(5) || !a[6])) a[6] = p[1]
    if (a[4]) {
      a[5] = a[5] || 1
      a[7] = a[5] * a[6]
    }

    if (!a[0] && a[2] && a[4]) {
      if (id < 0) id = maxId(sh)
      a[0] = ++id
      a[1] = new Date()
      a[8] = a[8] || ST[0]
      msgs.push(`Нове замовлення №${a[0]}\n${a[2]} ${a[3]}\n${a[4]} x ${a[5]} = ${a[7]} ₴` + (a[9] ? `\nМенеджер: ${a[9]}` : ''))
    } else if (a[0] && edited(9)) {
      msgs.push(`Замовлення №${a[0]} (${a[2]}): ${a[8]}`)
    }

    if (!p || !a[0]) continue
    if (!a[11] && (a[8] == ST[2] || a[8] == ST[3])) {
      p[2] -= a[5]
      a[11] = true
      moved = true
      if (p[2] < p[3]) msgs.push(`Закінчується ${p[0]}: залишилось ${p[2]}`)
    } else if (a[11] && a[8] == ST[4]) {
      p[2] += a[5]
      a[11] = false
      moved = true
    }
  }

  sh.getRange(r0, 1, rows.length, 12).setValues(rows)
  if (moved) st.getRange(2, 1, sv.length, 4).setValues(sv)
  lock.releaseLock()
  msgs.forEach(tg)
}

function maxId(sh) {
  const n = sh.getLastRow() - 1
  if (n < 1) return 0
  return sh.getRange(2, 1, n).getValues().reduce((m, x) => Math.max(m, +x[0] || 0), 0)
}
