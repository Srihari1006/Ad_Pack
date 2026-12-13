# AdPack — Advertising Campaign Budget Allocation & Optimization Platform

AdPack is a full-stack SaaS analytics and optimization platform that models marketplace sponsored-listing allocation as a **0/1 Knapsack optimization problem**. It compares a fast **Greedy baseline** against an exact **0/1 Knapsack Dynamic Programming (DP)** solver across expected revenue, budget utilization, execution time, and memory usage.

---

## 1. Project Introduction

Digital advertising marketplaces continuously receive campaign promotion requests from sellers. Given a fixed total advertising budget $B$, AdPack selects the subset of campaigns that maximizes total expected revenue without exceeding $B$, selecting each campaign at most once.

## 2. Problem Statement

Given $n$ advertising campaigns where each campaign $i \in \{1, \dots, n\}$ has:
- Unique ID `id`
- Campaign name `name`
- Non-negative integer advertising cost $c_i$
- Non-negative integer expected revenue $r_i$

and a fixed integer budget $B \ge 0$, select binary decision variables $x_i \in \{0, 1\}$ to:

$$\text{Maximize } \sum_{i=1}^{n} r_i x_i \quad \text{subject to} \quad \sum_{i=1}^{n} c_i x_i \le B, \quad x_i \in \{0, 1\}$$

## 3. Real-World Use Case

In an e-commerce **marketplace sponsored-listing allocator**, sellers submit paid promotion requests for products with estimated campaign costs and expected revenue returns. Because the marketplace has a capped promotional budget $B$, AdPack determines which sponsored campaigns to fund to maximize estimated return while demonstrating why greedy ratio heuristics can leave revenue on the table.

## 4. Mathematical Formulation & Worked Example

Consider the official worked example with available budget $B = 10$:

| Campaign | Cost ($c_i$) | Expected Revenue ($r_i$) | Revenue-to-Cost Ratio ($r_i / c_i$) |
| --- | ---: | ---: | ---: |
| **A** | 6 | 10 | 1.6667 |
| **B** | 5 | 6 | 1.2000 |
| **C** | 5 | 6 | 1.2000 |

- **Greedy selection**: Picks **A** first (highest ratio `1.6667`). Remaining budget is `4`, so neither **B** (`5`) nor **C** (`5`) fits. Total cost = **6**, expected revenue = **10**.
- **0/1 Knapsack DP selection**: Skips **A** and selects **B + C**. Combined cost = **10**, expected revenue = **12**. DP achieves **+2 (+20.0%)** more expected revenue.

## 5. Greedy Algorithm Explanation

1. Validate non-negative integer inputs and unique campaign IDs.
2. Rank campaigns:
   - Positive-revenue zero-cost campaigns (`cost == 0, revenue > 0`) are ranked first without dividing by zero.
   - Positive-cost positive-revenue campaigns are sorted in descending order of `expected_revenue / cost`.
   - Zero-revenue campaigns are ranked last.
   - Equal ratios break ties deterministically by preserving original input order.
3. Scan the sorted list once; select any campaign whose cost fits in the remaining budget, otherwise skip it and continue scanning.

## 6. Dynamic Programming Explanation

The 0/1 Knapsack DP solver constructs a 2D integer table `DP[0..n][0..B]` where `DP[i][w]` stores the maximum expected revenue achievable using the first `i` campaigns within integer capacity `w`.

After filling the table, AdPack reconstructs the exact optimal campaign subset by backtracking from `(n, B)`:
- If `DP[i][w] != DP[i - 1][w]`, campaign `i` was selected (`w -= cost[i]`).
- Otherwise, campaign `i` was skipped.

## 7. Algorithm Recurrence

For $i = 1, \dots, n$ and integer capacity $w = 0, \dots, B$:

$$
\text{DP}[i][w] = \begin{cases}
\text{DP}[i-1][w] & \text{if } c_i > w \\
\max\big(\text{DP}[i-1][w],\; r_i + \text{DP}[i-1][w - c_i]\big) & \text{otherwise}
\end{cases}
$$

## 8. Time & Space Complexity

| Algorithm | Time Complexity | Space Complexity | Notes |
| --- | --- | --- | --- |
| **Greedy Baseline** | $O(n \log n)$ | $O(n)$ | Sorting by ratio + linear scan; heuristic (not guaranteed optimal) |
| **0/1 Knapsack DP (2D)** | $O(nB)$ | $O(nB)$ | Optimal for integer budgets; supports clear item reconstruction |
| **Space-Optimized DP (Score Only)** | $O(nB)$ | $O(B)$ | Requires auxiliary predecessor tracking to reconstruct items |

> **Pseudo-polynomial note:** $O(nB)$ depends on the numeric value of $B$. Because representing $B$ in binary takes $b = \log_2(B)$ bits, $O(nB) = O(n \cdot 2^b)$ is exponential in input bit-length. AdPack uses integer budget units and enforces `MAX_DP_BUDGET` to prevent table memory exhaustion.

