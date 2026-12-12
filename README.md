# sheets-orders

Mini CRM for a small online shop in Google Sheets + Apps Script, with notifications in Telegram.

Demo project: the shop (coffee and tea) is made up, all data is test data.

## What it does

- **Orders sheet.** A manager types a client and picks a product from the list. The script fills in the order number, date, price and sum, and sends "new order" to Telegram.
- **Statuses.** New, confirmed, shipped, delivered, cancelled, each with its own color. Every status change goes to Telegram.
- **Stock.** When an order is shipped, the products are taken from the stock sheet. If an order is cancelled after that, they go back. Products below the minimum are red, and Telegram gets a message when it happens.
- **Reports.** CRM menu -> report for this month or any period: number of orders, sum, average check, by status, top products, by manager. The report is also sent to Telegram as a PDF.
- **Test data.** One click fills 300 orders for the last 3 months.

Everything is read and written in one `getValues` / `setValues` per edit, so it doesn't slow down on thousands of rows.

## Setup

1. Create a Google Sheet, open Extensions -> Apps Script.
2. Copy the files from `src/` there (or `clasp push`).
3. Reload the sheet, a **CRM** menu appears. Click "Налаштувати таблицю" and allow access.
4. "Підключити Telegram": paste the bot token from @BotFather and your chat id (@userinfobot shows it). Write /start to the bot first.
5. "Заповнити тестовими даними" if you want to try it on demo data.

The token is kept in user properties, it doesn't get into copies of the sheet.

## Not done yet

- collecting orders from several manager sheets into one master sheet
- web form endpoint (`doPost`) for orders from a site
