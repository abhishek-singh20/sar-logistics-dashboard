# SAR Logistics — Sales & Operations Dashboard

A shipment-level sales and operations dashboard with a sales enquiry tracker, built for the SAR Logistics assignment. It provides financial KPIs, operational comparisons, shipment and invoice exceptions, and enquiry follow-up management.

## Project Overview

The dashboard transforms the supplied shipment dataset into an interactive reporting interface for sales and operations teams.

### Implemented Features

- Financial KPIs: Total Revenue, Gross Profit, GP%, Total Jobs, and Average Payment Days.
- Currency selector for INR, USD, and AED.
- Filters for month, zone, branch, salesperson, mode, and direction.
- Zone and branch performance comparisons.
- Salesperson ranking by revenue and gross profit.
- Exception summaries for negative-margin jobs, invoices unpaid for 60+ days, and delivered shipments without invoices.
- Searchable exception register.
- Sales Enquiry Tracker at `/enquiries`.
- Add enquiries with customer, contact, mode, origin, destination, expected volume, and follow-up date.
- Track enquiry stages: New, Quoted, Won, and Lost.
- View follow-ups due today and overdue follow-ups.
- Save enquiries in browser localStorage so they remain available after reloads.

### Technology Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Recharts
- PapaParse
- Python, pandas, and openpyxl for data preparation

## Project Structure

```text
sar-logistics-dashboard/
├── data/
│   ├── raw/
│   │   └── SAR_Logistics_Dataset.xlsx
│   └── processed/
│       ├── shipments_clean.csv
│       ├── data_quality_exceptions.csv
│       └── financial_summary_by_currency.csv
├── scripts/
│   └── clean_data.py
├── src/
│   ├── app/
│   │   ├── dashboard.tsx\n│   │   ├── enquiries/\n│   │   │   └── page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── lib/
│       └── data.ts
├── DATA_QUALITY_REPORT.md
└── README.md

## Getting Started

### Requirements
- Node.js 24 or compatible supported version
- npm
- Python 3
- Supplied assignment Excel dataset

### 1. Install dependencies

```bash
npm install

The following commands assume you are running them from the project root.

### 2. Prepare Python environment

`python3 -m venv .venv`

`source .venv/bin/activate`

`pip install pandas openpyxl`

### 3. Prepare the dataset

Place the supplied Excel file at `data/raw/SAR_Logistics_Dataset.xlsx`.

Run `python scripts/clean_data.py` to generate the processed CSV files under `data/processed/`.

The dashboard requires `data/processed/shipments_clean.csv`.

### 4. Start the application

Run `npm run dev` and open http://localhost:3000.

### 5. Verify the application

Run `npx tsc --noEmit`, `npm run lint`, and `npm run build`.

## Data Processing and Cleaning Decisions

The source workbook contains 1,530 shipment rows.

The cleaning process:
1. Parses dates using day-first interpretation.
2. Removes only fully identical duplicate rows.
3. Calculates gross profit and gross-profit percentage.
4. Flags suspicious date sequences, negative margins, delivered shipments without invoices, and invoices unpaid for 60+ days.
5. Retains suspicious records for investigation instead of silently modifying or deleting them.

After removing 30 exact duplicate rows, the processed dataset contains 1,500 rows.

No unsupported currency conversion or financial correction is applied.


## Data Quality Summary

| Metric | Result |
|---|---:|
| Original rows | 1,530 |
| Exact duplicate rows removed | 30 |
| Processed rows | 1,500 |
| Records with at least one quality flag | 760 |
| Missing booking dates | 0 |
| Missing invoice dates | 251 |
| Missing payment dates | 1,051 |
| Invoice before booking | 460 |
| Payment before invoice | 146 |
| Negative gross margin | 20 |
| Delivered without invoice | 18 |
| Unpaid invoices 60+ days | 430 |

The overdue calculation uses 22 December 2026 as its reporting date. Individual issue counts overlap and must not be added to calculate unique affected records.

See [DATA_QUALITY_REPORT.md](DATA_QUALITY_REPORT.md) for examples, branch-level findings, cleaning rationale, and before/after financial summaries.

## Financial Reporting Decisions

- INR, USD, and AED are reported separately.
- Financial totals are not combined across currencies because no verified exchange-rate basis was supplied.
- Gross Profit = Revenue − Cost.
- GP% = Gross Profit / Revenue × 100.
- Average payment days uses records with valid invoice and payment dates. Records where payment precedes invoice are excluded.
- The 60+ days unpaid metric includes records with an invoice date, no payment date, and an invoice age of at least 60 days.

## Architecture and Trade-offs

- The dashboard uses server-side data loading to read the processed CSV.
- Recharts provides data visualizations.
- PapaParse handles CSV parsing.
- Data cleaning is separate from dashboard rendering so preparation can be repeated and audited.
- The prototype uses the supplied dataset rather than a live logistics or accounting system.
- This is a reporting dashboard, not a real-time shipment tracking system.

## Access Control and Production Design

The assignment prototype does not implement authentication or role-based access control. The enquiry tracker currently stores data in the browser's localStorage; it is not shared between users or devices.

For production, the recommended design is:
- Individual authenticated accounts for salespeople and managers.
- Salespeople can access only records assigned to them.
- Branch managers can access records belonging to their branch.
- Regional managers can access records within their assigned zone.
- Administrators can access organization-wide reporting.
- Authorization must be enforced on the server and database-query level, not only by hiding frontend elements.

For the enquiry tracker, a production version should use a persistent database such as PostgreSQL or Supabase with authenticated user accounts. Each enquiry should be associated with a salesperson ID. Database row-level security (RLS) should ensure salespeople can read and update only their own enquiries, while managers receive access according to their branch or zone. Server-side authorization must enforce these rules.

A production version should also include audit logs and secure server-side authorization policies.

## Current Scope and Limitations

- The dashboard uses a static processed dataset.
- The CRM enquiry tracker is implemented at `/enquiries` and stores records in browser localStorage.
- There is no live integration with shipment, invoicing, or payment systems.
- Authentication and user-specific access are not implemented.
- The shipment exception report uses a fixed reporting date in the cleaning script and must be refreshed when the dataset is reprocessed. The CRM follow-up tracker calculates due and overdue enquiries using the browser's current local date.

## Future Improvements

- Add persistent CRM storage and salesperson-specific access.
- Add automated data refresh and scheduled exception reporting.
- Add exportable filtered reports.
- Integrate with operational and accounting systems.
- Add automated tests for data cleaning and KPI calculations.

## Assignment Deliverables

- Data quality findings: [DATA_QUALITY_REPORT.md](DATA_QUALITY_REPORT.md)
- Source cleaning script: `scripts/clean_data.py`
- Dashboard implementation: `src/app/dashboard.tsx`

\n## AI Usage Log

See [AI_LOG.md](AI_LOG.md) for the prompts used during development, documented AI mistakes, and verification approach.
