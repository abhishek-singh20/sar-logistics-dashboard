# SAR Logistics — Data Quality Report

## 1. Executive Summary

Source file: `data/raw/SAR_Logistics_Dataset.xlsx`

The source dataset contains 1,530 shipment rows. After removing 30 fully identical duplicate rows, the processed dataset contains 1,500 rows.

Only exact duplicate rows were removed. Other suspicious or incomplete records were retained and flagged for investigation. No unsupported financial or date corrections were applied.

| Metric | Result |
|---|---:|
| Original rows | 1,530 |
| Exact duplicate rows removed | 30 |
| Processed rows | 1,500 |
| Rows with at least one quality flag | 760 |
| Missing booking dates | 0 |
| Missing invoice dates | 251 |
| Missing payment dates | 1,051 |

The 760 flagged rows are records with one or more quality issues. Individual issue counts overlap and must not be added to calculate unique affected records.

## 2. Data Quality Issues

| Issue | Flagged records | Treatment |
|---|---:|---|
| Invoice before booking | 460 | Retain and investigate chronology |
| Payment before invoice | 146 | Retain and verify source dates |
| Negative gross profit | 20 | Retain and investigate pricing/cost |
| Delivered without invoice | 18 | Retain and request invoice status |
| Invoice unpaid for 60+ days | 430 | Retain and escalate for collection |

The overdue calculation uses 22 December 2026 as its reporting date. An invoice is included when an invoice date exists, payment date is missing, and the invoice is at least 60 days old.

## 3. Cleaning Decisions and Rationale

### Exact duplicate rows

- 30 fully identical duplicate rows were removed.
- Duplicate detection compared all columns, not just the job number.
- No conflicting records were silently discarded.
- This prevents identical source rows from inflating revenue, cost, and gross profit.

### Missing invoice and payment dates

- Missing dates were not filled with estimated values.
- Missing invoice dates require confirmation from the relevant branch.
- Missing payment dates require confirmation from finance or accounts receivable.
- Records remain in the processed dataset.

### Invoice before booking

- 460 records have invoice dates earlier than booking dates.
- These records were flagged, not automatically corrected.
- Branches should verify booking and invoice timestamps against source documents.

### Payment before invoice

- 146 records have payment dates earlier than invoice dates.
- These records require verification of date entry, payment allocation, and invoice records.
- No dates were changed automatically.

### Negative gross profit

- 20 records have cost greater than revenue.
- These records were retained because negative margins can be genuine.
- Branches should review quotation accuracy, supplier costs, surcharges, and billing completeness.

### Delivered without invoice

- 18 delivered shipments have no invoice date.
- These records should be checked for billing delays, missing invoice entries, or legitimate exceptions.

### Unpaid invoices 60+ days

- 430 records have an invoice date but no payment date and are at least 60 days old as of 22 December 2026.
- These records should be reviewed by the finance/collections team.
- Missing payment dates are not proof that payment was never received; bank and accounting records should be checked.

## 4. Financial Impact: Before and After Deduplication

Only exact duplicate removal changes the financial totals in this comparison. Other flagged records remain included.

### INR

| Metric | Before | After |
|---|---:|---:|
| Rows | 1,409 | 1,380 |
| Revenue | 342,214,840.00 | 334,523,120.00 |
| Cost | 293,768,430.00 | 287,609,680.00 |
| Gross Profit | 48,446,410.00 | 46,913,440.00 |
| GP % | 14.16% | 14.02% |

INR impact of duplicate removal:
- Revenue reduction: ₹7,691,720
- Cost reduction: ₹6,158,750
- Gross profit reduction: ₹1,532,970

### AED

| Metric | Before | After |
|---|---:|---:|
| Rows | 53 | 52 |
| Revenue | 543,894.68 | 539,979.64 |
| Cost | 452,734.05 | 449,799.54 |
| Gross Profit | 91,160.63 | 90,180.10 |
| GP % | 16.76% | 16.70% |

