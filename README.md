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

- **Dashboard Overview:** `![Dashboard Overview](./docs/screenshots/dashboard.png)`
- **Charts & Analytics:** `![Analytics Charts](./docs/screenshots/analytics.png)`
- **Budget Warning State:** `![Budget Alert](./docs/screenshots/budget-alert.png)`

## Known Limitations & Future Improvements

- **No Authentication:** Intentionally omitted so reviewers can clone and test immediately without account setup. Adding JWT-based auth with per-user `userId` scoping is the top production next step.
- **Single Currency:** Amounts are formatted in INR (₹). Future versions can add a user-selectable currency preference.
- **Recurring Transactions:** Scheduled monthly bills and salary entries could be automated via a cron job or recurring transaction schema.
- **Pagination:** Large transaction histories would benefit from server-side cursor or page-based pagination.

## AI Development Experience (Code0)

Below is a summary of how I used **Code0** in VS Code during development:

1. **Task 1 — [e.g., MongoDB Aggregation Pipeline for Monthly Analytics]:**
   - *How Code0 helped:* [Describe the prompt/suggestion you used and what Code0 generated.]
   - *Manual review & adjustments:* [Describe edge cases you verified or refined, such as UTC month boundaries or rounding.]

2. **Task 2 — [e.g., Centralized Express Error-Handling Middleware]:**
   - *How Code0 helped:* [Describe how Code0 assisted with structuring `AppError` and Mongoose error normalization.]
   - *Manual review & adjustments:* [Describe any status-code or payload refinements you made.]

3. **Task 3 — [e.g., Recharts Donut & Bar Chart Components]:**
   - *How Code0 helped:* [Describe how Code0 accelerated responsive chart scaffolding and tooltip formatting.]
   - *Manual review & adjustments:* [Describe how you handled empty-state views and color consistency.]

4. **Task 4 — [e.g., Safe Frontend CSV Export Utility]:**
   - *How Code0 helped:* [Describe how Code0 helped write the Blob download and quote-escaping logic.]
   - *Manual review & adjustments:* [Describe adding UTF-8 BOM support and spreadsheet formula-injection sanitization.]
