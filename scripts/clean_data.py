import pandas as pd
from pathlib import Path

INPUT = Path("data/raw/SAR_Logistics_Dataset.xlsx")
OUTPUT_DIR = Path("data/processed")
AS_OF_DATE = pd.Timestamp("2026-12-22")

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Load original dataset
df = pd.read_excel(INPUT)

original_rows = len(df)

# Parse dates using DD/MM/YYYY convention
date_columns = ["booking_date", "invoice_date", "payment_date"]

for col in date_columns:
    df[col] = pd.to_datetime(
        df[col], dayfirst=True, errors="coerce"
    )

# Remove only fully identical duplicate records
df = df.drop_duplicates(keep="first").copy()

# Calculate financial metrics without currency conversion
df["gross_profit"] = df["revenue"] - df["cost"]

df["gp_percent"] = (
    df["gross_profit"] / df["revenue"] * 100
).where(df["revenue"] != 0)

# Create quality flags; do not silently correct suspicious records
df["invoice_before_booking"] = (
    df["invoice_date"] < df["booking_date"]
)

df["payment_before_invoice"] = (
    df["payment_date"] < df["invoice_date"]
)

df["negative_margin"] = df["gross_profit"] < 0

df["delivered_without_invoice"] = (
    df["status"].str.lower().eq("delivered")
    & df["invoice_date"].isna()
)

df["unpaid_60_plus_days"] = (
    df["invoice_date"].notna()
    & df["payment_date"].isna()
    & ((AS_OF_DATE - df["invoice_date"]).dt.days >= 60)
)

df["days_outstanding"] = (
    AS_OF_DATE - df["invoice_date"]
).dt.days.where(df["payment_date"].isna())

# Save cleaned dataset
df.to_csv(OUTPUT_DIR / "shipments_clean.csv", index=False)

# Save rows requiring investigation
flag_columns = [
    "invoice_before_booking",
    "payment_before_invoice",
    "negative_margin",
    "delivered_without_invoice",
    "unpaid_60_plus_days",
]

exceptions = df[df[flag_columns].any(axis=1)].copy()

exceptions.to_csv(
    OUTPUT_DIR / "data_quality_exceptions.csv",
    index=False
)

# Currency-wise financial summary
summary = df.groupby("currency").agg(
    jobs=("job_no", "nunique"),
    revenue=("revenue", "sum"),
    cost=("cost", "sum"),
    gross_profit=("gross_profit", "sum"),
).reset_index()

summary["gp_percent"] = (
    summary["gross_profit"] / summary["revenue"] * 100
).round(2)

summary.to_csv(
    OUTPUT_DIR / "financial_summary_by_currency.csv",
    index=False
)

print("===== CLEANING COMPLETE =====")
print("Original rows:", original_rows)
print("Cleaned rows:", len(df))
print("Duplicate rows removed:", original_rows - len(df))
print("Exception records:", len(exceptions))
print("\n===== FINANCIAL SUMMARY BY CURRENCY =====")
print(summary.to_string(index=False))
print("\nFiles saved in:", OUTPUT_DIR)
