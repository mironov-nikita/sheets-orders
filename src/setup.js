const ORD = 'Замовлення', STOCK = 'Склад', REP = 'Звіт'
const ST = ['Новий', 'Підтверджено', 'Відправлено', 'Доставлено', 'Скасовано']
const COLORS = ['#d2e3fc', '#fef7e0', '#fce8b2', '#ceead6', '#e8eaed']
const HEAD = ['№', 'Дата', 'Клієнт', 'Телефон', 'Товар', 'К-сть', 'Ціна', 'Сума', 'Статус', 'Менеджер', 'Коментар', 'Списано']
const MONEY = '#,##0 "₴"'

function onOpen() {
  SpreadsheetApp.getUi().createMenu('CRM')
    .addItem('Налаштувати таблицю', 'setup')
    .addItem('Підключити Telegram', 'setTelegram')
    .addSeparator()
    .addItem('Звіт за цей місяць', 'monthReport')
    .addItem('Звіт за період', 'periodReport')
    .addSeparator()
    .addItem('Заповнити тестовими даними', 'fillDemo')
    .addToUi()
}

function setup() {
  const ss = SpreadsheetApp.getActive()
  const o = ss.getSheetByName(ORD) || ss.insertSheet(ORD)
  const s = ss.getSheetByName(STOCK) || ss.insertSheet(STOCK)
  ss.getSheets().filter(x => x.getName() != ORD && x.getName() != STOCK && x.getLastRow() == 0).forEach(x => ss.deleteSheet(x))

  o.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#f1f3f4')
  o.setFrozenRows(1)
  o.hideColumns(12)
  const n = o.getMaxRows() - 1
  o.getRange(2, 2, n).setNumberFormat('dd.MM.yyyy HH:mm')
  o.getRange(2, 4, n).setNumberFormat('@')
  o.getRange(2, 7, n, 2).setNumberFormat(MONEY)
  o.getRange(2, 5, n).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(s.getRange('A2:A'), true).build())
  o.getRange(2, 9, n).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(ST, true).build())
  o.setConditionalFormatRules(ST.map((x, i) => SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo(x).setBackground(COLORS[i]).setRanges([o.getRange('I2:I')]).build()))
  ;[50, 120, 160, 130, 190, 60, 80, 90, 110, 100, 200].forEach((w, i) => o.setColumnWidth(i + 1, w))

  s.getRange(1, 1, 1, 4).setValues([['Товар', 'Ціна', 'Залишок', 'Мінімум']]).setFontWeight('bold').setBackground('#f1f3f4')
  s.setFrozenRows(1)
  s.getRange('B2:B').setNumberFormat(MONEY)
  s.setConditionalFormatRules([SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($C2<>"",$C2<$D2)').setBackground('#f4c7c3').setRanges([s.getRange('A2:D')]).build()])
  s.setColumnWidth(1, 220)

  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() == 'onEditOrder').forEach(t => ScriptApp.deleteTrigger(t))
  ScriptApp.newTrigger('onEditOrder').forSpreadsheet(ss).onEdit().create()
  ss.setActiveSheet(o)
  ss.toast('Таблиця готова')
}

function setTelegram() {
  const ui = SpreadsheetApp.getUi()
  const a = ui.prompt('Токен бота від @BotFather', ui.ButtonSet.OK_CANCEL)
  if (a.getSelectedButton() != ui.Button.OK) return
  const b = ui.prompt('ID чату, куди слати сповіщення (дізнатись можна у @userinfobot)', ui.ButtonSet.OK_CANCEL)
  if (b.getSelectedButton() != ui.Button.OK) return
  PropertiesService.getUserProperties().setProperties({ token: a.getResponseText().trim(), chat: b.getResponseText().trim() })
  if (tg('CRM підключено. Сюди будуть приходити замовлення і звіти.')) ui.alert('Готово, перевір Telegram')
  else ui.alert('Не вийшло. Перевір токен, ID чату і що ти написав боту /start')
}
