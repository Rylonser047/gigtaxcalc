"use client";

import { useState, useMemo } from "react";
import { calculateTax, STATE_RATES, type FilingStatus } from "@/lib/taxCalc";

const PLATFORMS = [
  "Uber / Lyft",
  "DoorDash",
  "Instacart",
  "Amazon Flex",
  "TaskRabbit",
  "Fiverr / Upwork",
  "Airbnb",
  "Other / Multiple",
];

function fmt(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

function pct(n: number) {
  return (n * 100).toFixed(1) + "%";
}

export default function Calculator() {
  const [platform, setPlatform] = useState("");
  const [gross, setGross] = useState("");
  const [miles, setMiles] = useState("");
  const [expenses, setExpenses] = useState("");
  const [filing, setFiling] = useState<FilingStatus>("single");
  const [stateAbbr, setStateAbbr] = useState("TX");
  const [quarter, setQuarter] = useState<1 | 2 | 3 | 4>(2);
  const [showResults, setShowResults] = useState(false);

  const stateRate = STATE_RATES.find((s) => s.abbr === stateAbbr)?.rate ?? 0;

  const result = useMemo(() => {
    const g = parseFloat(gross.replace(/,/g, "")) || 0;
    if (g <= 0) return null;
    return calculateTax({
      grossEarnings: g,
      miles: parseFloat(miles.replace(/,/g, "")) || 0,
      otherExpenses: parseFloat(expenses.replace(/,/g, "")) || 0,
      filingStatus: filing,
      stateRate,
      quarterNumber: quarter,
    });
  }, [gross, miles, expenses, filing, stateRate, quarter]);

  const canCalculate = (parseFloat(gross.replace(/,/g, "")) || 0) > 0;

  return (
    <div className="min-h-screen bg-gray-950 font-[var(--font-geist-sans)]">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-sm font-bold text-white">$</div>
          <span className="font-semibold text-white">GigTaxCalc</span>
          <span className="ml-auto text-xs text-gray-500">2025 Tax Year</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-10">
        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Gig Worker Tax Calculator
          </h1>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            Find out exactly how much to set aside for quarterly estimated taxes — and avoid IRS penalties.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {["Uber", "DoorDash", "Instacart", "Freelance", "Lyft", "Airbnb"].map((p) => (
              <span key={p} className="text-xs bg-gray-800 text-gray-400 px-3 py-1 rounded-full">{p}</span>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 sm:p-8 mb-6">
          <h2 className="text-lg font-semibold text-white mb-6">Enter your info</h2>

          <div className="space-y-5">
            {/* Platform */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Platform(s) you work on
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Select a platform</option>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Gross Earnings */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Gross earnings this year <span className="text-emerald-400">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 35000"
                  value={gross}
                  onChange={(e) => setGross(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-gray-600"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Total before expenses. Find this on your 1099-NEC or app dashboard.</p>
            </div>

            {/* Mileage */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Business miles driven <span className="text-gray-500 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 12000"
                  value={miles}
                  onChange={(e) => setMiles(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-gray-600"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-xs">mi</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Worth $0.70/mile in 2025. Biggest deduction for drivers.</p>
            </div>

            {/* Other Expenses */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Other business expenses <span className="text-gray-500 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 800"
                  value={expenses}
                  onChange={(e) => setExpenses(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-gray-600"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Phone bill (work %), hot bags, equipment, supplies, etc.</p>
            </div>

            {/* Filing Status + State */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Filing status</label>
                <select
                  value={filing}
                  onChange={(e) => setFiling(e.target.value as FilingStatus)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="single">Single</option>
                  <option value="married">Married filing jointly</option>
                  <option value="hoh">Head of household</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">State</label>
                <select
                  value={stateAbbr}
                  onChange={(e) => setStateAbbr(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {STATE_RATES.map((s) => (
                    <option key={s.abbr} value={s.abbr}>
                      {s.abbr} {s.rate === 0 ? "(no tax)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quarter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Which quarterly payment are you calculating?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {([1, 2, 3, 4] as const).map((q) => {
                  const labels = ["Q1\nJan–Mar", "Q2\nApr–May", "Q3\nJun–Aug", "Q4\nSep–Dec"];
                  return (
                    <button
                      key={q}
                      onClick={() => setQuarter(q)}
                      className={`rounded-xl py-3 px-2 text-sm font-medium transition-all whitespace-pre-line leading-tight ${
                        quarter === q
                          ? "bg-emerald-500 text-white"
                          : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                      }`}
                    >
                      {labels[q - 1]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            disabled={!canCalculate}
            onClick={() => setShowResults(true)}
            className="mt-8 w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-4 text-base transition-colors"
          >
            Calculate My Taxes →
          </button>
        </div>

        {/* Results */}
        {showResults && result && (
          <div className="space-y-4">
            {/* Big number */}
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 sm:p-8 text-center">
              <p className="text-emerald-400 text-sm font-medium mb-2">Your next quarterly payment</p>
              <p className="text-5xl sm:text-6xl font-bold text-white mb-2">{fmt(result.quarterlyPayment)}</p>
              <p className="text-gray-400 text-sm">{result.nextDueLabel}</p>
              <p className="text-emerald-400/70 text-xs mt-1">Set this aside now to avoid IRS underpayment penalties</p>
            </div>

            {/* Breakdown */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h3 className="font-semibold text-white mb-4">Annual tax breakdown</h3>
              <div className="space-y-3">
                <Row label="Gross earnings" value={fmt(result.netSEIncome + result.totalDeductions)} />
                {result.mileageDeduction > 0 && (
                  <Row label={`Mileage deduction (${fmt(result.mileageDeduction)})`} value={`−${fmt(result.mileageDeduction)}`} accent />
                )}
                {result.totalDeductions - result.mileageDeduction > 0 && (
                  <Row label="Other expense deductions" value={`−${fmt(result.totalDeductions - result.mileageDeduction)}`} accent />
                )}
                <div className="border-t border-gray-800 pt-3">
                  <Row label="Net self-employment income" value={fmt(result.netSEIncome)} bold />
                </div>
                <div className="border-t border-gray-800 pt-3 space-y-3">
                  <Row label="Self-employment tax (15.3%)" value={fmt(result.seTax)} red />
                  <Row label="Federal income tax" value={fmt(result.federalIncomeTax)} red />
                  {result.stateTax > 0 && (
                    <Row label={`${stateAbbr} state income tax`} value={fmt(result.stateTax)} red />
                  )}
                </div>
                <div className="border-t border-gray-800 pt-3">
                  <Row label="Total annual tax" value={fmt(result.totalAnnualTax)} bold />
                  <Row label={`Effective tax rate`} value={pct(result.effectiveRate)} />
                </div>
              </div>
            </div>

            {/* Quarterly schedule */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h3 className="font-semibold text-white mb-4">2025 quarterly payment schedule</h3>
              <div className="space-y-2">
                {[
                  { q: "Q1", period: "Jan–Mar income", due: "April 15, 2026" },
                  { q: "Q2", period: "Apr–May income", due: "June 16, 2026" },
                  { q: "Q3", period: "Jun–Aug income", due: "September 15, 2026" },
                  { q: "Q4", period: "Sep–Dec income", due: "January 15, 2027" },
                ].map(({ q, period, due }) => (
                  <div key={q} className="flex items-center justify-between py-2 px-3 rounded-lg bg-gray-800/50">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-emerald-400 w-6">{q}</span>
                      <span className="text-sm text-gray-400">{period}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-white">{fmt(result.quarterlyPayment)}</div>
                      <div className="text-xs text-gray-500">Due {due}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Affiliate CTA */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h3 className="font-semibold text-white mb-1">Ready to file?</h3>
              <p className="text-sm text-gray-400 mb-4">
                These tools are built specifically for gig workers and self-employed people — they walk you through every deduction automatically.
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                <a
                  href="https://turbotax.intuit.com/personal-taxes/self-employed/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 bg-[#0077C5]/20 border border-[#0077C5]/40 hover:border-[#0077C5] rounded-xl p-4 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#0077C5] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">TT</div>
                  <div>
                    <div className="text-sm font-semibold text-white group-hover:text-[#4FC3F7]">TurboTax Self-Employed</div>
                    <div className="text-xs text-gray-400">Finds every deduction</div>
                  </div>
                </a>
                <a
                  href="https://taxact.com/self-employed"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 bg-green-900/20 border border-green-700/40 hover:border-green-500 rounded-xl p-4 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-green-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">TA</div>
                  <div>
                    <div className="text-sm font-semibold text-white group-hover:text-green-400">TaxAct Self-Employed</div>
                    <div className="text-xs text-gray-400">More affordable option</div>
                  </div>
                </a>
              </div>
            </div>

            {/* Disclaimer */}
            <p className="text-xs text-gray-600 text-center px-4">
              This calculator provides estimates based on 2025 IRS tax brackets and standard deductions. It does not account for all possible deductions, credits, or tax situations. Consult a tax professional for personalized advice.
            </p>

            {/* Recalculate */}
            <button
              onClick={() => { setShowResults(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className="w-full text-sm text-gray-500 hover:text-gray-300 py-2 transition-colors"
            >
              ← Adjust my numbers
            </button>
          </div>
        )}

        {/* SEO content below fold */}
        {!showResults && (
          <div className="mt-12 space-y-8 text-sm text-gray-500">
            <div>
              <h2 className="text-base font-semibold text-gray-300 mb-2">Who needs to pay quarterly estimated taxes?</h2>
              <p>If you expect to owe $1,000 or more in federal taxes from gig work (Uber, DoorDash, Instacart, freelancing, etc.), the IRS requires you to pay quarterly estimated taxes. Missing a payment results in underpayment penalties — even if you pay in full at tax time.</p>
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-300 mb-2">What is self-employment tax?</h2>
              <p>As a gig worker, you pay both the employee and employer share of Social Security and Medicare taxes — totaling 15.3% of your net earnings. This is on top of your regular federal and state income tax. The good news: you can deduct half of it from your taxable income.</p>
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-300 mb-2">The mileage deduction is huge for drivers</h2>
              <p>The 2025 IRS standard mileage rate is $0.70 per mile. If you drive 20,000 miles for DoorDash or Uber in a year, that's a $14,000 deduction — potentially saving you thousands in taxes. Always track your miles with an app like MileIQ or Stride.</p>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-gray-800 mt-16">
        <div className="max-w-3xl mx-auto px-4 py-8 text-center text-xs text-gray-600">
          <p>GigTaxCalc — Free tax estimates for gig workers. Not financial advice.</p>
          <p className="mt-1">2025 tax year • Updated for current IRS brackets and mileage rates</p>
        </div>
      </footer>
    </div>
  );
}

function Row({
  label,
  value,
  bold,
  accent,
  red,
}: {
  label: string;
  value: string;
  bold?: boolean;
  accent?: boolean;
  red?: boolean;
}) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className={bold ? "font-semibold text-white" : "text-gray-400"}>{label}</span>
      <span
        className={
          bold
            ? "font-semibold text-white"
            : accent
            ? "text-emerald-400"
            : red
            ? "text-red-400"
            : "text-gray-300"
        }
      >
        {value}
      </span>
    </div>
  );
}
