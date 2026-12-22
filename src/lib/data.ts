import { readFile } from "node:fs/promises";
import path from "node:path";
import Papa from "papaparse";

export interface Shipment {
  job_no: string;
  booking_date: string;
  branch: string;
  zone: string;
  salesperson: string;
  customer: string;
  mode: string;
  direction: string;
  origin: string;
  destination: string;
  revenue: number;
  cost: number;
  currency: string;
  invoice_date: string;
  payment_date: string;
  status: string;
  gross_profit: number;
  gp_percent: number | null;
  invoice_before_booking: boolean;
  payment_before_invoice: boolean;
  negative_margin: boolean;
  delivered_without_invoice: boolean;
  unpaid_60_plus_days: boolean;
  days_outstanding: number | null;
}

function toNumber(value: string | undefined): number {
  if (!value || value.trim() === "") return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toNullableNumber(value: string | undefined): number | null {
  if (!value || value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toBoolean(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === "true";
}

export async function getShipments(): Promise<Shipment[]> {
  const filePath = path.join(
    process.cwd(),
    "data",
    "processed",
    "shipments_clean.csv"
  );

  const csvText = await readFile(filePath, "utf-8");

  const result = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  if (result.errors.length > 0) {
    throw new Error(`CSV parsing failed: ${result.errors[0].message}`);
  }

  return result.data.map((row) => ({
    job_no: row.job_no ?? "",
    booking_date: row.booking_date ?? "",
    branch: row.branch ?? "",
    zone: row.zone ?? "",
    salesperson: row.salesperson ?? "",
    customer: row.customer ?? "",
    mode: row.mode ?? "",
    direction: row.direction ?? "",
    origin: row.origin ?? "",
    destination: row.destination ?? "",
    revenue: toNumber(row.revenue),
    cost: toNumber(row.cost),
    currency: row.currency ?? "",
    invoice_date: row.invoice_date ?? "",
    payment_date: row.payment_date ?? "",
    status: row.status ?? "",
    gross_profit: toNumber(row.gross_profit),
    gp_percent: toNullableNumber(row.gp_percent),
    invoice_before_booking: toBoolean(row.invoice_before_booking),
    payment_before_invoice: toBoolean(row.payment_before_invoice),
    negative_margin: toBoolean(row.negative_margin),
    delivered_without_invoice: toBoolean(row.delivered_without_invoice),
    unpaid_60_plus_days: toBoolean(row.unpaid_60_plus_days),
    days_outstanding: toNullableNumber(row.days_outstanding),
  }));
}
