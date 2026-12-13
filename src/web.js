function doGet() {
  try {
    const st = SpreadsheetApp.getActive().getSheetByName(STOCK)
    const n = st.getLastRow() - 1
    const items = n > 0 ? st.getRange(2, 1, n, 3).getValues().filter(a => a[0]).map(a => ({ name: a[0], price: +a[1], stock: +a[2] })) : []
    return json({ items })
  } catch (er) {
    return json({ items: [] })
  }
}

function doPost(e) {
  try {
    return json(order(JSON.parse(e.postData.contents)))
  } catch (er) {
    return json({ ok: false, error: 'bad' })
  }
}

function order(d) {
  if (d.website) return { ok: true, ids: [0] }
  const s = x => String(x || '').trim().slice(0, 300)
  const txt = x => /^[=+\-@]/.test(x) ? "'" + x : x
  const name = s(d.name).slice(0, 60), phone = s(d.phone).replace(/[^\d+]/g, '').slice(0, 15)
  const city = s(d.city).slice(0, 60), np = s(d.np).slice(0, 40), comment = s(d.comment)
  const want = Object.entries(d.items || {}).filter(([k, q]) => q > 0).slice(0, 20)
  if (name.length < 2 || !/^(\+?380|0)\d{9}$/.test(phone) || !city || !np || !want.length) return { ok: false, error: 'bad' }

  const c = CacheService.getScriptCache(), key = 'm' + Math.floor(Date.now() / 60000), cnt = +(c.get(key) || 0)
  if (cnt >= 3) return { ok: false, error: 'busy' }
  c.put(key, String(cnt + 1), 120)

  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  const ss = SpreadsheetApp.getActive()
  const o = ss.getSheetByName(ORD), st = ss.getSheetByName(STOCK)
  const sv = st.getRange(2, 1, Math.max(st.getLastRow() - 1, 1), 3).getValues()
  const rows = []
  let id = maxId(o)
  for (const [k, q0] of want) {
    const p = sv.find(x => x[0] == k)
    const q = Math.floor(+q0)
    if (!p || !q || q > 20 || q > p[2]) {
      lock.releaseLock()
      return { ok: false, error: 'stock', name: String(k).slice(0, 60) }
    }
    rows.push([++id, new Date(), txt(name), "'" + phone, k, q, p[1], q * p[1], ST[0], 'сайт', txt(`${city}, НП ${np}` + (comment ? `. ${comment}` : '')), ''])
  }
  o.getRange(o.getLastRow() + 1, 1, rows.length, 12).setValues(rows)
  lock.releaseLock()

  const sum = rows.reduce((t, a) => t + a[7], 0)
  tg(`Замовлення з сайту №${rows.map(a => a[0]).join(', ')}\n${name} ${phone}\n${city}, НП ${np}\n` +
    rows.map(a => `${a[4]} x ${a[5]} = ${a[7]} ₴`).join('\n') + `\nРазом: ${sum} ₴` + (comment ? `\nКоментар: ${comment}` : ''))
  return { ok: true, ids: rows.map(a => a[0]) }
}

function json(x) {
  return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON)
}
