# sheets-orders

Small crm for a shop in google sheets, written in apps script. Orders, stock and reports, notifications go to telegram.

When you add an order (client and product from the list) the script fills number, date, price and sum automaticaly. Status changed to shipped - it takes the items from the stock sheet, cancelled - puts them back. Report for this month or any period, it also sends it to telegram as pdf. There is a button that fills 300 test orders so you can try it.

web.js is for the site ([coffee-landing](https://github.com/mironov-nikita/coffee-landing)), doGet gives the catalog and doPost takes orders

To run: create a google sheet, Extensions > Apps Script, copy files from `src/` there (or `clasp push`). Reload the sheet, in CRM menu click "Налаштувати таблицю", then "Підключити Telegram" and paste bot token and chat id. Token is stored in user properties, not in the sheet.

TODO: collect orders from several sheets into one
