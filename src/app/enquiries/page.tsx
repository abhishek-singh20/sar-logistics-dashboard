"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, Plus, Users, CalendarDays, Clock3,
  CheckCircle2, Trash2, ClipboardList,
} from "lucide-react";

type Stage = "New" | "Quoted" | "Won" | "Lost";

interface Enquiry {
  id: string;
  customer: string;
  contact: string;
  mode: string;
  origin: string;
  destination: string;
  volume: string;
  followUpDate: string;
  stage: Stage;
  createdAt: string;
}

const STORAGE_KEY = "sar-logistics-enquiries";

const stages: Stage[] = ["New", "Quoted", "Won", "Lost"];

const stageStyle: Record<Stage, string> = {
  New: "bg-blue-100 text-blue-700",
  Quoted: "bg-amber-100 text-amber-700",
  Won: "bg-emerald-100 text-emerald-700",
  Lost: "bg-red-100 text-red-700",
};

const emptyForm = {
  customer: "",
  contact: "",
  mode: "Road",
  origin: "",
  destination: "",
  volume: "",
  followUpDate: "",
};

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("All");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Restore persisted enquiries during initial client-side hydration.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setEnquiries(parsed as Enquiry[]);
        }
      }
    } catch {
      console.error("Could not load saved enquiries.");
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(enquiries));
    }
  }, [enquiries, loaded]);

  const [today, setToday] = useState("");

  useEffect(() => {
    const localDate = new Date();
    const date = new Date(
      localDate.getTime() - localDate.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
    // Set the browser's local date after client-side hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(date);
  }, []);

  const dueToday = useMemo(
    () =>
      enquiries.filter(
        (e) => e.followUpDate === today && e.stage !== "Won" && e.stage !== "Lost"
      ),
    [enquiries, today]
  );

  const overdue = useMemo(
    () =>
      enquiries.filter(
        (e) => e.followUpDate < today && e.stage !== "Won" && e.stage !== "Lost"
      ),
    [enquiries, today]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return enquiries.filter((e) => {
      const matchesSearch = [
        e.customer, e.contact, e.origin, e.destination,
      ].some((value) => value.toLowerCase().includes(query));

      const matchesStage =
        stageFilter === "All" || e.stage === stageFilter;

      return matchesSearch && matchesStage;
    });
  }, [enquiries, search, stageFilter]);

  function addEnquiry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const newEnquiry: Enquiry = {
      id: crypto.randomUUID(),
      ...form,
      stage: "New",
      createdAt: new Date().toISOString(),
    };

    setEnquiries((previous) => [newEnquiry, ...previous]);
    setForm(emptyForm);
    setShowForm(false);
  }

  function updateStage(id: string, stage: Stage) {
    setEnquiries((previous) =>
      previous.map((e) => e.id === id ? { ...e, stage } : e)
    );
  }

  function deleteEnquiry(id: string) {
    if (!window.confirm("Delete this enquiry?")) return;
    setEnquiries((previous) => previous.filter((e) => e.id !== id));
  }

  const cardClass =
    "rounded-xl border border-slate-200 bg-white p-5 shadow-sm";

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold">SAR Logistics</h1>
            <p className="text-xs text-slate-500">Sales Enquiry Management</p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
          >
            <ArrowLeft size={16} /> Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] space-y-6 px-6 py-7">
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-blue-700">CRM / ENQUIRIES</p>
            <h2 className="mt-1 text-2xl font-bold">Enquiry Tracker</h2>
            <p className="mt-1 text-sm text-slate-500">
              Add, manage and track sales enquiries and follow-ups.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <Plus size={17} />
            Add Enquiry
          </button>
        </section>

        {showForm && (
          <section className={cardClass}>
            <h3 className="mb-4 font-semibold">New Enquiry Details</h3>
            <form onSubmit={addEnquiry} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-xs font-semibold text-slate-600">
                Customer *
                <input
                  required
                  value={form.customer}
                  onChange={(e) => setForm({ ...form, customer: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Customer name"
                />
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Contact *
                <input
                  required
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Phone or email"
                />
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Mode *
                <select
                  value={form.mode}
                  onChange={(e) => setForm({ ...form, mode: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option>Road</option>
                  <option>Air</option>
                  <option>Rail</option>
                  <option>Sea</option>
                </select>
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Expected Volume *
                <input
                  required
                  value={form.volume}
                  onChange={(e) => setForm({ ...form, volume: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  placeholder="e.g. 5 tonnes"
                />
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Origin *
                <input
                  required
                  value={form.origin}
                  onChange={(e) => setForm({ ...form, origin: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Origin city"
                />
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Destination *
                <input
                  required
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Destination city"
                />
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Follow-up Date *
                <input
                  required
                  type="date"
                  min={today}
                  value={form.followUpDate}
                  onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </label>

              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  Save Enquiry
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setForm(emptyForm);
                  }}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className={cardClass}>
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Enquiries</p>
              <Users size={19} className="text-blue-600" />
            </div>
            <p className="mt-3 text-3xl font-bold">{enquiries.length}</p>
          </div>

          <div className={cardClass}>
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Follow-up Today</p>
              <CalendarDays size={19} className="text-blue-600" />
            </div>
            <p className="mt-3 text-3xl font-bold">{dueToday.length}</p>
          </div>

          <div className={cardClass}>
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Overdue Follow-ups</p>
              <Clock3 size={19} className="text-red-600" />
            </div>
            <p className="mt-3 text-3xl font-bold text-red-600">{overdue.length}</p>
          </div>

          <div className={cardClass}>
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Won Enquiries</p>
              <CheckCircle2 size={19} className="text-emerald-600" />
            </div>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {enquiries.filter((e) => e.stage === "Won").length}
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className={cardClass}>
            <h3 className="mb-3 font-semibold">Follow-up Today</h3>
            {dueToday.length === 0 ? (
              <p className="text-sm text-slate-400">No follow-ups due today.</p>
            ) : (
              <div className="space-y-3">
                {dueToday.map((e) => (
                  <div key={e.id} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0">
                    <div>
                      <p className="text-sm font-semibold">{e.customer}</p>
                      <p className="text-xs text-slate-500">{e.contact} · {e.origin} to {e.destination}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${stageStyle[e.stage]}`}>{e.stage}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={cardClass}>
            <h3 className="mb-3 font-semibold text-red-700">Overdue Follow-ups</h3>
            {overdue.length === 0 ? (
              <p className="text-sm text-slate-400">No overdue follow-ups.</p>
            ) : (
              <div className="space-y-3">
                {overdue.map((e) => (
                  <div key={e.id} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0">
                    <div>
                      <p className="text-sm font-semibold">{e.customer}</p>
                      <p className="text-xs text-slate-500">{e.contact} · Due {e.followUpDate}</p>
                    </div>
                    <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">Overdue</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className={cardClass}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">All Enquiries</h3>
              <p className="mt-1 text-xs text-slate-500">Manage enquiry details and sales stages.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search enquiries..."
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="All">All stages</option>
                {stages.map((stage) => <option key={stage}>{stage}</option>)}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="border-y border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {["Customer / Contact", "Route", "Mode", "Volume", "Follow-up", "Stage", "Action"].map((heading) => (
                    <th key={heading} className="px-3 py-3 font-semibold">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-3 py-3">
                      <p className="font-semibold">{e.customer}</p>
                      <p className="text-xs text-slate-500">{e.contact}</p>
                    </td>
                    <td className="px-3 py-3">{e.origin} → {e.destination}</td>
                    <td className="px-3 py-3">{e.mode}</td>
                    <td className="px-3 py-3">{e.volume}</td>
                    <td className="px-3 py-3">{e.followUpDate}</td>
                    <td className="px-3 py-3">
                      <select
                        value={e.stage}
                        onChange={(event) => updateStage(e.id, event.target.value as Stage)}
                        className={`rounded-lg border-0 px-2 py-1.5 text-xs font-semibold ${stageStyle[e.stage]}`}
                      >
                        {stages.map((stage) => <option key={stage}>{stage}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        onClick={() => deleteEnquiry(e.id)}
                        aria-label={`Delete ${e.customer}`}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-10 text-center text-sm text-slate-400">
                      <ClipboardList className="mx-auto mb-2" size={24} />
                      No enquiries found. Add your first enquiry.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            Enquiries are saved in this browser using local storage.
          </p>
        </section>
      </div>
    </main>
  );
}
