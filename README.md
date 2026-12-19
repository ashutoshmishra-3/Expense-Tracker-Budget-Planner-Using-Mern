# Expense Tracker & Budget Planner (MERN Stack)

A full-stack personal finance web application built with MongoDB, Express.js, React.js, and Node.js. It enables users to record income and expenses, set monthly budget targets with visual overspending alerts, explore category-level analytics through interactive charts, and export filtered reports to CSV.

## Features

- **Full Transaction CRUD:** Add, view, edit, and delete income and expense entries with strict client- and server-side validation.
- **Monthly Budget Management:** Set or update a monthly spending cap (`YYYY-MM`) with a dynamic progress bar that transitions into warning (>=80%) and exceeded (>100%) states.
- **Interactive Analytics:** Real-time category expense breakdown (Donut Chart) and Income vs. Expense comparison (Bar Chart) powered by MongoDB Aggregation Pipelines and Recharts.
- **Multi-Criteria Filtering:** Filter transactions by month, type (`income` / `expense`), category, and debounced title search.
- **CSV Report Export:** Download the currently filtered transaction view as a clean, formula-safe UTF-8 CSV file directly from the browser.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, CORS, Dotenv
- **Database:** MongoDB (Local or MongoDB Atlas)

## Architecture

The repository is split into decoupled `/server` and `/client` applications:

- **Backend (`/server`):** Follows an MVC layout (`models/`, `controllers/`, `routes/`, `middleware/`). Centralized error handling (`errorMiddleware.js`) normalizes Mongoose validation errors, invalid ObjectIds, and custom operational errors into consistent JSON responses. Monthly analytics use a single `$facet` MongoDB aggregation pipeline to compute type totals and category breakdowns efficiently.
- **Frontend (`/client`):** Uses a dedicated Axios service layer (`services/api.js`) with response error interceptors, modular UI components (`SummaryCards`, `TransactionForm`, `TransactionTable`, `AnalyticsCharts`, `BudgetModal`), and a standalone CSV utility (`utils/exportReport.js`).

### API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/transactions` | List transactions (supports `month`, `type`, `category`, `search`) |
| `POST` | `/api/transactions` | Create a new transaction |
| `PUT` | `/api/transactions/:id` | Update a transaction by ID |
| `DELETE` | `/api/transactions/:id` | Delete a transaction by ID |
| `GET` | `/api/transactions/analytics?month=YYYY-MM` | Aggregate monthly totals and expense categories |
| `GET` | `/api/budget/:month` | Retrieve budget limit for a month |
| `PUT` | `/api/budget/:month` | Create or update budget limit for a month |

## Setup & Run Instructions

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally or a MongoDB Atlas connection string

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd expense-tracker-mern
```

### 2. Configure & Start the Backend
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MONGO_URI if using MongoDB Atlas
npm run dev
```
The API server starts on `http://localhost:5000`.

### 3. Configure & Start the Frontend
```bash
cd ../client
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173` in your browser.

## Screenshots

> Add screenshots of the running application before submitting.

- **Dashboard Overview:** <img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/fc747d86-d5bf-47f1-a228-20bb4a1b8786" />

- **Budget Warning State Or Charts & Analytics:** <img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/4a3bc0a6-bfb6-426b-a96b-7cd834837112" />

- **Transactions:** <img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/662bfe83-524a-4258-822f-0d5a160788d0" />

## Known Limitations & Future Improvements

- **No Authentication:** Intentionally omitted so reviewers can clone and test immediately without account setup. Adding JWT-based auth with per-user `userId` scoping is the top production next step.
- **Single Currency:** Amounts are formatted in INR (₹). Future versions can add a user-selectable currency preference.
- **Recurring Transactions:** Scheduled monthly bills and salary entries could be automated via a cron job or recurring transaction schema.
- **Pagination:** Large transaction histories would benefit from server-side cursor or page-based pagination.


## AI Development Experience (Code0)

I used **Code0** inside VS Code as an AI coding assistant throughout development to accelerate boilerplate generation, debug edge cases, and review validation logic. Below are the key tasks where Code0 contributed and how I reviewed and refined its output:

1. **MongoDB `$facet` Aggregation Pipeline (`server/controllers/transactionController.js`)**
   - **How Code0 helped:** Used Code0 to draft the `GET /api/transactions/analytics` aggregation pipeline combining income/expense totals and category-wise expense grouping in a single database query.
   - **Manual review & adjustments:** Verified UTC month boundary filtering (`$gte` start of month to `$lt` start of next month) to prevent timezone off-by-one bugs, added 2-decimal rounding (`$round`), and sorted category totals in descending order for cleaner chart presentation.

2. **Centralized Express Error Handling & Validation (`server/middleware/errorMiddleware.js`)**
   - **How Code0 helped:** Prompted Code0 to scaffold a custom `AppError` class and Express error-handling middleware so controllers stay concise and return consistent JSON error payloads.
   - **Manual review & adjustments:** Tested invalid MongoDB ObjectIds (`CastError`), negative/zero transaction amounts, and malformed `YYYY-MM` budget parameters to confirm proper `400` and `404` status codes without leaking stack traces in production mode.

3. **Interactive Recharts Visualizations (`client/src/components/AnalyticsCharts.jsx`)**
   - **How Code0 helped:** Used Code0 to generate the responsive Donut (`PieChart`) and Income vs. Expense (`BarChart`) components with Tailwind card styling and custom `INR` tooltips.
   - **Manual review & adjustments:** Added empty-state fallbacks for months with no recorded expenses, fixed container heights so `ResponsiveContainer` scales cleanly across screen sizes, and verified color contrast between income (emerald) and expense (rose) series.

4. **Formula-Safe CSV Export Utility (`client/src/utils/exportReport.js`)**
   - **How Code0 helped:** Generated the client-side CSV serialization and browser `Blob` download helper for exporting the currently filtered transaction table.
   - **Manual review & adjustments:** Added a UTF-8 BOM prefix (`\uFEFF`) so Microsoft Excel displays characters cleanly, escaped commas/quotes inside transaction notes, and sanitized leading `=`, `+`, `-`, and `@` characters to guard against spreadsheet formula injection.

5. **Debugging Local Setup & Environment Configuration**
   - **How Code0 helped:** Used Code0 to troubleshoot Vite/Node version compatibility and structure `.env.example` files for both `/server` and `/client` so reviewers can configure `MONGO_URI` and `VITE_API_URL` quickly.
   - **Manual review & adjustments:** Verified end-to-end CRUD flows locally against MongoDB and confirmed that updating or deleting a transaction immediately refreshes the summary cards, budget progress bar, and charts.
