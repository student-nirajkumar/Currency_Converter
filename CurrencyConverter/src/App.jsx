import { useState } from "react";

const CURRENCIES = [
  { code: "USD", name: "US Dollar",        flag: "🇺🇸" },
  { code: "EUR", name: "Euro",             flag: "🇪🇺" },
  { code: "INR", name: "Indian Rupee",     flag: "🇮🇳" },
  { code: "GBP", name: "British Pound",    flag: "🇬🇧" },
  { code: "JPY", name: "Japanese Yen",     flag: "🇯🇵" },
  { code: "AUD", name: "Australian Dollar",flag: "🇦🇺" },
  { code: "CAD", name: "Canadian Dollar",  flag: "🇨🇦" },
  { code: "CHF", name: "Swiss Franc",      flag: "🇨🇭" },
  { code: "CNY", name: "Chinese Yuan",     flag: "🇨🇳" },
  { code: "SGD", name: "Singapore Dollar", flag: "🇸🇬" },
  { code: "AED", name: "UAE Dirham",       flag: "🇦🇪" },
  { code: "MYR", name: "Malaysian Ringgit",flag: "🇲🇾" },
];

export default function CurrencyConverter() {
  const [from,      setFrom]      = useState("USD");
  const [to,        setTo]        = useState("INR");
  const [amount,    setAmount]    = useState("1");
  const [result,    setResult]    = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");
  const [rateInfo,  setRateInfo]  = useState(null);

  function swap() {
    setFrom(to);
    setTo(from);
    setResult(null);
    setRateInfo(null);
  }

  async function convert() {
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      setError("Please enter a valid positive amount.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    setRateInfo(null);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          system: `You are a currency exchange rate assistant. 
When asked for exchange rates, use web_search to find current rates.
Respond ONLY with a JSON object (no markdown, no backticks) like:
{"rate": 83.15, "from": "USD", "to": "INR", "source": "source name", "note": "optional context"}
The rate must be the amount of "to" currency per 1 unit of "from" currency.`,
          messages: [{
            role: "user",
            content: `What is the current exchange rate from ${from} to ${to}? Search for it and respond only in JSON format.`
          }]
        })
      });

      const data = await response.json();
      const text = data.content
        .filter(b => b.type === "text")
        .map(b => b.text)
        .join("\n");

      const cleaned = text.replace(/```json|```/g, "").trim();
      const json = JSON.parse(cleaned);
      const rate = parseFloat(json.rate);
      const converted = parseFloat(amount) * rate;

      setResult({ converted, rate, source: json.source, note: json.note });
      setRateInfo({ rate, source: json.source });
    } catch (e) {
      setError("Failed to fetch live rate. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const fromCur = CURRENCIES.find(c => c.code === from);
  const toCur   = CURRENCIES.find(c => c.code === to);

  const inputStyle = {
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 12, padding: "14px 16px", color: "#f1f5f9", fontSize: 18, fontWeight: 700,
    outline: "none", width: "100%", boxSizing: "border-box",
  };
  const selectStyle = {
    ...inputStyle, fontSize: 15, cursor: "pointer",
    backgroundImage: "none",
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg,#0d0d1a 0%,#1a1a35 50%,#0d1a2a 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', sans-serif", padding: "24px 16px" }}>
      <div style={{ width: "100%", maxWidth: 460 }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 44, marginBottom: 8 }}>💱</div>
          <h1 style={{ color: "#f1f5f9", fontSize: 26, fontWeight: 800, margin: 0 }}>Currency Converter</h1>
          <p style={{ color: "#64748b", fontSize: 13, margin: "6px 0 0" }}>Live rates powered by web search</p>
        </div>

        <div style={{ background: "rgba(255,255,255,0.04)", backdropFilter: "blur(12px)", borderRadius: 24, padding: 28, border: "1px solid rgba(255,255,255,0.08)" }}>

          {/* Amount */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ color: "#64748b", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 }}>Amount</label>
            <input
              type="number"
              value={amount}
              onChange={e => { setAmount(e.target.value); setResult(null); }}
              placeholder="Enter amount"
              style={inputStyle}
            />
          </div>

          {/* From / To selectors */}
          <div style={{ display: "flex", gap: 12, alignItems: "flex-end", marginBottom: 20 }}>
            <div style={{ flex: 1 }}>
              <label style={{ color: "#64748b", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 }}>From</label>
              <select value={from} onChange={e => { setFrom(e.target.value); setResult(null); }} style={selectStyle}>
                {CURRENCIES.map(c => (
                  <option key={c.code} value={c.code} style={{ background: "#1e293b" }}>{c.flag} {c.code} — {c.name}</option>
                ))}
              </select>
            </div>

            <button onClick={swap} style={{
              flexShrink: 0, background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.4)",
              borderRadius: 12, padding: "14px 16px", color: "#a5b4fc", fontSize: 20, cursor: "pointer",
              marginBottom: 0,
            }}>⇄</button>

            <div style={{ flex: 1 }}>
              <label style={{ color: "#64748b", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 }}>To</label>
              <select value={to} onChange={e => { setTo(e.target.value); setResult(null); }} style={selectStyle}>
                {CURRENCIES.map(c => (
                  <option key={c.code} value={c.code} style={{ background: "#1e293b" }}>{c.flag} {c.code} — {c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 10, padding: "12px 16px", color: "#fca5a5", fontSize: 13, marginBottom: 16, textAlign: "center" }}>{error}</div>
          )}

          <button onClick={convert} disabled={loading} style={{
            width: "100%", background: loading ? "rgba(99,102,241,0.4)" : "linear-gradient(135deg,#4f46e5,#6366f1)",
            border: "none", borderRadius: 14, padding: "16px", color: "#fff", fontSize: 16, fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}>
            {loading ? (
              <>
                <span style={{ display: "inline-block", width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                Fetching live rate...
              </>
            ) : "Convert →"}
          </button>

          {/* Result */}
          {result && (
            <div style={{ marginTop: 24, background: "linear-gradient(135deg,rgba(99,102,241,0.15),rgba(139,92,246,0.15))", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 16, padding: 24, textAlign: "center" }}>
              <div style={{ color: "#a5b4fc", fontSize: 13, marginBottom: 6 }}>
                {fromCur?.flag} {amount} {from} =
              </div>
              <div style={{ color: "#e0e7ff", fontSize: 44, fontWeight: 900, marginBottom: 4, lineHeight: 1 }}>
                {result.converted.toLocaleString("en-IN", { maximumFractionDigits: 4 })}
              </div>
              <div style={{ color: "#818cf8", fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
                {toCur?.flag} {to}
              </div>
              <div style={{ color: "#64748b", fontSize: 12, borderTop: "1px solid rgba(99,102,241,0.2)", paddingTop: 12 }}>
                1 {from} = {result.rate.toLocaleString("en-IN", { maximumFractionDigits: 6 })} {to}
                {result.source && <span style={{ display: "block", marginTop: 4 }}>Source: {result.source}</span>}
                {result.note && <span style={{ display: "block", marginTop: 2, color: "#475569" }}>{result.note}</span>}
              </div>
            </div>
          )}
        </div>

        {/* Quick pairs */}
        <div style={{ marginTop: 20, background: "rgba(255,255,255,0.03)", borderRadius: 16, padding: 16 }}>
          <div style={{ color: "#475569", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Popular Pairs</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {[["USD","INR"],["EUR","USD"],["GBP","USD"],["USD","JPY"],["AUD","USD"],["USD","SGD"]].map(([f, t]) => (
              <button key={`${f}-${t}`} onClick={() => { setFrom(f); setTo(t); setResult(null); }} style={{
                background: from === f && to === t ? "rgba(99,102,241,0.3)" : "rgba(255,255,255,0.05)",
                border: `1px solid ${from === f && to === t ? "rgba(99,102,241,0.6)" : "rgba(255,255,255,0.08)"}`,
                borderRadius: 8, padding: "6px 12px", color: from === f && to === t ? "#a5b4fc" : "#94a3b8",
                fontSize: 12, cursor: "pointer", fontWeight: 600,
              }}>{f}/{t}</button>
            ))}
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
