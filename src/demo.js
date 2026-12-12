function fillDemo() {
  const ui = SpreadsheetApp.getUi()
  if (ui.alert('Аркуші Замовлення і Склад будуть перезаписані. Продовжити?', ui.ButtonSet.YES_NO) != ui.Button.YES) return
  const ss = SpreadsheetApp.getActive()
  if (!ss.getSheetByName(ORD)) setup()
  const o = ss.getSheetByName(ORD), s = ss.getSheetByName(STOCK)

  const goods = [
    ['Кава Ефіопія 250 г', 320, 41, 10],
    ['Кава Колумбія 250 г', 290, 35, 10],
    ['Кава Бразилія 1 кг', 890, 12, 5],
    ['Чай Сенча 100 г', 180, 50, 15],
    ['Чай Ассам 100 г', 160, 8, 15],
    ['Турка мідна', 650, 6, 3],
    ['Френч-прес 600 мл', 540, 2, 3],
    ['Подарунковий набір', 990, 15, 5],
  ]
  const names = ['Ірина Коваль', 'Андрій Шевчук', 'Оксана Мельник', 'Дмитро Бойко', 'Наталія Ткаченко',
    'Сергій Кравчук', 'Юлія Бондар', 'Олег Савченко', 'Марина Литвин', 'Віктор Руденко', 'Тетяна Гончар', 'Максим Лисенко']
  const mgr = ['Олена', 'Ігор', 'Марта']
  const rnd = n => Math.floor(Math.random() * n)

  const now = Date.now(), N = 300, res = []
  for (let i = 0; i < N; i++) {
    const d = new Date(now - (N - i) / N * 90 * 864e5 + rnd(36e5))
    const g = goods[rnd(goods.length)], q = 1 + (rnd(4) == 0 ? rnd(3) + 1 : 0)
    const age = (now - d) / 864e5
    let t = age > 7 ? 3 : age > 3 ? 2 + rnd(2) : rnd(3)
    if (rnd(12) == 0) t = 4
    res.push([i + 1, d, names[rnd(names.length)], '+38067' + (1000000 + rnd(9000000)), g[0], q, g[1], q * g[1],
      ST[t], mgr[rnd(mgr.length)], '', t == 2 || t == 3])
  }

  s.getRange(2, 1, s.getMaxRows() - 1, 4).clearContent()
  s.getRange(2, 1, goods.length, 4).setValues(goods)
  o.getRange(2, 1, o.getMaxRows() - 1, 12).clearContent()
  o.getRange(2, 1, N, 12).setValues(res)
  ss.setActiveSheet(o)
  ss.toast(`Додано ${N} замовлень за 3 місяці`)
}
