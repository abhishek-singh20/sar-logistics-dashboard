
"use client";

import Link from "next/link";

import { useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend,
} from "recharts";
import {
  LayoutDashboard, TrendingUp, Wallet, BriefcaseBusiness,
  Clock3, AlertTriangle, Search, Ship,
} from "lucide-react";
import type { Shipment } from "@/lib/data";

const money = (value: number, currency: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);

const unique = (rows: Shipment[], key: keyof Shipment) =>
  [...new Set(rows.map((row) => String(row[key])).filter(Boolean))].sort();

export default function Dashboard({ shipments }: { shipments: Shipment[] }) {
  const [currency, setCurrency] = useState("INR");
  const [month, setMonth] = useState("All");
  const [zone, setZone] = useState("All");
  const [branch, setBranch] = useState("All");
  const [salesperson, setSalesperson] = useState("All");
  const [mode, setMode] = useState("All");
  const [direction, setDirection] = useState("All");
  const [search, setSearch] = useState("");

  const months = useMemo(
    () =>
      [...new Set(
        shipments.map((s) => s.booking_date.slice(0, 7)).filter(Boolean)
      )].sort().reverse(),
    [shipments]
  );

  // Main dashboard filters (search is intentionally excluded)
  const filtered = useMemo(
    () =>
      shipments.filter(
        (s) =>
          s.currency === currency &&
          (month === "All" || s.booking_date.startsWith(month)) &&
          (zone === "All" || s.zone === zone) &&
          (branch === "All" || s.branch === branch) &&
          (salesperson === "All" || s.salesperson === salesperson) &&
          (mode === "All" || s.mode === mode) &&
          (direction === "All" || s.direction === direction)
      ),
    [shipments, currency, month, zone, branch, salesperson, mode, direction]
  );

  // Search applies only to the Exception Register
  const searched = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return filtered;

    return filtered.filter((s) =>
      [s.job_no, s.customer, s.origin, s.destination].some((v) =>
        v.toLowerCase().includes(query)
      )
    );
  }, [filtered, search]);

  const kpis = useMemo(() => {
    const revenue = filtered.reduce((sum, s) => sum + s.revenue, 0);
    const cost = filtered.reduce((sum, s) => sum + s.cost, 0);
    const profit = revenue - cost;

    const paid = filtered.filter(
      (s) => s.invoice_date && s.payment_date && !s.payment_before_invoice
    );

    const avgDays = paid.length
      ? paid.reduce(
          (sum, s) =>
            sum +
            (new Date(s.payment_date).getTime() -
              new Date(s.invoice_date).getTime()) /
              86400000,
          0
        ) / paid.length
      : 0;

    return {
      revenue,
      cost,
      profit,
      margin: revenue ? (profit / revenue) * 100 : 0,
      jobs: filtered.length,
      avgDays,
    };
  }, [filtered]);

  const zoneData = useMemo(() => {
    const map = new Map<
      string,
      { zone: string; revenue: number; profit: number }
    >();

    filtered.forEach((s) => {
      const item = map.get(s.zone) ?? {
        zone: s.zone,
        revenue: 0,
        profit: 0,
      };

      item.revenue += s.revenue;
      item.profit += s.gross_profit;
      map.set(s.zone, item);
    });

    return [...map.values()].sort((a, b) => b.revenue - a.revenue);
  }, [filtered]);

  const branchData = useMemo(() => {
    const map = new Map<
      string,
      { branch: string; revenue: number; profit: number }
    >();

    filtered.forEach((s) => {
      const item = map.get(s.branch) ?? {
        branch: s.branch,
        revenue: 0,
        profit: 0,
      };

      item.revenue += s.revenue;
      item.profit += s.gross_profit;
      map.set(s.branch, item);
    });

    return [...map.values()].sort((a, b) => b.revenue - a.revenue);
  }, [filtered]);

  const salesData = useMemo(() => {
    const map = new Map<
      string,
      { name: string; revenue: number; profit: number }
    >();

    filtered.forEach((s) => {
      const item = map.get(s.salesperson) ?? {
        name: s.salesperson,
        revenue: 0,
        profit: 0,
      };

      item.revenue += s.revenue;
      item.profit += s.gross_profit;
      map.set(s.salesperson, item);
    });

    return [...map.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);
  }, [filtered]);

  const exceptions = useMemo(
    () => ({
      negative: filtered.filter((s) => s.negative_margin),
      overdue: filtered.filter((s) => s.unpaid_60_plus_days),
      noInvoice: filtered.filter((s) => s.delivered_without_invoice),
    }),
    [filtered]
  );

  const exceptionRows = useMemo(
    () =>
      searched.filter(
        (s) =>
          s.negative_margin ||
          s.unpaid_60_plus_days ||
          s.delivered_without_invoice
      ),
    [searched]
  );

  const selectClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500";

  const cardClass =
    "rounded-xl border border-slate-200 bg-white p-5 shadow-sm";

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-700 p-2 text-white">
              <Ship size={23} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                SAR Logistics
              </h1>
              <p className="text-xs text-slate-500">
                Sales & Operations Intelligence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <LayoutDashboard size={17} /> Management Dashboard
            </div>
            <Link
              href="/enquiries"
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Enquiry Tracker
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] space-y-6 px-6 py-7">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-blue-700">OVERVIEW</p>
            <h2 className="mt-1 text-2xl font-bold">
              Sales & Operations
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Performance based on cleaned shipment records.
            </p>
          </div>

          <label className="min-w-36 text-xs font-semibold text-slate-500">
            REPORTING CURRENCY
            <select
              className={`${selectClass} mt-1`}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              {["INR", "USD", "AED"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </section>

        <section
          className={`${cardClass} grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6`}
        >
          {[
            ["Month", month, setMonth, ["All", ...months]],
            ["Zone", zone, setZone, ["All", ...unique(shipments, "zone")]],
            ["Branch", branch, setBranch, ["All", ...unique(shipments, "branch")]],
            ["Salesperson", salesperson, setSalesperson, ["All", ...unique(shipments, "salesperson")]],
            ["Mode", mode, setMode, ["All", ...unique(shipments, "mode")]],
            ["Direction", direction, setDirection, ["All", ...unique(shipments, "direction")]],
          ].map(([label, value, setter, options]) => (
            <label
              key={String(label)}
              className="text-xs font-semibold text-slate-500"
            >
              {String(label)}
              <select
                className={`${selectClass} mt-1`}
                value={String(value)}
                onChange={(e) =>
                  (setter as (v: string) => void)(e.target.value)
                }
              >
                {(options as string[]).map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[
            { label: "Total Revenue", value: money(kpis.revenue, currency), icon: Wallet, note: currency },
            { label: "Gross Profit", value: money(kpis.profit, currency), icon: TrendingUp, note: "Revenue − Cost" },
            { label: "Gross Profit %", value: `${kpis.margin.toFixed(2)}%`, icon: TrendingUp, note: "Profit / Revenue" },
            { label: "Total Jobs", value: kpis.jobs.toLocaleString("en-IN"), icon: BriefcaseBusiness, note: "Filtered shipments" },
            { label: "Avg. Payment Days", value: `${kpis.avgDays.toFixed(1)} days`, icon: Clock3, note: "Paid invoices only" },
          ].map((item) => (
            <div key={item.label} className={cardClass}>
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>
                <item.icon size={19} className="text-blue-600" />
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{item.note}</p>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className={cardClass}>
            <h3 className="font-semibold">Zone Performance</h3>
            <p className="mb-5 mt-1 text-xs text-slate-500">
              Revenue and gross profit by zone · {currency}
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={zoneData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="zone" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => money(Number(v), currency)} />
                  <Legend />
                  <Bar dataKey="revenue" name="Revenue" fill="#2563eb" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="profit" name="Gross Profit" fill="#0d9488" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={cardClass}>
            <h3 className="font-semibold">Branch Performance</h3>
            <p className="mb-5 mt-1 text-xs text-slate-500">
              Revenue and gross profit by branch · {currency}
            </p>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={branchData} layout="vertical" margin={{ left: 15, right: 15 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="branch" width={105} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => money(Number(v), currency)} />
                  <Legend />
                  <Bar dataKey="revenue" name="Revenue" fill="#2563eb" radius={[0, 5, 5, 0]} />
                  <Bar dataKey="profit" name="Gross Profit" fill="#0d9488" radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={cardClass}>
            <h3 className="font-semibold">Top Salespeople</h3>
            <p className="mb-5 mt-1 text-xs text-slate-500">
              Ranked by revenue · Top 8 · {currency}
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData} layout="vertical" margin={{ left: 15, right: 15 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" width={105} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => money(Number(v), currency)} />
                  <Bar dataKey="revenue" name="Revenue" fill="#2563eb" radius={[0, 5, 5, 0]} />
                  <Bar dataKey="profit" name="Gross Profit" fill="#0d9488" radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { title: "Negative Margin Jobs", count: exceptions.negative.length, color: "text-red-600", icon: AlertTriangle, detail: "Jobs where cost exceeds revenue" },
            { title: "Invoices 60+ Days Unpaid", count: exceptions.overdue.length, color: "text-amber-600", icon: Clock3, detail: "Invoice date present; payment date missing" },
            { title: "Delivered Without Invoice", count: exceptions.noInvoice.length, color: "text-violet-600", icon: AlertTriangle, detail: "Delivered jobs with no invoice date" },
          ].map((item) => (
            <div key={item.title} className={cardClass}>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600">
                  {item.title}
                </p>
                <item.icon size={19} className={item.color} />
              </div>
              <p className={`mt-3 text-3xl font-bold ${item.color}`}>
                {item.count}
              </p>
              <p className="mt-1 text-xs text-slate-400">{item.detail}</p>
            </div>
          ))}
        </section>

        <section className={cardClass}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">Exception Register</h3>
              <p className="mt-1 text-xs text-slate-500">
                Search and review flagged shipment records.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
                placeholder="Search job or customer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-y border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {["Job No.", "Customer", "Branch", "Salesperson", "Revenue", "Gross Profit", "Exception"].map((h) => (
                    <th key={h} className="px-3 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {exceptionRows.slice(0, 30).map((s) => (
                  <tr key={s.job_no} className="border-b border-slate-100 last:border-0">
                    <td className="px-3 py-3 font-medium">{s.job_no}</td>
                    <td className="px-3 py-3">{s.customer}</td>
                    <td className="px-3 py-3">{s.branch}</td>
                    <td className="px-3 py-3">{s.salesperson}</td>
                    <td className="px-3 py-3">{money(s.revenue, currency)}</td>
                    <td className={`px-3 py-3 font-medium ${s.gross_profit < 0 ? "text-red-600" : ""}`}>
                      {money(s.gross_profit, currency)}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {s.negative_margin && (
                          <span className="rounded bg-red-50 px-2 py-1 text-xs text-red-700">
                            Negative GP
                          </span>
                        )}
                        {s.unpaid_60_plus_days && (
                          <span className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-700">
                            60+ days
                          </span>
                        )}
                        {s.delivered_without_invoice && (
                          <span className="rounded bg-violet-50 px-2 py-1 text-xs text-violet-700">
                            No invoice
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {exceptionRows.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-400">
                No matching exception records.
              </p>
            )}
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Showing up to 30 matching exception records. Counts above reflect all selected dashboard filters, not the search term.
          </p>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400">
          <span>SAR Logistics · Internal analytics prototype</span>
          <span>
            {filtered.length.toLocaleString("en-IN")} records · {currency} reporting
          </span>
        </footer>
      </div>
    </main>
  );
}