## 9. Technology Stack

- **Frontend:** React 19, Vite 8, TypeScript (strict), Tailwind CSS v4, React Router, Recharts, Lucide React, Framer Motion, Axios
- **Backend:** Python 3.11, FastAPI, Pydantic v2, Pydantic Settings, Uvicorn, SQLite (`sqlite3`) / JSON persistence
- **Benchmarking & Testing:** `time.perf_counter()`, `tracemalloc`, Pytest, HTTPX TestClient, oxlint

## 10. Architecture

- **Frontend (`frontend/src/`)** separates `api/`, `services/`, `hooks/`, `types/`, `config/`, `layout/`, `components/`, and `pages/`.
- **Backend (`backend/app/`)** cleanly isolates HTTP routes (`api/routes/`) from business orchestration (`services/`), independent algorithm solvers (`algorithms/`), benchmarking (`benchmarking/`), and persistence repositories (`storage/`).

## 11. Folder Structure

```text
ADPack(DSA)/
├── backend/
│   ├── app/
│   │   ├── algorithms/          # base.py, greedy.py, knapsack_dp.py
│   │   ├── api/routes/          # health.py, campaigns.py, optimize.py, benchmark.py
│   │   ├── benchmarking/        # datasets.py, metrics.py, runner.py
│   │   ├── core/                # config.py (Pydantic Settings)
│   │   ├── schemas/             # common.py, campaign.py, optimization.py, benchmark.py
│   │   ├── services/            # campaign_service.py, optimization_service.py, benchmark_service.py
│   │   ├── storage/             # base.py, sqlite_store.py, json_store.py
│   │   └── main.py              # FastAPI app factory & CORS middleware
│   ├── data/benchmarks/         # Saved reproducible benchmark JSON artifacts
│   ├── tests/                   # test_algorithms.py, test_api.py, test_benchmark.py, test_foundation.py
│   ├── .env.example
│   ├── .env.production.example
│   └── requirements.txt
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── api/client.ts
│   │   ├── components/          # ui/, campaigns/, optimization/
│   │   ├── config/              # env.ts, navigation.ts
│   │   ├── hooks/               # ThemeProvider, ToastProvider, WorkspaceProvider, useApiHealth
│   │   ├── layout/              # AppLayout, Sidebar, TopNavbar, MobileNav
│   │   ├── pages/               # Overview, Campaigns, Optimization Studio, Benchmark Lab, Reports, Settings
│   │   ├── services/            # healthService, campaignService, optimizationService, benchmarkService
│   │   └── types/
│   ├── .env.example
│   ├── .env.production.example
│   ├── vercel.json
│   └── vite.config.ts
├── docs/
│   ├── DEMO_GUIDE.md
│   ├── sample-dataset.json
│   └── screenshots/
├── render.yaml
├── start-adpack.ps1             # Windows PowerShell launcher for backend + frontend
└── README.md
```

## 12. API Documentation

Interactive Swagger documentation is available at `/docs` (and ReDoc at `/redoc`).

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Service status, version, storage backend, and algorithm readiness |
| `GET` | `/api/v1/campaigns` | List persisted campaigns with computed `revenue_to_cost_ratio` |
| `POST` | `/api/v1/campaigns` | Create a new campaign (`409` on duplicate ID, `422` on invalid values) |
| `PUT` | `/api/v1/campaigns/{id}` | Update an existing campaign (`404` if missing) |
| `DELETE` | `/api/v1/campaigns/{id}` | Delete a campaign (`204 No Content` or `404`) |
| `POST` | `/api/v1/optimize` | Run Greedy and 0/1 Knapsack DP on supplied campaigns & integer budget |
| `POST` | `/api/v1/benchmark` | Execute reproducible seeded benchmark cases and save dataset artifacts |

## 13. Installation Instructions

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### Frontend

```powershell
cd frontend
npm install
```

## 14. Execution Instructions

### Option A: One-Command PowerShell Launcher (Recommended on Windows)

From the project root in PowerShell:

```powershell
.\start-adpack.ps1
```

If PowerShell script execution is restricted in your current shell session:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-adpack.ps1
```

Optional flags:

```powershell
.\start-adpack.ps1 -CheckOnly                          # Run dependency & port checks only
.\start-adpack.ps1 -BackendPort 8000 -FrontendPort 5173
```

What `start-adpack.ps1` does:
- Verifies `python` (preferring `backend\.venv\Scripts\python.exe`), `node`, `npm`, backend Python packages, and `frontend\node_modules`.
- Preserves existing `.env` files and `backend/data/` user data (never overwrites them; only creates `.env` from `.env.example` if missing).
- Verifies ports `8000` and `5173` are available, launches the FastAPI backend and Vite frontend in two separate terminals, waits for both to respond `200 OK`, and prints the URLs and PIDs.

**To stop services started by `start-adpack.ps1`:**
- Press `Ctrl+C` inside each of the two opened terminal windows and close them, **or** stop them by PID from PowerShell:
  ```powershell
  Stop-Process -Id <BackendPID>, <FrontendPID> -Force
  ```
  (To stop whatever is listening on ports `8000` / `5173` directly:
  `Get-NetTCPConnection -LocalPort 8000,5173 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`)

### Option B: Start & Stop Manually in PowerShell

#### Start Backend (`http://127.0.0.1:8000`)

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

