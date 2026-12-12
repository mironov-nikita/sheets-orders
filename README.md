# sheets-orders

Simple CRM for a small shop in Google Sheets. Written in Apps Script, sends notifications to Telegram.

This is a demo, the shop and the data are made up.

## What it does

- you add an order (client + product from the list), the script fills in the number, date, price and sum
- order statuses with colors, every change goes to Telegram
- when an order is shipped, the products are taken from the stock sheet, if it's cancelled they come back
- products that are running out are red
- report for a month or any period: sum, average check, top products, managers. Also sent to Telegram as PDF
- test data: 300 orders in one click

## How to run

1. Create a Google Sheet, open Extensions -> Apps Script and copy the files from `src/` (or use `clasp push`)
2. Reload the sheet, open the CRM menu -> "Налаштувати таблицю"
3. CRM -> "Підключити Telegram": bot token and chat id
4. CRM -> "Заповнити тестовими даними" to try it

The bot token is saved in your user properties, not in the code or the sheet.

## Not done

- Telegram part is not tested live yet
- collecting orders from several sheets into one
- orders from a website form
