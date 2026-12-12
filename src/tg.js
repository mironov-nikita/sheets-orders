function tg(text) {
  return tgSend('sendMessage', { text })
}

function tgFile(blob, caption) {
  return tgSend('sendDocument', { document: blob, caption })
}

function tgSend(method, payload) {
  const p = PropertiesService.getUserProperties().getProperties()
  if (!p.token) return false
  payload.chat_id = p.chat
  const r = UrlFetchApp.fetch(`https://api.telegram.org/bot${p.token}/${method}`, { method: 'post', payload, muteHttpExceptions: true })
  return r.getResponseCode() == 200
}
