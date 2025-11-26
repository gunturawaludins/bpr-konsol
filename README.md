# 🏦 BPR Merger Nexus

**BPR Merger Nexus** is a comprehensive **Decision Support System (DSS)** designed for the Indonesian Rural Bank (BPR) sector. It facilitates the strategic analysis of bank mergers through historical auditing (**Detective Mode**) and future performance simulation (**Oracle Mode**).

Built with a modern tech stack, this platform runs entirely on the **client-side**, ensuring data privacy and zero-latency processing.

link web : https://e2supervise.info/

## ✨ Key Features

### 🕵️ Detective Mode (Historical Audit)
A purely analytical tool to evaluate past merger performance based on the **OJK TKS (Tingkat Kesehatan Bank)** framework.
* **Data Parsing:** Automatically separates "Pre-Merger" (Individual BPRs) and "Post-Merger" (Realization) data from Excel.
* **Health Analysis (TKS):** Evaluates Risk Profile (NPL, LDR), Rentability (BOPO, ROA), and Capital (KPMM).
* **Visualization:**
    * **Transformation Table:** Side-by-side comparison of "Mathematical Sum" vs. "Actual Realization".
    * **Slope Graphs:** Visualizes efficiency trends (e.g., did BOPO improve after merger?).

### 🔮 Oracle Mode (AI Simulation)
A predictive engine for simulating future mergers using the custom **Hybrid Matrix Delta-Ratio Algorithm**.
* **Robust Learning:** Learns transformation patterns (Multipliers & Deltas) from historical data using **Median** statistics to ignore outliers.
* **Accounting Interlock:** Ensures financial logic consistency (e.g., `Laba` is derived from `Asset * ROA`, `LDR` is derived from `Credit / Fund`).
* **Scenario Analysis:** Compares "Baseline Math" (Simple Sum) vs. "AI Prediction" (Optimized Projection).

---

## 🛠️ Tech Stack

* **Frontend:** [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
* **Language:** [TypeScript](https://www.typescriptlang.org/) (Strict typing for financial accuracy)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/) + [Shadcn UI](https://ui.shadcn.com/)
* **Data Processing:** [SheetJS (xlsx)](https://docs.sheetjs.com/) for advanced Excel parsing.
* **Visualization:** [Recharts](https://recharts.org/) for dynamic financial charts.
* **State Management:** React Context / Hooks.

---

## 🧠 The Algorithm: Hybrid Matrix Delta-Ratio

This project does not use standard "Black-box" Machine Learning. Instead, it uses a **Domain-Specific Algorithm** tailored for small datasets typical in BPR mergers.

### 1. Training Phase (Pattern Extraction)
The system compares the **Mathematical Aggregation ($X$)** of individual banks vs. the **Actual Realization ($Y$)**.
* **For Nominals (Assets, Credit, etc):** Calculates the **Multiplier ($M$)**.
    $$M = Median(Y_{real} / X_{math})$$
* **For Ratios (NPL, BOPO, etc):** Calculates the **Delta ($\Delta$)**.
    $$\Delta = Median(Y_{real} - X_{math})$$

### 2. Simulation Phase (Projection)
* **Nominal Prediction:** $Y_{pred} = X_{new} \times M$
* **Ratio Prediction:** $Y_{pred} = X_{new} + \Delta$

### 3. Accounting Interlock (Validation)
To prevent logical fallacies, derived variables are recalculated:
* $$LDR_{final} = (KYD_{pred} / DPK_{pred}) \times 100\%$$
* $$Laba_{final} = Aset_{pred} \times (ROA_{pred} / 100)$$

---

## 🚀 Getting Started

### Prerequisites
* Node.js (v16 or higher)
* npm or yarn

### Installation

1.  **Clone the repository**
    ```bash
    git clone [https://github.com/gunturawaludins/bpr-merger-nexus.git](https://github.com/gunturawaludins/bpr-merger-nexus.git)
    cd bpr-merger-nexus
    ```

2.  **Install dependencies**
    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Run the development server**
    ```bash
    npm run dev
    # or
    yarn dev
    ```

4.  Open your browser at `http://localhost:5173` (or the port shown in your terminal).

---

## 📂 Excel Format Guide

To ensure the system parses your data correctly, your Excel file must follow this structure:

1.  **Headers:** Must contain columns like `SANDI`, `ANGGOTA`, `TOTAL ASET`, `KYD`, `DPK`, `KPMM`, `NPL`, `ROA`, `BOPO`, `LDR`, `CR`.
2.  **Pre-Merger Data:** Rows of individual BPRs at the top.
3.  **Separator:** A row containing keywords like `"Sesudah"`, `"Setelah"`, or `"Hasil Merger"` (Required for Training/Detective Mode).
4.  **Post-Merger Data:** The single row representing the consolidated entity (Required for Training).

*Example:*
| SANDI | ANGGOTA | TOTAL ASET | NPL | ... |
|-------|---------|------------|-----|-----|
| 001 | PT BPR A | 100000 | 5.0 | ... |
| 002 | PT BPR B | 200000 | 2.0 | ... |
| **---** | **BPR Sesudah Penggabungan** | **295000** | **3.5** | ... |

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

Developed by **Guntur Awaludin Saptadi** as a specialized tool for banking consolidation analysis.
