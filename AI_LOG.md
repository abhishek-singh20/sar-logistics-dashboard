# AI Usage Log — SAR Logistics Dashboard

## AI Assistance

AI tools were used as development assistants for planning, debugging, documentation, and reviewing implementation decisions. All generated suggestions and calculations were checked against the actual project files and source dataset.

## Important Prompts and Tasks

### 1. Dashboard planning
**Prompt summary:** Help structure a logistics sales and operations dashboard based on the assignment requirements, including KPIs, filters, charts, and exception reporting.

**How it was used:** To plan the dashboard components and identify the required operational metrics.

### 2. Dataset analysis
**Prompt summary:** Analyze the supplied shipment dataset, identify duplicates, missing dates, financial anomalies, and date inconsistencies without inventing or silently correcting values.

**How it was used:** To guide the Python cleaning and data quality analysis.

### 3. Data quality documentation
**Prompt summary:** Prepare a data quality report explaining identified issues, cleaning decisions, examples, branch-level patterns, and before/after financial impact.

**How it was used:** To organize verified findings into an auditable report.

### 4. Dashboard implementation and debugging
**Prompt summary:** Help implement a Next.js dashboard with TypeScript, CSV data loading, filters, KPI calculations, and Recharts visualizations.

**How it was used:** To troubleshoot implementation issues and improve the dashboard.

### 5. Documentation and validation
**Prompt summary:** Review the README, setup instructions, project limitations, and validation steps against the implemented project.

**How it was used:** To prepare the project for handover and submission.

## AI Mistakes and Verification

### Mistake 1: Incorrect financial impact calculation
**What happened:** An earlier AI-assisted summary contained an incorrect INR revenue reduction figure after duplicate removal.

**How it was caught:** The before-and-after financial figures were recalculated directly from the source and cleaned datasets.

**Correction:** The verified INR revenue reduction is ₹7,691,720, and the gross-profit reduction is ₹1,532,970.

### Mistake 2: Incorrect Next.js rendering configuration suggestion
**What happened:** An earlier suggestion used `dynamic = "force-dynamic"`, which was incompatible with the project's Next.js 16 Cache Components configuration.

**How it was caught:** The production build exposed the configuration issue.

**Correction:** The page configuration was changed to `export const instant = false`, and the production build was run again successfully.

## Verification Approach

- Recalculated financial summaries using Python and pandas.
- Checked duplicate removal against all source columns.
- Verified exception counts against the processed dataset.
- Ran TypeScript validation using `npx tsc --noEmit`.
- Ran ESLint using `npm run lint`.
- Ran the production build using `npm run build`.

AI-generated suggestions were treated as proposals, not as verified facts. Final implementation decisions and reported figures were checked against the project and dataset.