#### Start Frontend (`http://localhost:5173`)

Open a second PowerShell terminal:

```powershell
cd frontend
npm run dev
```

Press `Ctrl+C` in each terminal to stop each server.

### Option C: Start & Stop from VS Code

1. Open the `ADPack(DSA)` folder in VS Code.
2. Open the integrated terminal (`Ctrl+`` `) and choose **PowerShell**.
3. **Quick launch:** Run `.\start-adpack.ps1` to open both services in dedicated windows, **or** use VS Code split terminals (`Ctrl+Shift+5`):
   - **Left terminal (Backend):**
     ```powershell
     cd backend
     .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
     ```
   - **Right terminal (Frontend):**
     ```powershell
     cd frontend
     npm run dev
     ```
4. **Stop in VS Code:** Focus each integrated terminal and press `Ctrl+C` (confirm `Y` if prompted for batch job termination), or click the **Kill Terminal** (trash can) icon in the VS Code terminal list.

### Run Verification Suites

```powershell
# Backend tests (23 tests)
cd backend
.\.venv\Scripts\python.exe -m pytest -v

# Frontend TypeScript build + lint
cd frontend
npm run build
npm run lint
```

## 15. Benchmark Methodology

- Reproducible datasets are generated from `(campaign_count, budget, seed)` using an isolated `random.Random(seed)` instance **before** timing starts.
- Both Greedy and 0/1 Knapsack DP receive the exact same campaign list and integer budget.
- Pure solver execution is measured over `repetitions = 5` using Python `time.perf_counter()`, reporting the **median runtime (ms)** with no console printing inside the timed loop.
- Peak Python allocation estimates are captured via `tracemalloc` (`KB`).
- Every run persists its exact generated input campaigns, seed, and measured results to `backend/data/benchmarks/`.

## 16. Actual Benchmark Results

Measured locally on Windows (`Python 3.11.9`, `repetitions = 5`, artifact: `backend/data/benchmarks/benchmark_20261212T061115Z.json`):

| Dataset | $n$ | $B$ | Seed | Greedy Rev | DP Rev | Revenue Gap | Improvement | Greedy Median (ms) | DP Median (ms) | Greedy Est. Peak (KB) | DP Est. Peak (KB) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Small (n=10, B=50)** | 10 | 50 | 101 | 110 | 110 | +0 | 0.0% | 0.0505 | 0.2129 | 1.00 | 5.59 |
| **Small (n=10, B=100)** | 10 | 100 | 102 | 169 | 207 | **+38** | **+22.49%** | 0.0333 | 0.2501 | 1.05 | 9.66 |
| **Medium (n=20, B=250)** | 20 | 250 | 202 | 579 | 579 | +0 | 0.0% | 0.0724 | 6.2350 | 3.94 | 57.59 |
| **Large (n=30, B=500)** | 30 | 500 | 303 | 1175 | 1175 | +0 | 0.0% | 0.2306 | 57.3108 | 4.09 | 178.62 |

> Note: Runtime and memory reflect actual Python execution on the development machine (`tracemalloc` estimates Python heap allocations; exact values vary slightly across runs and hardware).

## 17. Limitations & Future Improvements

- **Integer-only DP capacities:** Costs and budgets must be integers (e.g., paise/cents or scaled integer units); floating-point budgets are intentionally disallowed for exact table indexing.
- **Pseudo-polynomial scaling:** Very large budgets $B$ increase $O(nB)$ runtime and 2D table memory; `MAX_DP_BUDGET` (default `100,000`) guards against excessive allocation.
- **Estimated expected revenue:** Expected revenue values are campaign estimates rather than guaranteed realized ad revenue.
- **Future enhancements:** Multi-period campaign scheduling, server-side optimization history persistence in SQLite, and 1D-space DP with checkpoint reconstruction for ultra-high budgets.

---

## Screenshots

- [Overview Dashboard](docs/screenshots/01-overview-dashboard.png)
- [Campaign Manager](docs/screenshots/02-campaign-manager.png)
- [Optimization Studio (Greedy vs. 0/1 Knapsack DP)](docs/screenshots/03-optimization-studio-comparison.png)
- [Benchmark Lab](docs/screenshots/04-benchmark-lab.png)
- [Reports & History](docs/screenshots/05-reports-history.png)
- [Settings (Light Theme)](docs/screenshots/06-settings-light-theme.png)