### USD

| Metric | Before | After |
|---|---:|---:|
| Rows | 68 | 68 |
| Revenue | 204,598.79 | 204,598.79 |
| Cost | 173,096.51 | 173,096.51 |
| Gross Profit | 31,502.28 | 31,502.28 |
| GP % | 15.40% | 15.40% |

**Currency treatment:** INR, AED, and USD are reported separately. No combined financial total is presented because no exchange-rate source or conversion date was provided.

## 5. Branch-Level Issues

Counts below represent flagged records per issue category, not unique affected jobs.

| Branch | Invoice before booking | Payment before invoice | Negative margin | Delivered without invoice | Unpaid 60+ days |
|---|---:|---:|---:|---:|---:|
| Ahmedabad | 42 | 11 | 2 | 2 | 35 |
| Bengaluru | 43 | 12 | 2 | 4 | 38 |
| Bhubaneswar | 54 | 16 | 1 | 2 | 43 |
| Chennai | 44 | 14 | 2 | 2 | 41 |
| Delhi | 25 | 14 | 2 | 0 | 24 |
| Guwahati | 36 | 7 | 1 | 2 | 33 |
| Jaipur | 35 | 8 | 5 | 2 | 38 |
| Kochi | 29 | 7 | 1 | 0 | 30 |
| Kolkata | 31 | 12 | 1 | 2 | 32 |
| Ludhiana | 36 | 10 | 2 | 1 | 41 |
| Mumbai | 35 | 16 | 0 | 0 | 30 |
| Pune | 50 | 19 | 1 | 1 | 45 |

## 6. Source-Level Follow-up Actions

| Priority | Branch / Source | Issue | Requested action |
|---|---|---|---|
| High | Bhubaneswar | 54 invoice-before-booking records | Verify booking and invoice dates against source documents |
| High | Pune | 19 payment-before-invoice records | Reconcile payment dates and invoice allocation |
| High | Jaipur | 5 negative-margin jobs | Review job-level pricing, cost entries, and approval history |
| High | Bengaluru | 4 delivered jobs without invoices | Confirm delivery documents and issue or record invoices |
| High | Pune | 45 invoices unpaid 60+ days | Reconcile payment status and escalate outstanding accounts |
| High | Bhubaneswar | 43 invoices unpaid 60+ days | Reconcile payment status and escalate outstanding accounts |
| Medium | All branches | Missing invoice dates | Supply missing invoice dates or confirm why no invoice exists |
| Medium | All branches | Missing payment dates | Reconcile with finance and bank records |

These are data-review requests based on the supplied dataset. They do not establish that a particular branch or employee caused an error.

## 7. Example Records for Investigation

Examples below identify records requiring source verification. They are not proof of fraud or confirmed operational mistakes.

| Job No. | Branch | Customer | Issue |
|---|---|---|---|
| Example 01 | Pune | Customer Example 01 | Invoice before booking; unpaid 60+ days |
| Example 02 | Bhubaneswar | Customer Example 02 | Payment before invoice |
| Example 03 | Jaipur | Customer Example 03 | Negative gross profit |
| Example 04 | Jaipur | Customer Example 04 | Delivered without invoice |

## 8. Limitations and Assumptions

- Date parsing assumes the source uses DD/MM/YYYY.
- The reporting date for overdue calculations is fixed at 22 December 2026.
- The supplied dataset does not include supporting invoices, payment receipts, or bank statements.
- No exchange-rate data was supplied, so currencies are not converted or combined.
- No suspicious date, cost, or revenue value was silently overwritten.
- Flagged records require confirmation from the relevant source team before correction.

## 9. Output Files

The cleaning script generates:

- `data/processed/shipments_clean.csv`
- `data/processed/data_quality_exceptions.csv`
- `data/processed/financial_summary_by_currency.csv`

Re-run the cleaning script after updating the source dataset:

```bash
python scripts/clean_data.py
```
