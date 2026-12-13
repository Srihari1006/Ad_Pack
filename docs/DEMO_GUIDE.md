# AdPack — Live Demo & Backup Presentation Guide

## 1. Pre-Demo Startup Checklist

### Quick Start (Windows PowerShell)

Run the root launcher from PowerShell (preserves existing `.env` files and database data):

```powershell
.\start-adpack.ps1
```

Or start manually in two terminals / VS Code split terminals (`Ctrl+Shift+5`):

1. Start the FastAPI backend:
   ```powershell
   cd backend
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
   ```
2. Start the React frontend:
   ```powershell
   cd frontend
   npm run dev
   ```
3. Open `http://localhost:5173` and verify the top-right status pill reads **API Connected**.

To stop both services, press `Ctrl+C` in each terminal (or click the Kill Terminal trash icon in VS Code).

## 2. Live Walkthrough Script (5 Minutes)

1. **Overview Dashboard (`/`)**
   - Point out the five live KPI cards: Total Campaigns, Available Budget, Uncapped Potential Revenue, Latest Optimized Revenue, and Budget Utilization.
   - If starting with an empty database, click **Load A/B/C Example** (seeds `A`, `B`, `C` into SQLite and sets budget `B = 10`).
2. **Campaign Manager (`/campaigns`)**
   - Demonstrate search, category/ratio filtering, column sorting, adding a new campaign (with validation & ratio preview), editing, and confirmed deletion.
3. **Optimization Studio (`/studio`)**
   - Confirm budget `B = 10` and campaigns `A` (cost 6, rev 10), `B` (cost 5, rev 6), `C` (cost 5, rev 6) are selected.
   - Click **Run Optimization**.
   - Show the two result panels:
     - **Greedy Baseline**: selects **A** (`cost = 6`, `revenue = 10`, `60%` utilization).
     - **0/1 Knapsack DP**: selects **B + C** (`cost = 10`, `revenue = 12`, `100%` utilization).
   - Highlight the **Allocation Difference Matrix** (`+2` / `+20%` DP gain) and expand the **How AdPack Works** 2D DP backtracking table.
4. **Benchmark Lab (`/benchmarks`)**
   - Show the default matrix (`n=10 / B=50`, `n=10 / B=100`, `n=20 / B=250`, `n=30 / B=500`) and reproducible seeds.
   - Click **Run Benchmark Suite** and highlight the measured runtime, `tracemalloc` memory chart, improvement percentage, and CSV/JSON export buttons. Export the results if a backup artifact is needed.
5. **Reports & History (`/reports`) & Settings (`/settings`)**
   - Inspect the logged optimization run modal and demonstrate Light/Dark theme persistence across browser refresh.

## 3. Backup Demo Procedure (If Network or UI Issues Occur)

1. **Swagger API Backup (`http://127.0.0.1:8000/docs`)**:
   - Paste the `worked_example` or `marketplace_sample` payload from `docs/sample-dataset.json` into `POST /api/v1/optimize`.
2. **CLI / Test Proof**:
   - Run `.\.venv\Scripts\python.exe -m pytest -v` inside `backend/` to show all 23 algorithm, API, and benchmark tests passing.
3. **Offline Screenshots & Benchmark Export**:
   - Present the 6 captured screenshots in `docs/screenshots/`.
   - If benchmark results are available, export them using the CSV and JSON buttons in Benchmark Lab.
