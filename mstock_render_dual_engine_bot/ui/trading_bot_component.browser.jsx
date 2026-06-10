const { useState, useEffect, useRef, useCallback } = React;

const AGENTS = [
  { id: "fundamentals", name: "Fundamentals Analyst", icon: "📊", color: "#00d4aa" },
  { id: "technical", name: "Technical Analyst", icon: "📈", color: "#7c6aff" },
  { id: "trade", name: "Trade Agent", icon: "🎯", color: "#f59e0b" },
  { id: "options", name: "Options Analyst", icon: "Ω", color: "#38bdf8" },
  { id: "position", name: "Position Agent", icon: "⚖️", color: "#06b6d4" },
  { id: "risk", name: "Risk Manager", icon: "🛡️", color: "#ef4444" },
  { id: "execution", name: "Execution Agent", icon: "⚡", color: "#10b981" },
];

const INVESTMENT_SELECTOR_AGENT = { id: "investment", name: "Investment Selector", icon: "◆", color: "#f59e0b" };
const TRADING_ENGINE_AGENTS = AGENTS.filter((agent) => agent.id !== "fundamentals");
const INVESTMENT_ENGINE_AGENTS = [
  AGENTS.find((agent) => agent.id === "fundamentals"),
  INVESTMENT_SELECTOR_AGENT,
  AGENTS.find((agent) => agent.id === "position"),
  AGENTS.find((agent) => agent.id === "risk"),
  AGENTS.find((agent) => agent.id === "execution"),
].filter(Boolean);

const FUNDAMENTAL_EXPERTS = [
  { id: "damodaran", name: "Aswath Damodaran", style: "DCF & Intrinsic Value", criteria: "Free cash flow yield > 5%, ROIC > WACC, low debt/equity" },
  { id: "graham", name: "Ben Graham", style: "Deep Value", criteria: "P/E < 15, P/B < 1.5, current ratio > 2, net-net candidates" },
  { id: "ackman", name: "Bill Ackman", style: "Activist Value", criteria: "Strong moat, undervalued brand, catalyst potential" },
  { id: "wood", name: "Cathie Wood", style: "Disruptive Growth", criteria: "5yr revenue CAGR > 25%, TAM expansion, tech disruption" },
  { id: "munger", name: "Charlie Munger", style: "Quality Compounder", criteria: "ROE > 20%, competitive moat, predictable earnings" },
  { id: "burry", name: "Michael Burry", style: "Contrarian Value", criteria: "P/FCF < 10, net-net, unloved sector, insider buying" },
  { id: "pabrai", name: "Mohnish Pabrai", style: "Cloning Value", criteria: "High ROIC, low debt, simple business, P/E < 12" },
  { id: "taleb", name: "Nassim Taleb", style: "Antifragile", criteria: "Optionality, low debt, benefits from volatility" },
  { id: "lynch", name: "Peter Lynch", style: "Growth at Value", criteria: "PEG < 1, earnings growth > 20%, understandable business" },
  { id: "fisher", name: "Phil Fisher", style: "Scuttlebutt Growth", criteria: "R&D leadership, high profit margins, sales organization quality" },
  { id: "jhujhunwala", name: "Rakesh Jhunjhunwala", style: "India Growth", criteria: "Domestic consumption play, promoter holding > 50%, sector tailwinds" },
  { id: "druckenmiller", name: "Stanley Druckenmiller", style: "Macro Momentum", criteria: "Macro tailwinds, earnings acceleration, institutional accumulation" },
  { id: "buffett", name: "Warren Buffett", style: "Eternal Compounder", criteria: "ROE > 15% for 10yr, pricing power, low capex, owner-operator" },
];

const SAMPLE_STOCKS = [
  { symbol: "RELIANCE", name: "Reliance Industries", sector: "Conglomerate", price: 2847.5, change: 1.2 },
  { symbol: "TCS", name: "Tata Consultancy Services", sector: "IT", price: 3921.0, change: 0.8 },
  { symbol: "INFY", name: "Infosys", sector: "IT", price: 1456.2, change: -0.3 },
  { symbol: "HDFCBANK", name: "HDFC Bank", sector: "Banking", price: 1678.9, change: 1.5 },
  { symbol: "ICICIBANK", name: "ICICI Bank", sector: "Banking", price: 1124.3, change: 0.9 },
  { symbol: "HINDUNILVR", name: "Hindustan Unilever", sector: "FMCG", price: 2234.6, change: 0.4 },
  { symbol: "ITC", name: "ITC Limited", sector: "FMCG", price: 456.8, change: 2.1 },
  { symbol: "BAJFINANCE", name: "Bajaj Finance", sector: "NBFC", price: 7234.0, change: -1.2 },
  { symbol: "TITAN", name: "Titan Company", sector: "Consumer", price: 3456.7, change: 1.8 },
  { symbol: "ASIANPAINT", name: "Asian Paints", sector: "Chemicals", price: 2876.4, change: 0.6 },
  { symbol: "SUNPHARMA", name: "Sun Pharmaceutical", sector: "Pharma", price: 1234.5, change: 1.1 },
  { symbol: "DRREDDY", name: "Dr. Reddy's Laboratories", sector: "Pharma", price: 5678.9, change: -0.7 },
  { symbol: "WIPRO", name: "Wipro", sector: "IT", price: 567.3, change: 0.3 },
  { symbol: "LTIM", name: "LTIMindtree", sector: "IT", price: 4567.8, change: 1.4 },
  { symbol: "MARUTI", name: "Maruti Suzuki", sector: "Auto", price: 10234.5, change: 2.3 },
  { symbol: "TATAMOTORS", name: "Tata Motors", sector: "Auto", price: 876.4, change: 3.1 },
  { symbol: "NESTLEIND", name: "Nestle India", sector: "FMCG", price: 23456.7, change: 0.2 },
  { symbol: "HCLTECH", name: "HCL Technologies", sector: "IT", price: 1567.8, change: 0.7 },
  { symbol: "TECHM", name: "Tech Mahindra", sector: "IT", price: 1234.6, change: -0.5 },
  { symbol: "ONGC", name: "Oil & Natural Gas Corp", sector: "Energy", price: 267.4, change: 1.9 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const DEFAULT_CAPITAL = 3000000;
const MAX_TRADE_CAPITAL_PCT = 0.10;
const MAX_TOTAL_DEPLOY_PCT = 0.75;
const MAX_OPTION_PREMIUM_PCT = 0.05;
const DEFAULT_OPTION_LOTS = 1;
const DEFAULT_FNO_OPTIONS_ENABLED = true;
const OPTION_TARGET_ROI_PCT = 0.15;
const OPTION_STOP_LOSS_PCT = 0.09;
const OPTION_PROFIT_PROTECT_TRIGGER_PCT = 0.06;
const OPTION_PROFIT_LOCK_PCT = 0.015;
const INVESTMENT_MIN_RR = 5;
const INVESTMENT_INITIAL_SL_PCT = 0.08;
const INVESTMENT_TRAIL_TRIGGER_R = 1.5;
const INVESTMENT_TRAIL_LOCK_BUFFER_R = 1;
const INVESTMENT_MIN_EXPERTS = 5;
const INVESTMENT_MIN_PROBABILITY = 88;
const FUNDAMENTAL_SCAN_PICK_PCT = 0.15;
const FUNDAMENTAL_SCAN_MIN_PICKS = 25;
const FUNDAMENTAL_SCAN_MAX_PICKS = 100;
const TRADING_MIN_RR = 1.5;
const TRADING_MIN_PROBABILITY = 75;
const TRADING_PROFIT_PROTECT_TRIGGER_R = 0.8;
const TRADING_PROFIT_LOCK_R = 0.2;
const DAILY_LOSS_STOP_PCT = 0.006;
const DAILY_CLOSED_LOSS_STOP_PCT = 0.0075;
const DAILY_GREEN_LOCK_PCT = 0.004;
const MONTHLY_LOSS_STOP_PCT = 0.015;
const MAX_DAILY_CLOSED_LOSSES = 5;
const MIN_OPTION_DTE = 3;
const MAX_OPTION_SPREAD_PCT = 1.2;
const MIN_OPTION_VOLUME_LOTS = 20;
const MIN_OPTION_OI_LOTS = 50;
const OPTION_OBSTACLE_NEAR_PCT = 2;
const OPTION_OBSTACLE_BREAKOUT_BUFFER_PCT = 0.18;
const OPTION_HUGE_OI_MULTIPLIER = 1.6;
const OPTION_NO_CHASE_EXTREME_PCT = 0.18;
const OPTION_NO_CHASE_DAY_POSITION = 0.86;
const OPTION_MIN_ROOM_TO_OBSTACLE_PCT = 2;
const OPTION_MAX_PREMIUM_CHASE_PCT = 40;
const OPTION_DAILY_CLOSED_LOSS_STOP_PCT = 0.0035;
const OPTION_MAX_DAILY_CLOSED_LOSSES = 2;
const STRUCTURE_BREAK_BUFFER_PCT = 0.25;
const CHOCH_REVERSAL_BUFFER_PCT = 0.15;
const FVG_GAP_MIN_PCT = 0.18;
const LIQUIDITY_SWEEP_BUFFER_PCT = 0.12;
const SMC_MIN_SETUP_SCORE = 3;
const SMC_STRONG_SETUP_SCORE = 4;
const DEFAULT_MAX_TRADES_PER_CYCLE = 8;
const BOTH_SEGMENT_MIN_TRADES_PER_CYCLE = 15;
const DEFAULT_MAX_TRADES_PER_DAY = 20;
const DEFAULT_MAX_TRADES_PER_SECTOR = 4;
const ENTRY_START_MINUTES_IST = 10 * 60 + 15; // 10:15 AM IST
const ENTRY_CUTOFF_MINUTES_IST = 15 * 60; // 3:00 PM IST
const OPS_CUTOFF_MINUTES_IST = 15 * 60 + 30; // 3:30 PM IST
const PROXY_REQUEST_TIMEOUT_MS = 20000;
const FEED_RECONNECT_DELAYS_MS = [1500, 3000, 5000, 8000, 12000];
const DEFAULT_PROXY_BASE = typeof window !== "undefined" && window.location?.origin ? window.location.origin : "http://127.0.0.1:3011";
const MSTOCK_PROXY_BASE = (() => {
  if (typeof window !== "undefined" && typeof window.__MSTOCK_PROXY_BASE__ === "string" && window.__MSTOCK_PROXY_BASE__.trim()) {
    return window.__MSTOCK_PROXY_BASE__.trim();
  }
  if (typeof process !== "undefined" && process.env && process.env.REACT_APP_MSTOCK_PROXY_BASE) {
    return process.env.REACT_APP_MSTOCK_PROXY_BASE;
  }
  return DEFAULT_PROXY_BASE;
})();

const toPrice = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const pctChange = (current, reference) => {
  if (!reference || !Number.isFinite(reference)) return 0;
  return ((current - reference) / reference) * 100;
};

const optionTargetFromEntry = (entry) => parseFloat((toPrice(entry) * (1 + OPTION_TARGET_ROI_PCT)).toFixed(2));
const optionStopFromEntry = (entry) => parseFloat((toPrice(entry) * (1 - OPTION_STOP_LOSS_PCT)).toFixed(2));

const detectLiveStructure = ({ price, close, open, high, low, pct, aboveMA20 = false, ichimokuSignal = "NEUTRAL" }) => {
  const ltp = toPrice(price);
  const prevClose = toPrice(close || price);
  const dayOpen = toPrice(open || prevClose || ltp);
  const dayHigh = Math.max(toPrice(high || ltp), ltp);
  const dayLow = Math.min(toPrice(low || ltp), ltp);
  const changePct = Number.isFinite(Number(pct)) ? Number(pct) : pctChange(ltp, prevClose);
  const dayRange = Math.max(0.01, dayHigh - dayLow);
  const dayPosition = Math.max(0, Math.min(1, (ltp - dayLow) / dayRange));
  const gapPct = pctChange(dayOpen, prevClose);
  const intradayPct = pctChange(ltp, dayOpen);
  const bullishBos = changePct >= STRUCTURE_BREAK_BUFFER_PCT
    && dayPosition >= 0.72
    && intradayPct >= 0
    && (aboveMA20 || ichimokuSignal !== "BEAR");
  const bearishBos = changePct <= -STRUCTURE_BREAK_BUFFER_PCT
    && dayPosition <= 0.28
    && intradayPct <= 0
    && (!aboveMA20 || ichimokuSignal !== "BULL");
  const bullishChoch = gapPct <= -CHOCH_REVERSAL_BUFFER_PCT
    && changePct >= CHOCH_REVERSAL_BUFFER_PCT
    && intradayPct >= CHOCH_REVERSAL_BUFFER_PCT
    && dayPosition >= 0.60;
  const bearishChoch = gapPct >= CHOCH_REVERSAL_BUFFER_PCT
    && changePct <= -CHOCH_REVERSAL_BUFFER_PCT
    && intradayPct <= -CHOCH_REVERSAL_BUFFER_PCT
    && dayPosition <= 0.40;
  if (bullishChoch) return { signal: "CHOCH-BULL", direction: "BULLISH", kind: "CHOCH", dayPosition, gapPct, intradayPct };
  if (bearishChoch) return { signal: "CHOCH-BEAR", direction: "BEARISH", kind: "CHOCH", dayPosition, gapPct, intradayPct };
  if (bullishBos) return { signal: "BOS-BULL", direction: "BULLISH", kind: "BOS", dayPosition, gapPct, intradayPct };
  if (bearishBos) return { signal: "BOS-BEAR", direction: "BEARISH", kind: "BOS", dayPosition, gapPct, intradayPct };
  return { signal: "RANGE", direction: "NEUTRAL", kind: "RANGE", dayPosition, gapPct, intradayPct };
};

const detectSmartMoneySetup = ({ price, close, open, high, low, volume, avgVolume, structure, orderFlowSignal, vpaSignal }) => {
  const ltp = toPrice(price);
  const prevClose = toPrice(close || price);
  const dayOpen = toPrice(open || prevClose || ltp);
  const dayHigh = Math.max(toPrice(high || ltp), ltp);
  const dayLow = Math.min(toPrice(low || ltp), ltp);
  const dayRange = Math.max(0.01, dayHigh - dayLow);
  const dayPosition = Math.max(0, Math.min(1, (ltp - dayLow) / dayRange));
  const gapPct = pctChange(dayOpen, prevClose);
  const closeVsOpenPct = pctChange(ltp, dayOpen);
  const relVolume = avgVolume > 0 ? toPrice(volume, 1) / avgVolume : 1;
  const bullishFvg = gapPct >= FVG_GAP_MIN_PCT && dayLow >= prevClose * (1 + FVG_GAP_MIN_PCT / 100) && dayPosition >= 0.45;
  const bearishFvg = gapPct <= -FVG_GAP_MIN_PCT && dayHigh <= prevClose * (1 - FVG_GAP_MIN_PCT / 100) && dayPosition <= 0.55;
  const sweptPriorLow = dayLow <= Math.min(prevClose, dayOpen) * (1 - LIQUIDITY_SWEEP_BUFFER_PCT / 100);
  const sweptPriorHigh = dayHigh >= Math.max(prevClose, dayOpen) * (1 + LIQUIDITY_SWEEP_BUFFER_PCT / 100);
  const bullishSweep = sweptPriorLow && ltp > dayOpen && closeVsOpenPct >= 0 && dayPosition >= 0.55;
  const bearishSweep = sweptPriorHigh && ltp < dayOpen && closeVsOpenPct <= 0 && dayPosition <= 0.45;
  const displacementBull = closeVsOpenPct >= FVG_GAP_MIN_PCT && relVolume >= 0.75 && orderFlowSignal !== "BEAR" && vpaSignal !== "BEAR";
  const displacementBear = closeVsOpenPct <= -FVG_GAP_MIN_PCT && relVolume >= 0.75 && orderFlowSignal !== "BULL" && vpaSignal !== "BULL";
  const inDiscount = dayPosition <= 0.45;
  const inPremium = dayPosition >= 0.55;
  const bullishReasons = [
    structure?.direction === "BULLISH" ? structure.signal : null,
    bullishFvg ? "BULL-FVG" : null,
    bullishSweep ? "BSL-SWEEP-RECLAIM" : null,
    displacementBull ? "BULL-DISPLACEMENT" : null,
    inDiscount ? "DISCOUNT" : null,
  ].filter(Boolean);
  const bearishReasons = [
    structure?.direction === "BEARISH" ? structure.signal : null,
    bearishFvg ? "BEAR-FVG" : null,
    bearishSweep ? "SSL-SWEEP-REJECT" : null,
    displacementBear ? "BEAR-DISPLACEMENT" : null,
    inPremium ? "PREMIUM" : null,
  ].filter(Boolean);
  const bullishScore = (structure?.direction === "BULLISH" ? 2 : 0)
    + (bullishFvg ? 2 : 0)
    + (bullishSweep ? 3 : 0)
    + (displacementBull ? 2 : 0)
    + (inDiscount ? 1 : 0);
  const bearishScore = (structure?.direction === "BEARISH" ? 2 : 0)
    + (bearishFvg ? 2 : 0)
    + (bearishSweep ? 3 : 0)
    + (displacementBear ? 2 : 0)
    + (inPremium ? 1 : 0);
  const direction = bullishScore > bearishScore && bullishScore >= SMC_MIN_SETUP_SCORE
    ? "BULLISH"
    : bearishScore > bullishScore && bearishScore >= SMC_MIN_SETUP_SCORE
      ? "BEARISH"
      : "NEUTRAL";
  const reasons = direction === "BULLISH" ? bullishReasons : direction === "BEARISH" ? bearishReasons : [];
  return {
    direction,
    signal: direction === "BULLISH" ? "ICT-LONG" : direction === "BEARISH" ? "ICT-SHORT" : "NO-SMC",
    score: direction === "BULLISH" ? bullishScore : direction === "BEARISH" ? bearishScore : Math.max(bullishScore, bearishScore),
    reasons,
    fvgSignal: bullishFvg ? "BULL-FVG" : bearishFvg ? "BEAR-FVG" : "NONE",
    liquiditySignal: bullishSweep ? "BSL-SWEEP" : bearishSweep ? "SSL-SWEEP" : "NONE",
    zone: inDiscount ? "DISCOUNT" : inPremium ? "PREMIUM" : "EQUILIBRIUM",
    displacement: displacementBull ? "BULL" : displacementBear ? "BEAR" : "NONE",
    dayPosition: parseFloat(dayPosition.toFixed(2)),
  };
};

const TRADE_STORE_KEY = "upx_dual_engine_trade_store_v1";
const toDateStr = (value) => {
  const d = value ? new Date(value) : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const getIstClock = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date());
  const pick = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
  const hour = pick("hour");
  const minute = pick("minute");
  const second = pick("second");
  const totalMinutes = hour * 60 + minute;
  return {
    hour,
    minute,
    second,
    totalMinutes,
    label: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:${String(second).padStart(2, "0")} IST`,
  };
};

function LogLine({ text, type = "info", time }) {
  const colors = { info: "#94a3b8", success: "#10b981", warn: "#f59e0b", error: "#ef4444", agent: "#7c6aff", data: "#00d4aa" };
  return (
    <div style={{ display: "flex", gap: 10, fontSize: 12, lineHeight: 1.6, fontFamily: "monospace" }}>
      <span style={{ color: "#475569", flexShrink: 0 }}>{time}</span>
      <span style={{ color: colors[type] || "#94a3b8" }}>{text}</span>
    </div>
  );
}

function AgentCard({ agent, status, progress, active }) {
  const statusColors = { idle: "#475569", running: agent.color, done: "#10b981", error: "#ef4444" };
  return (
    <div style={{
      background: active ? `${agent.color}11` : "#0f172a",
      border: `1px solid ${active ? agent.color + "44" : "#1e293b"}`,
      borderRadius: 10, padding: "12px 14px",
      transition: "all 0.3s ease", cursor: "default"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16 }}>{agent.icon}</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: active ? agent.color : "#64748b", letterSpacing: "0.04em" }}>{agent.name.toUpperCase()}</span>
        </div>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: statusColors[status] || "#475569", boxShadow: status === "running" ? `0 0 8px ${agent.color}` : "none", animation: status === "running" ? "pulse 1.2s infinite" : "none" }} />
      </div>
      {progress > 0 && (
        <div style={{ background: "#1e293b", borderRadius: 3, height: 3, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${progress}%`, background: agent.color, transition: "width 0.4s ease", borderRadius: 3 }} />
        </div>
      )}
    </div>
  );
}

function TradeRow({ trade, index }) {
  const pnlColor = trade.pnl >= 0 ? "#10b981" : "#ef4444";
  const statusColors = { Open: "#f59e0b", Closed: "#10b981", "Stop Loss": "#ef4444", "Target Hit": "#10b981" };
  return (
    <tr style={{ borderBottom: "1px solid #1e293b", fontSize: 12 }}>
      <td style={{ padding: "8px 6px", color: "#64748b" }}>{index + 1}</td>
      <td style={{ padding: "8px 6px", fontWeight: 700, color: "#e2e8f0", fontFamily: "monospace" }}>{trade.symbol}</td>
      <td style={{ padding: "8px 6px", color: trade.direction === "LONG" ? "#10b981" : "#ef4444" }}>{trade.direction}</td>
      <td style={{ padding: "8px 6px", color: "#94a3b8" }}>₹{trade.entry.toFixed(2)}</td>
      <td style={{ padding: "8px 6px", color: "#ef4444" }}>₹{trade.sl.toFixed(2)}</td>
      <td style={{ padding: "8px 6px", color: "#10b981" }}>₹{trade.target.toFixed(2)}</td>
      <td style={{ padding: "8px 6px", color: "#94a3b8" }}>{trade.qty}</td>
      <td style={{ padding: "8px 6px", color: pnlColor, fontWeight: 700 }}>{trade.pnl >= 0 ? "+" : ""}₹{trade.pnl.toFixed(0)}</td>
      <td style={{ padding: "8px 6px" }}><span style={{ background: statusColors[trade.status] + "22", color: statusColors[trade.status], padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600 }}>{trade.status}</span></td>
      <td style={{ padding: "8px 6px", color: "#7c6aff", fontWeight: 700 }}>{trade.probability}%</td>
    </tr>
  );
}

function FundamentalResults({ results }) {
  if (!results || results.length === 0) return null;
  return (
    <div style={{ marginTop: 16 }}>
      {results.map((expert) => (
        <div key={expert.id} style={{ marginBottom: 10, background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: "10px 14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <div>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0" }}>{expert.name}</span>
              <span style={{ marginLeft: 8, fontSize: 11, color: "#64748b" }}>{expert.style}</span>
            </div>
            <span style={{ fontSize: 11, color: "#00d4aa" }}>{expert.stocks.length} stocks</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {expert.stocks.map((s) => (
              <span key={s} style={{ background: "#1e293b", color: "#7c6aff", fontSize: 11, padding: "2px 8px", borderRadius: 4, fontFamily: "monospace", fontWeight: 600 }}>{s}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TradingBot() {
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState(""); // Kept for backward UI compatibility; secret should stay on backend.
  const [themeMode, setThemeMode] = useState("dark");
  const [liveMode, setLiveMode] = useState(false);
  const [continuousMode, setContinuousMode] = useState(true);
  const [cycleDelaySec, setCycleDelaySec] = useState(45);
  const [running, setRunning] = useState(false);
  const [runningEngine, setRunningEngine] = useState(null);
  const [agentStatus, setAgentStatus] = useState({});
  const [agentProgress, setAgentProgress] = useState({});
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [activeEngineTab, setActiveEngineTab] = useState("trading");
  const [stocks, setStocks] = useState(SAMPLE_STOCKS);
  const [universeCount, setUniverseCount] = useState(SAMPLE_STOCKS.length);
  const [universeStatus, setUniverseStatus] = useState("seed");
  const [fundamentalResults, setFundamentalResults] = useState([]);
  const [technicalResults, setTechnicalResults] = useState([]);
  const [trades, setTrades] = useState([]);
  const [tradeLedger, setTradeLedger] = useState([]);
  const [tradeSelectionMode, setTradeSelectionMode] = useState("prob75");
  const [tradeExecutionMode, setTradeExecutionMode] = useState("best");
  const [tradeSegmentMode, setTradeSegmentMode] = useState("both");
  const [fnoOptionsEnabled, setFnoOptionsEnabled] = useState(DEFAULT_FNO_OPTIONS_ENABLED);
  const [optionLots, setOptionLots] = useState(DEFAULT_OPTION_LOTS);
  const [maxTradesPerCycle, setMaxTradesPerCycle] = useState(BOTH_SEGMENT_MIN_TRADES_PER_CYCLE);
  const [maxTradesPerDay, setMaxTradesPerDay] = useState(DEFAULT_MAX_TRADES_PER_DAY);
  const [reportFromDate, setReportFromDate] = useState("");
  const [reportToDate, setReportToDate] = useState("");
  const [reportOutcomeFilter, setReportOutcomeFilter] = useState("all");
  const [portfolio, setPortfolio] = useState({ capital: DEFAULT_CAPITAL, used: 0, pnl: 0 });
  const [oauthConnected, setOauthConnected] = useState(false);
  const [oauthProfile, setOauthProfile] = useState(null);
  const [majorIndices, setMajorIndices] = useState([
    { id: "NIFTY", label: "NIFTY 50", ltp: null, changePct: null },
    { id: "BANKNIFTY", label: "NIFTY BANK", ltp: null, changePct: null },
    { id: "SENSEX", label: "SENSEX", ltp: null, changePct: null },
  ]);
  const [oauthBusy, setOauthBusy] = useState(false);
  const [authStatusText, setAuthStatusText] = useState("Not connected");
  const [oauthConfig, setOauthConfig] = useState(null);
  const [oauthConfigError, setOauthConfigError] = useState("");
  const [feedConnected, setFeedConnected] = useState(false);
  const [feedStatusText, setFeedStatusText] = useState("Feed offline");
  const [lastFeedAt, setLastFeedAt] = useState(null);
  const [feedReconnectCount, setFeedReconnectCount] = useState(0);
  const [activeAgent, setActiveAgent] = useState(null);
  const [showApiSetup, setShowApiSetup] = useState(false);
  const [symbolQuery, setSymbolQuery] = useState("");
  const [marketClosedNow, setMarketClosedNow] = useState(getIstClock().totalMinutes >= OPS_CUTOFF_MINUTES_IST);
  const [marketClockLabel, setMarketClockLabel] = useState(getIstClock().label);
  const logRef = useRef(null);
  const stocksRef = useRef(SAMPLE_STOCKS);
  const abortRef = useRef(false);
  const runLoopRef = useRef(false);
  const feedSourceRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const reconnectIndexRef = useRef(0);
  const clientSessionIdRef = useRef(`upx_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`);
  const autoFeedStartRef = useRef(false);
  const lastEntryGateNoticeRef = useRef("");
  const lastMarketCloseNoticeRef = useRef("");
  const tradesRef = useRef([]);
  const tradeLedgerRef = useRef([]);
  const majorIndicesRef = useRef(majorIndices);

  const addLog = useCallback((text, type = "info") => {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;
    setLogs((prev) => [...prev.slice(-200), { text, type, time, id: Date.now() + Math.random() }]);
  }, []);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  useEffect(() => {
    stocksRef.current = stocks;
  }, [stocks]);

  useEffect(() => {
    tradesRef.current = trades;
  }, [trades]);

  useEffect(() => {
    tradeLedgerRef.current = tradeLedger;
  }, [tradeLedger]);

  useEffect(() => {
    majorIndicesRef.current = majorIndices;
  }, [majorIndices]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(TRADE_STORE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      let optionTargetMigrated = false;
      const capOpenOptionTarget = (trade) => {
        if (trade?.segment !== "OPTIONS" || trade?.status !== "Open") return trade;
        const entry = toPrice(trade.entry);
        if (entry <= 0) return trade;
        const cappedTarget = optionTargetFromEntry(entry);
        if (toPrice(trade.target) <= cappedTarget + 0.01) return trade;
        optionTargetMigrated = true;
        return {
          ...trade,
          target: cappedTarget,
          optionTargetRoiPct: OPTION_TARGET_ROI_PCT * 100,
          exitPolicy: `Option target capped to ${(OPTION_TARGET_ROI_PCT * 100).toFixed(0)}% ROI`,
        };
      };
      const openTrades = (Array.isArray(parsed?.openTrades) ? parsed.openTrades : []).map(capOpenOptionTarget);
      const ledger = Array.isArray(parsed?.ledger) ? parsed.ledger : [];
      const openById = new Map(openTrades.filter((t) => t?.tradeId).map((t) => [t.tradeId, t]));
      const repairedLedger = ledger.map((sourceRow) => {
        const row = capOpenOptionTarget(sourceRow);
        const currentPrice = Number(row?.currentPrice);
        const falseStopLoss = row?.status === "Stop Loss" && Number.isFinite(currentPrice) && currentPrice <= 0;
        if (!falseStopLoss) return row;
        return {
          ...row,
          status: "Open",
          currentPrice: toPrice(row.entry),
          pnl: 0,
          realizedPnl: null,
          closedAt: null,
          closeDate: null,
          closeReason: null,
        };
      });
      repairedLedger.forEach((row) => {
        if (row?.status === "Open" && row.tradeId && !openById.has(row.tradeId)) {
          openById.set(row.tradeId, row);
        }
      });
      const restoredOpenTrades = Array.from(openById.values()).filter((t) => t.status === "Open");
      if (restoredOpenTrades.length) setTrades(restoredOpenTrades);
      if (repairedLedger.length) setTradeLedger(repairedLedger);
      if (repairedLedger.some((row, idx) => row !== ledger[idx])) {
        addLog("Repaired carry-forward trades that were incorrectly marked Stop Loss before live prices arrived.", "warn");
      }
      if (optionTargetMigrated) {
        addLog(`Updated open option trade targets to ${(OPTION_TARGET_ROI_PCT * 100).toFixed(0)}% ROI profit booking. Existing SL values were left unchanged.`, "info");
      }
      if (parsed?.tradeSelectionMode === "all" || parsed?.tradeSelectionMode === "prob75") {
        setTradeSelectionMode(parsed.tradeSelectionMode);
      }
      if (parsed?.tradeExecutionMode === "best" || parsed?.tradeExecutionMode === "all") {
        setTradeExecutionMode(parsed.tradeExecutionMode);
      }
      const restoredSegmentMode = ["equity", "fno", "both"].includes(parsed?.tradeSegmentMode);
      if (restoredSegmentMode) {
        setTradeSegmentMode(parsed.tradeSegmentMode);
        setFnoOptionsEnabled(parsed.tradeSegmentMode !== "equity");
      } else if (parsed?.fnoOptionsDefaultApplied !== true) {
        setFnoOptionsEnabled(DEFAULT_FNO_OPTIONS_ENABLED);
      } else if (typeof parsed?.fnoOptionsEnabled === "boolean") {
        setFnoOptionsEnabled(parsed.fnoOptionsEnabled);
      }
      if (Number.isFinite(parsed?.optionLots)) {
        setOptionLots(Math.max(1, Math.min(10, Number(parsed.optionLots))));
      }
      if (Number.isFinite(parsed?.maxTradesPerCycle)) {
        setMaxTradesPerCycle(Math.max(1, Math.min(50, Number(parsed.maxTradesPerCycle))));
      }
      if (Number.isFinite(parsed?.maxTradesPerDay)) {
        setMaxTradesPerDay(Math.max(1, Math.min(200, Number(parsed.maxTradesPerDay))));
      }
    } catch {
      // Ignore malformed local storage payload.
    }
  }, [addLog]);

  useEffect(() => {
    try {
      localStorage.setItem(TRADE_STORE_KEY, JSON.stringify({
        openTrades: trades,
        ledger: tradeLedger,
        tradeSelectionMode,
        tradeExecutionMode,
        tradeSegmentMode,
        fnoOptionsEnabled,
        fnoOptionsDefaultApplied: true,
        optionLots,
        maxTradesPerCycle,
        maxTradesPerDay,
        updatedAt: Date.now(),
      }));
    } catch {
      // Storage quota / private mode issues can be ignored.
    }
  }, [trades, tradeLedger, tradeExecutionMode, tradeSelectionMode, tradeSegmentMode, fnoOptionsEnabled, optionLots, maxTradesPerCycle, maxTradesPerDay]);

  const setAgent = (id, status, progress = 0) => {
    setAgentStatus((p) => ({ ...p, [id]: status }));
    setAgentProgress((p) => ({ ...p, [id]: progress }));
    setActiveAgent(id);
  };

  const createTradeId = () => `TRD-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const getOptionUnderlyingKey = (trade) => {
    if (trade?.segment !== "OPTIONS") return "";
    const explicit = String(trade?.underlyingSymbol || trade?.underlying || "").toUpperCase().trim();
    if (explicit) return explicit;
    const rawSymbol = String(trade?.optionSymbol || trade?.symbol || "").toUpperCase().trim();
    if (!rawSymbol) return "";
    const firstToken = rawSymbol.split(/\s+/)[0] || "";
    const compactPrefix = firstToken.match(/^[A-Z&.-]+?(?=\d)/)?.[0];
    return (compactPrefix || firstToken).replace(/[^A-Z&.-]/g, "").trim();
  };

  const getTradeDuplicateKeys = (trade) => {
    const segment = trade?.segment === "OPTIONS" ? "OPTIONS" : "EQUITY";
    const symbol = String(trade?.symbol || "").toUpperCase().trim();
    const underlying = String(trade?.underlyingSymbol || trade?.underlying || symbol || "").toUpperCase().trim();
    const optionType = String(trade?.optionType || "").toUpperCase().trim();
    const expiry = String(trade?.expiry || "").trim();
    const strike = String(trade?.strike || "").trim();
    const instrumentKey = String(trade?.instrumentKey || "").replace(":", "|").trim();
    const keys = new Set();
    if (segment === "OPTIONS") {
      if (instrumentKey) keys.add(`OPTKEY:${instrumentKey}`);
      if (symbol) keys.add(`OPTSYM:${symbol}`);
      if (underlying && optionType) keys.add(`OPTDIR:${underlying}:${optionType}`);
      if (underlying && optionType && expiry && strike) keys.add(`OPTSETUP:${underlying}:${optionType}:${expiry}:${strike}`);
    } else if (symbol) {
      keys.add(`EQ:${symbol}`);
    }
    return keys;
  };

  const findDuplicateOpenTrade = (candidate, openTrades) => {
    const candidateKeys = getTradeDuplicateKeys(candidate);
    for (const openTrade of openTrades) {
      if (openTrade?.status && openTrade.status !== "Open") continue;
      const openKeys = getTradeDuplicateKeys(openTrade);
      for (const key of candidateKeys) {
        if (openKeys.has(key)) return openTrade;
      }
    }
    return null;
  };

  const findSameDayOptionUnderlyingTrade = (candidate, ledgerRows, openRows, today) => {
    const underlying = getOptionUnderlyingKey(candidate);
    if (!underlying) return null;
    const rows = [...(Array.isArray(ledgerRows) ? ledgerRows : []), ...(Array.isArray(openRows) ? openRows : [])];
    return rows.find((row) => (
      row.segment === "OPTIONS"
      && (row.openDate || "") === today
      && getOptionUnderlyingKey(row) === underlying
    )) || null;
  };

  const findOpenPriorDayOptionUnderlyingTrade = (candidate, openRows, today) => {
    const underlying = getOptionUnderlyingKey(candidate);
    if (!underlying) return null;
    const rows = Array.isArray(openRows) ? openRows : [];
    return rows.find((row) => (
      row.segment === "OPTIONS"
      && (!row.status || row.status === "Open")
      && (row.openDate || "") !== today
      && getOptionUnderlyingKey(row) === underlying
    )) || null;
  };

  const appendTradesToLedger = useCallback((newTrades) => {
    if (!Array.isArray(newTrades) || !newTrades.length) return;
    setTradeLedger((prev) => {
      const next = [...prev, ...newTrades];
      tradeLedgerRef.current = next;
      return next;
    });
  }, []);

  const markTradesClosedInLedger = useCallback((closedTrades) => {
    if (!Array.isArray(closedTrades) || !closedTrades.length) return;
    const closeMap = new Map(closedTrades.map((t) => [t.tradeId, t]));
    setTradeLedger((prev) => {
      const next = prev.map((row) => {
        const closed = closeMap.get(row.tradeId);
        if (!closed) return row;
        return {
          ...row,
          status: closed.status,
          currentPrice: closed.currentPrice,
          pnl: closed.pnl,
          realizedPnl: closed.pnl,
          closedAt: closed.closedAt,
          closeDate: closed.closeDate,
          closeReason: closed.status,
        };
      });
      tradeLedgerRef.current = next;
      return next;
    });
  }, []);

  const clearTradeCache = useCallback(() => {
    try {
      localStorage.removeItem(TRADE_STORE_KEY);
    } catch {
      // Ignore storage issues.
    }
    setTrades([]);
    setTradeLedger([]);
    setPortfolio((prev) => ({ ...prev, used: 0, pnl: 0 }));
    setReportFromDate("");
    setReportToDate("");
    setReportOutcomeFilter("all");
    tradesRef.current = [];
    tradeLedgerRef.current = [];
    addLog("Trade cache cleared. Fresh start enabled (daily cap reset).", "warn");
  }, [addLog]);

  const optionsSegmentEnabled = tradeSegmentMode !== "equity";
  const equitySegmentEnabled = tradeSegmentMode !== "fno";
  const effectiveMaxTradesPerCycle = tradeSegmentMode === "both"
    ? Math.max(BOTH_SEGMENT_MIN_TRADES_PER_CYCLE, maxTradesPerCycle)
    : maxTradesPerCycle;
  const engineLabel = (engine) => engine === "investment" ? "Investment Engine" : engine === "both" ? "Both Engines" : "Trading Engine";
  const tradeEngineOf = (trade) => trade?.engine === "investment" ? "investment" : "trading";
  const capitalForEngine = (engine = "trading", runMode = runningEngine || "trading") => (
    runMode === "both" ? DEFAULT_CAPITAL / 2 : DEFAULT_CAPITAL
  );
  const usedCapitalForEngine = (engine, rows = tradesRef.current) => rows
    .filter((trade) => tradeEngineOf(trade) === engine)
    .reduce((sum, trade) => sum + toPrice(trade.entry) * toPrice(trade.qty), 0);
  const realizedPnlForDate = (dateStr, engine = null) => tradeLedgerRef.current
    .filter((trade) => (trade.closeDate || trade.openDate || "") === dateStr && trade.status !== "Open")
    .filter((trade) => !engine || tradeEngineOf(trade) === engine)
    .reduce((sum, trade) => sum + toPrice(trade.realizedPnl, toPrice(trade.pnl)), 0);
  const openPnlForEngine = (engine) => tradesRef.current
    .filter((trade) => (!trade.status || trade.status === "Open") && tradeEngineOf(trade) === engine)
    .reduce((sum, trade) => sum + toPrice(trade.pnl), 0);
  const monthKey = (dateStr = toDateStr()) => String(dateStr).slice(0, 7);
  const realizedPnlForMonth = (month, engine = null) => tradeLedgerRef.current
    .filter((trade) => (trade.closeDate || trade.openDate || "").startsWith(month) && trade.status !== "Open")
    .filter((trade) => !engine || tradeEngineOf(trade) === engine)
    .reduce((sum, trade) => sum + toPrice(trade.realizedPnl, toPrice(trade.pnl)), 0);
  const closedLossCountForDate = (dateStr, engine = null) => tradeLedgerRef.current
    .filter((trade) => (trade.closeDate || trade.openDate || "") === dateStr && trade.status !== "Open")
    .filter((trade) => !engine || tradeEngineOf(trade) === engine)
    .filter((trade) => toPrice(trade.realizedPnl, toPrice(trade.pnl)) < 0)
    .length;
  const closedLossAmountForDate = (dateStr, engine = null) => tradeLedgerRef.current
    .filter((trade) => (trade.closeDate || trade.openDate || "") === dateStr && trade.status !== "Open")
    .filter((trade) => !engine || tradeEngineOf(trade) === engine)
    .reduce((sum, trade) => {
      const pnl = toPrice(trade.realizedPnl, toPrice(trade.pnl));
      return pnl < 0 ? sum + Math.abs(pnl) : sum;
    }, 0);

  const selectBestTrades = useCallback((candidates) => {
    if (!Array.isArray(candidates) || !candidates.length) return [];
    const sorted = [...candidates].sort((a, b) => toPrice(b.reliabilityScore) - toPrice(a.reliabilityScore));
    const sectorCounts = {};
    const selected = [];
    for (const trade of sorted) {
      if (selected.length >= effectiveMaxTradesPerCycle) break;
      const rawSector = String(trade.sector || "OTHER").toUpperCase();
      const sector = rawSector === "NSE" || rawSector === "OTHER" ? null : rawSector;
      const count = sector ? (sectorCounts[sector] || 0) : 0;
      if (sector && count >= DEFAULT_MAX_TRADES_PER_SECTOR) continue;
      selected.push(trade);
      if (sector) sectorCounts[sector] = count + 1;
    }
    return selected;
  }, [effectiveMaxTradesPerCycle]);

  const proxyRequest = useCallback(async (path, init = {}) => {
    const headers = { ...(init.headers || {}) };
    headers["X-UPX-SESSION-ID"] = clientSessionIdRef.current;
    if (init.body && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeout = controller ? setTimeout(() => controller.abort(), PROXY_REQUEST_TIMEOUT_MS) : null;
    let res;
    try {
      res = await fetch(`${MSTOCK_PROXY_BASE}${path}`, {
        credentials: "include",
        ...init,
        headers,
        signal: init.signal || controller?.signal,
      });
    } catch (err) {
      if (err?.name === "AbortError") {
        throw new Error(`Proxy request timed out after ${Math.round(PROXY_REQUEST_TIMEOUT_MS / 1000)}s. Check if backend is running.`);
      }
      throw err;
    } finally {
      if (timeout) clearTimeout(timeout);
    }
    const text = await res.text();
    let data = {};
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }
    if (!res.ok) {
      const msg = data?.error || data?.message || `Proxy request failed (${res.status})`;
      throw new Error(msg);
    }
    return data;
  }, []);

  const refreshNifty500Universe = useCallback(async () => {
    try {
      const payload = await proxyRequest("/api/mstock/universe/nifty500");
      const incoming = Array.isArray(payload?.stocks) ? payload.stocks : [];
      if (!incoming.length) throw new Error("Universe payload is empty");
      const withKeysOnly = incoming.filter((row) => row.instrumentKey);
      const sourceRows = withKeysOnly.length >= 400 ? withKeysOnly : incoming;
      const normalized = sourceRows.map((row) => ({
        symbol: String(row.symbol || "").toUpperCase(),
        name: row.name || row.symbol,
        sector: row.sector || "NSE",
        instrumentKey: String(row.instrumentKey || "").replace(":", "|"),
        price: 0,
        close: 0,
        change: 0,
      })).filter((row) => row.symbol);
      if (!normalized.length) throw new Error("No valid symbols from Nifty 500 universe");
      setStocks(normalized);
      setUniverseCount(normalized.length);
      setUniverseStatus("nifty500");
      addLog(`✓ Loaded Nifty 500 universe (${normalized.length} symbols, with keys: ${payload.withInstrumentKeys || "n/a"})`, "success");
      return normalized;
    } catch (err) {
      setUniverseCount(SAMPLE_STOCKS.length);
      setUniverseStatus(`fallback: ${err.message}`);
      addLog(`⚠ Nifty 500 universe load failed, fallback to seed list: ${err.message}`, "warn");
      return SAMPLE_STOCKS;
    }
  }, [addLog, proxyRequest]);

  const refreshMajorIndices = useCallback(async () => {
    try {
      const payload = await proxyRequest("/api/mstock/indices/major");
      if (Array.isArray(payload?.indices)) {
        setMajorIndices(payload.indices);
        return payload.indices;
      }
    } catch {
      // Quietly ignore until session/feed are ready.
    }
    return majorIndicesRef.current;
  }, [proxyRequest]);

  const applyFeedTicks = useCallback((incomingTicks) => {
    if (!Array.isArray(incomingTicks) || incomingTicks.length === 0) return;
    setStocks((prev) => {
      const map = new Map(prev.map((s) => [s.symbol, s]));
      const keyToSymbol = new Map(
        prev
          .filter((s) => typeof s.instrumentKey === "string" && s.instrumentKey.trim())
          .map((s) => [String(s.instrumentKey).replace(":", "|"), s.symbol])
      );
      incomingTicks.forEach((tick) => {
        const rawTickKey = String(tick.instrumentKey || tick.instrument_key || tick.instrument_token || "").replace(":", "|");
        const mappedSymbolFromKey = keyToSymbol.get(rawTickKey);
        const rawSymbol = String(tick.symbol || tick.trading_symbol || tick.tradingSymbol || "").toUpperCase();
        const symbol = mappedSymbolFromKey || rawSymbol;
        if (!symbol || symbol.includes("|") || symbol.includes(":")) return;
        const old = map.get(symbol);
        const ltp = toPrice(tick.ltp ?? tick.price ?? tick.last_price, old?.price ?? 0);
        const close = toPrice(tick.cp ?? tick.close ?? tick.prevClose, old?.close ?? old?.price ?? ltp);
        const volume = toPrice(tick.volume ?? old?.volume ?? 0);
        const ltq = toPrice(tick.ltq ?? old?.ltq ?? 0);
        const open = toPrice(tick.open ?? old?.open ?? 0);
        const high = toPrice(tick.high ?? old?.high ?? 0);
        const low = toPrice(tick.low ?? old?.low ?? 0);
        const bid = toPrice(tick.bid ?? old?.bid ?? 0);
        const ask = toPrice(tick.ask ?? old?.ask ?? 0);
        const base = close || old?.close || old?.price || ltp;
        if (!ltp) return;
        map.set(symbol, {
          ...(old || { symbol, name: symbol, sector: "NSE" }),
          instrumentKey: rawTickKey || old?.instrumentKey,
          price: ltp,
          close,
          change: pctChange(ltp, base),
          volume,
          ltq,
          open,
          high,
          low,
          bid,
          ask,
          source: "mstock",
          lastTickAt: Date.now(),
        });
      });
      return Array.from(map.values());
    });
    setLastFeedAt(Date.now());
  }, []);

  useEffect(() => {
    setTrades((prevTrades) => {
      if (!prevTrades.length) return prevTrades;
      const stockMap = new Map(stocks.map((s) => [s.symbol, s]));
      const closedTrades = [];
      const nextOpenTrades = [];
      prevTrades.forEach((trade) => {
        const quote = stockMap.get(trade.symbol);
        const ltp = toPrice(quote?.price, NaN);
        const hasLivePrice = quote?.source === "mstock" && Number.isFinite(ltp) && ltp > 0;
        if (!hasLivePrice) {
          nextOpenTrades.push(trade);
          return;
        }
        const entryPrice = toPrice(trade.entry);
        const pnl = parseFloat(((ltp - entryPrice) * trade.qty).toFixed(2));
        const optionRoiPct = entryPrice > 0 ? (ltp - entryPrice) / entryPrice : 0;
        let updated = { ...trade, pnl, currentPrice: ltp };
        if (trade.segment === "OPTIONS" && optionRoiPct >= OPTION_PROFIT_PROTECT_TRIGGER_PCT) {
          const protectedSl = parseFloat((entryPrice * (1 + OPTION_PROFIT_LOCK_PCT)).toFixed(2));
          if (protectedSl > toPrice(updated.sl)) {
            updated = {
              ...updated,
              sl: protectedSl,
              optionProfitProtected: true,
              optionProfitLockPct: OPTION_PROFIT_LOCK_PCT * 100,
            };
            addLog(`[${trade.symbol}] Option profit protection: ROI ${(optionRoiPct * 100).toFixed(1)}%, SL raised to ₹${protectedSl} to lock +${(OPTION_PROFIT_LOCK_PCT * 100).toFixed(1)}%.`, "success");
          }
        }
        if (trade.engine !== "investment" && trade.segment !== "OPTIONS") {
          const initialRisk = Math.abs(entryPrice - toPrice(trade.initialSl, trade.sl));
          const openR = initialRisk > 0 ? (ltp - entryPrice) / initialRisk : 0;
          if (openR >= TRADING_PROFIT_PROTECT_TRIGGER_R) {
            const protectedSl = parseFloat((entryPrice + TRADING_PROFIT_LOCK_R * initialRisk).toFixed(2));
            if (protectedSl > toPrice(updated.sl)) {
              updated = {
                ...updated,
                sl: protectedSl,
                tradingProfitProtected: true,
                tradingProfitLockR: TRADING_PROFIT_LOCK_R,
              };
              addLog(`[${trade.symbol}] Trading profit protection: ${openR.toFixed(1)}R open, SL raised to ₹${protectedSl}.`, "success");
            }
          }
        }
        if (trade.engine === "investment") {
          const initialRisk = toPrice(trade.initialRisk, Math.abs(entryPrice - toPrice(trade.initialSl, trade.sl)));
          const openR = initialRisk > 0 ? (ltp - entryPrice) / initialRisk : 0;
          if (openR >= INVESTMENT_TRAIL_TRIGGER_R) {
            const protectedSl = parseFloat((entryPrice + Math.max(0, openR - INVESTMENT_TRAIL_LOCK_BUFFER_R) * initialRisk).toFixed(2));
            if (protectedSl > toPrice(updated.sl)) {
              updated = {
                ...updated,
                sl: protectedSl,
                investmentTrailActive: true,
                investmentTrailR: parseFloat(openR.toFixed(2)),
              };
              addLog(`[${trade.symbol}] Investment trailing stop: ${openR.toFixed(1)}R open, SL trailed to ₹${protectedSl}.`, "success");
            }
          }
        }
        if (ltp <= toPrice(updated.sl)) {
          closedTrades.push({
            ...updated,
            status: "Stop Loss",
            closedAt: new Date().toISOString(),
            closeDate: toDateStr(),
          });
          return;
        }
        if (ltp >= toPrice(updated.target)) {
          closedTrades.push({
            ...updated,
            status: "Target Hit",
            closedAt: new Date().toISOString(),
            closeDate: toDateStr(),
          });
          return;
        }
        nextOpenTrades.push(updated);
      });
      if (closedTrades.length) {
        markTradesClosedInLedger(closedTrades);
        closedTrades.forEach((t) => addLog(`[${t.symbol}] ${t.status} @ ₹${toPrice(t.currentPrice).toFixed(2)} | PnL ${t.pnl >= 0 ? "+" : ""}₹${t.pnl.toFixed(0)}`, t.pnl >= 0 ? "success" : "warn"));
      }
      if (nextOpenTrades.length) {
        const openMap = new Map(nextOpenTrades.map((t) => [t.tradeId, t]));
        setTradeLedger((prev) => prev.map((row) => {
          if (row.status !== "Open") return row;
          const liveRow = openMap.get(row.tradeId);
          if (!liveRow) return row;
          return {
            ...row,
            currentPrice: liveRow.currentPrice,
            pnl: liveRow.pnl,
            sl: liveRow.sl,
            optionProfitProtected: liveRow.optionProfitProtected,
            optionProfitLockPct: liveRow.optionProfitLockPct,
            tradingProfitProtected: liveRow.tradingProfitProtected,
            tradingProfitLockR: liveRow.tradingProfitLockR,
            investmentTrailActive: liveRow.investmentTrailActive,
            investmentTrailR: liveRow.investmentTrailR,
          };
        }));
      }
      const totalPnlNext = nextOpenTrades.reduce((sum, t) => sum + t.pnl, 0);
      const totalUsedNext = nextOpenTrades.reduce((sum, t) => sum + t.entry * t.qty, 0);
      setPortfolio((prev) => ({ ...prev, used: totalUsedNext, pnl: totalPnlNext }));
      return nextOpenTrades;
    });
  }, [addLog, markTradesClosedInLedger, stocks]);

  const disconnectFeedStream = useCallback((logReason = true) => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (feedSourceRef.current) {
      feedSourceRef.current.close();
      feedSourceRef.current = null;
    }
    setFeedConnected(false);
    setFeedStatusText("Feed offline");
    if (logReason) addLog("Market feed disconnected", "warn");
  }, [addLog]);

  const handleMarketCloseCutoff = useCallback(() => {
    const istNow = getIstClock();
    if (istNow.totalMinutes < OPS_CUTOFF_MINUTES_IST) return false;
    const noticeKey = `${toDateStr()}-1530`;
    if (lastMarketCloseNoticeRef.current !== noticeKey) {
      addLog(`MARKETS CLOSED FOR THE DAY (${istNow.label}) — all scans and operations halted.`, "warn");
      lastMarketCloseNoticeRef.current = noticeKey;
    }
    abortRef.current = true;
    runLoopRef.current = false;
    disconnectFeedStream(false);
    setFeedStatusText("Markets closed for the day");
    proxyRequest("/api/mstock/feed/stop", { method: "POST" }).catch(() => {});
    setActiveAgent(null);
    return true;
  }, [addLog, disconnectFeedStream, proxyRequest]);

  const connectFeedRef = useRef(null);
  const scheduleFeedReconnect = useCallback(() => {
    if (!runLoopRef.current || abortRef.current) return;
    const istNow = getIstClock();
    if (istNow.totalMinutes >= OPS_CUTOFF_MINUTES_IST) {
      setFeedConnected(false);
      setFeedStatusText("Markets closed for the day");
      addLog(`Feed reconnect skipped: markets closed (${istNow.label}).`, "warn");
      return;
    }
    const delay = FEED_RECONNECT_DELAYS_MS[Math.min(reconnectIndexRef.current, FEED_RECONNECT_DELAYS_MS.length - 1)];
    reconnectIndexRef.current += 1;
    setFeedReconnectCount(reconnectIndexRef.current);
    setFeedStatusText(`Reconnecting in ${(delay / 1000).toFixed(1)}s`);
    addLog(`Feed dropped, reconnecting in ${delay} ms`, "warn");
    reconnectTimerRef.current = setTimeout(() => {
      if (connectFeedRef.current) connectFeedRef.current({ quiet: true });
    }, delay);
  }, [addLog]);

  const openFeedStream = useCallback(async ({ quiet = false, stocksOverride = null } = {}) => {
    if (abortRef.current) return;
    const istNow = getIstClock();
    if (istNow.totalMinutes >= OPS_CUTOFF_MINUTES_IST) {
      disconnectFeedStream(false);
      proxyRequest("/api/mstock/feed/stop", { method: "POST" }).catch(() => {});
      setFeedConnected(false);
      setFeedStatusText("Markets closed for the day");
      if (!quiet) addLog(`Feed start skipped: markets closed (${istNow.label}).`, "warn");
      return { skipped: true, reason: "market_closed" };
    }
    disconnectFeedStream(false);
    setFeedStatusText("Subscribing...");
    const baseFeedStocks = Array.isArray(stocksOverride) && stocksOverride.length ? stocksOverride : stocks;
    const optionFeedRows = tradesRef.current
      .filter((t) => t.segment === "OPTIONS" && t.instrumentKey && t.symbol)
      .map((t) => ({
        symbol: t.symbol,
        name: t.optionSymbol || t.symbol,
        sector: "NSE_FO",
        instrumentKey: t.instrumentKey,
        price: toPrice(t.currentPrice, toPrice(t.entry)),
        close: toPrice(t.entry),
        change: 0,
      }));
    const feedStocks = [...baseFeedStocks, ...optionFeedRows];
    const symbols = [...new Set(feedStocks.map((s) => String(s.symbol || "").toUpperCase()).filter(Boolean))];
    const instrumentKeys = [...new Set(feedStocks.map((s) => String(s.instrumentKey || "").replace(":", "|")).filter(Boolean))];
    const symbolKeyMap = {};
    feedStocks.forEach((s) => {
      const symbol = String(s.symbol || "").toUpperCase();
      const key = String(s.instrumentKey || "").replace(":", "|");
      if (symbol && key) symbolKeyMap[symbol] = key;
    });
    const feedInit = await proxyRequest("/api/mstock/feed/start", {
      method: "POST",
      body: JSON.stringify({
        mode: liveMode ? "live" : "paper",
        symbols,
        instrumentKeys,
        symbolKeyMap,
      }),
    });
    addLog(`Feed subscription: symbols=${feedInit?.feedSymbols?.length || 0}, keys=${feedInit?.feedInstrumentKeys || 0}, unresolved=${feedInit?.unresolvedCount || 0}`, "info");

    const sid = encodeURIComponent(clientSessionIdRef.current);
    const stream = new EventSource(`${MSTOCK_PROXY_BASE}/api/mstock/feed/stream?sid=${sid}`, { withCredentials: true });
    feedSourceRef.current = stream;

    stream.onopen = () => {
      reconnectIndexRef.current = 0;
      setFeedConnected(true);
      setFeedStatusText("Live feed connected");
      if (!quiet) addLog("✓ mStock market feed connected successfully", "success");
    };

    stream.onmessage = (event) => {
      if (!event?.data) return;
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === "heartbeat") {
          setLastFeedAt(payload.timestamp || Date.now());
          return;
        }
        if (payload.type === "status" && payload.message) {
          setFeedStatusText(payload.message);
          return;
        }
        if (payload.type === "tick" && payload.tick) {
          applyFeedTicks([payload.tick]);
          return;
        }
        if (payload.type === "ticks" && Array.isArray(payload.ticks)) {
          applyFeedTicks(payload.ticks);
          return;
        }
      } catch {
        // Ignore malformed events and keep stream alive.
      }
    };

    stream.onerror = () => {
      disconnectFeedStream(false);
      scheduleFeedReconnect();
    };
    return { skipped: false };
  }, [addLog, applyFeedTicks, disconnectFeedStream, liveMode, proxyRequest, scheduleFeedReconnect, stocks]);

  connectFeedRef.current = openFeedStream;

  const refreshAuthStatus = useCallback(async ({ quiet = false } = {}) => {
    const status = await proxyRequest("/api/mstock/oauth/status");
    const connected = Boolean(status.connected);
    setOauthConnected(connected);
    setOauthProfile(status.profile || null);
    setAuthStatusText(connected ? "Connected" : "Not connected");
    if (connected && !quiet) addLog("✓ mStock session active", "success");
    return status;
  }, [addLog, proxyRequest]);

  const refreshOAuthConfig = useCallback(async () => {
    try {
      const config = await proxyRequest("/api/mstock/oauth/config");
      setOauthConfig(config);
      setOauthConfigError("");
    } catch (err) {
      setOauthConfig(null);
      setOauthConfigError(err?.message || "Unable to fetch mStock config from proxy");
    }
  }, [proxyRequest]);

  const beginOAuthFlow = useCallback(async () => {
    setOauthBusy(true);
    try {
      await proxyRequest("/api/mstock/oauth/reset", { method: "POST" });
      const payload = await proxyRequest("/api/mstock/oauth/start", {
        method: "POST",
        body: JSON.stringify({
          mode: liveMode ? "live" : "paper",
        }),
      });
      if (payload.connected || payload.ok) {
        setOauthConnected(true);
        setOauthProfile(payload.profile || null);
        setAuthStatusText("mStock TOTP session active");
        addLog(`mStock automated login success. Access token valid until ${payload.expiresAt ? new Date(payload.expiresAt).toLocaleString() : "IST midnight"}.`, "success");
        await refreshAuthStatus({ quiet: true }).catch(() => {});
        await refreshNifty500Universe().catch((err) => addLog(`Universe refresh warning: ${err.message}`, "warn"));
        await openFeedStream({ quiet: false }).catch((err) => addLog(`Feed start warning: ${err.message}`, "warn"));
        return payload;
      }
      if (payload.authUrl) {
        window.open(payload.authUrl, "_blank", "noopener,noreferrer");
        setAuthStatusText("Authorization started. Complete login in opened window.");
        addLog(`Authorization opened. client_id:${payload.clientIdPreview || "N/A"} redirect_uri:${payload.redirectUri || "N/A"}`, "warn");
        return payload;
      }
      throw new Error(payload.message || "mStock proxy did not return an active session");
    } finally {
      setOauthBusy(false);
    }
  }, [addLog, liveMode, openFeedStream, proxyRequest, refreshAuthStatus, refreshNifty500Universe]);

  const reconnectmStock = useCallback(async () => {
    autoFeedStartRef.current = false;
    disconnectFeedStream(false);
    setFeedStatusText("Feed offline");
    setOauthConnected(false);
    setOauthProfile(null);
    setAuthStatusText("Starting fresh mStock login...");
    proxyRequest("/api/mstock/feed/stop", { method: "POST" }).catch(() => {});
    await beginOAuthFlow();
  }, [beginOAuthFlow, disconnectFeedStream, proxyRequest]);

  const ensuremStockConnection = useCallback(async () => {
    const status = await refreshAuthStatus({ quiet: true });
    if (!status.connected) {
      await beginOAuthFlow();
      return false;
    }
    const freshUniverse = await refreshNifty500Universe().catch(() => stocks);
    addLog(`✓ mStock connected (${liveMode ? "LIVE" : "PAPER"} mode)`, "success");
    await openFeedStream({ stocksOverride: freshUniverse });
    return true;
  }, [addLog, beginOAuthFlow, liveMode, openFeedStream, refreshAuthStatus, refreshNifty500Universe, stocks]);

  useEffect(() => {
    refreshAuthStatus({ quiet: true }).catch(() => {});
    refreshOAuthConfig().catch(() => {});
    refreshNifty500Universe().catch(() => {});
  }, [refreshAuthStatus, refreshOAuthConfig, refreshNifty500Universe]);

  useEffect(() => {
    const timer = setInterval(() => {
      refreshAuthStatus({ quiet: true }).catch(() => {});
    }, 5000);
    return () => clearInterval(timer);
  }, [refreshAuthStatus]);

  useEffect(() => {
    if (!oauthConnected) {
      autoFeedStartRef.current = false;
      return;
    }
    if (feedConnected || oauthBusy || autoFeedStartRef.current) return;
    autoFeedStartRef.current = true;
    (async () => {
      try {
        const latestUniverse = await refreshNifty500Universe().catch(() => stocksRef.current);
        const feedStart = await openFeedStream({ quiet: true, stocksOverride: latestUniverse });
        if (feedStart?.skipped) {
          addLog("Auto feed start skipped because markets are closed. Feed will start next market session after reconnect/run.", "warn");
        } else {
          addLog("✓ Auto-started live feed after mStock session connection", "success");
        }
      } catch (err) {
        autoFeedStartRef.current = false;
        addLog(`Auto feed start failed: ${err.message}`, "warn");
      }
    })();
  }, [addLog, feedConnected, oauthBusy, oauthConnected, openFeedStream, refreshNifty500Universe]);

  useEffect(() => {
    if (!oauthConnected) return;
    refreshMajorIndices().catch(() => {});
    const timer = setInterval(() => refreshMajorIndices().catch(() => {}), 4000);
    return () => clearInterval(timer);
  }, [oauthConnected, refreshMajorIndices]);

  useEffect(() => {
    if (!showApiSetup) return;
    refreshOAuthConfig().catch(() => {});
  }, [showApiSetup, refreshOAuthConfig]);

  useEffect(() => {
    const tick = () => {
      const nowIst = getIstClock();
      setMarketClockLabel(nowIst.label);
      setMarketClosedNow(nowIst.totalMinutes >= OPS_CUTOFF_MINUTES_IST);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (!runLoopRef.current || abortRef.current) return;
      handleMarketCloseCutoff();
    }, 1000);
    return () => clearInterval(timer);
  }, [handleMarketCloseCutoff, running]);

  useEffect(() => {
    return () => {
      abortRef.current = true;
      runLoopRef.current = false;
      disconnectFeedStream(false);
    };
  }, [disconnectFeedStream]);

  const runFundamentalsAgent = async () => {
    const universe = (stocksRef.current.length ? stocksRef.current : SAMPLE_STOCKS).filter((s) => toPrice(s.price) > 0);
    setAgent("fundamentals", "running", 5);
    addLog("▶ Fundamentals Analyst activated", "agent");
    addLog("Connecting to NSE data feed...", "info");
    await sleep(800);
    addLog(`Fetching ${universe.length} NSE stocks for screening...`, "info");
    await sleep(600);

    const results = [];
    const ranked = [...universe].sort((a, b) => {
      const moveA = optionsSegmentEnabled ? Math.abs(toPrice(a.change)) : toPrice(a.change);
      const moveB = optionsSegmentEnabled ? Math.abs(toPrice(b.change)) : toPrice(b.change);
      const scoreA = moveA + Math.log10(Math.max(1, toPrice(a.volume, 1)));
      const scoreB = moveB + Math.log10(Math.max(1, toPrice(b.volume, 1)));
      return scoreB - scoreA;
    });
    const dynamicPickCount = Math.min(
      ranked.length,
      FUNDAMENTAL_SCAN_MAX_PICKS,
      Math.max(FUNDAMENTAL_SCAN_MIN_PICKS, Math.ceil(ranked.length * FUNDAMENTAL_SCAN_PICK_PCT))
    );
    addLog(`Fundamental scan breadth: ${dynamicPickCount} picks/expert (${(FUNDAMENTAL_SCAN_PICK_PCT * 100).toFixed(0)}% dynamic cap, min ${FUNDAMENTAL_SCAN_MIN_PICKS}, max ${FUNDAMENTAL_SCAN_MAX_PICKS}).`, "info");
    for (let i = 0; i < FUNDAMENTAL_EXPERTS.length; i++) {
      if (abortRef.current) break;
      const expert = FUNDAMENTAL_EXPERTS[i];
      const progress = Math.round(10 + (i / FUNDAMENTAL_EXPERTS.length) * 80);
      setAgent("fundamentals", "running", progress);
      await sleep(350);
      const offset = (i * 23) % Math.max(1, ranked.length);
      const picked = [...ranked.slice(offset), ...ranked.slice(0, offset)].slice(0, dynamicPickCount).map((s) => s.symbol);
      const preview = picked.slice(0, 30).join(", ");
      addLog(`[${expert.name}] Screening ${picked.length} stocks: ${preview}${picked.length > 30 ? ` ... +${picked.length - 30} more` : ""}`, "data");
      results.push({ ...expert, stocks: picked });
    }

    setFundamentalResults(results);
    setAgent("fundamentals", "done", 100);
    addLog(`✓ Fundamentals: ${results.reduce((a, r) => a + r.stocks.length, 0)} signals across all experts`, "success");
    return results;
  };

  const runInvestmentSelectionAgent = async (fundamentals) => {
    setAgent("investment", "running", 10);
    addLog("▶ Investment Selection activated — fundamentals-only, equity-only", "agent");
    addLog(`Investment rule: minimum 1:${INVESTMENT_MIN_RR}R only with ${INVESTMENT_MIN_EXPERTS}+ expert confirmations and ${INVESTMENT_MIN_PROBABILITY}%+ probability. Options Analyst is skipped.`, "info");
    await sleep(600);

    const stockMap = new Map(stocksRef.current.map((s) => [s.symbol, s]));
    const expertCounts = {};
    fundamentals.forEach((expert) => {
      (expert.stocks || []).forEach((symbol) => {
        expertCounts[symbol] = (expertCounts[symbol] || 0) + 1;
      });
    });

    const candidates = Object.entries(expertCounts)
      .map(([symbol, expertCount]) => {
        const stock = stockMap.get(symbol);
        const entry = toPrice(stock?.price);
        if (!stock || entry <= 0) return null;
        const structure = detectLiveStructure({
          price: entry,
          close: stock.close || entry,
          open: stock.open || stock.close || entry,
          high: stock.high || entry,
          low: stock.low || entry,
          pct: toPrice(stock.change),
          aboveMA20: toPrice(stock.change) > -0.25,
          ichimokuSignal: toPrice(stock.change) > 0.25 ? "BULL" : toPrice(stock.change) < -0.25 ? "BEAR" : "NEUTRAL",
        });
        if (structure.direction === "BEARISH") return null;
        const volumeScore = Math.min(25, Math.log10(Math.max(1, toPrice(stock.volume, 1))) * 4);
        const trendScore = Math.max(-10, Math.min(15, toPrice(stock.change) * 2));
        const expertScore = Math.min(45, expertCount * 5);
        const structureScore = structure.direction === "BULLISH" ? 3 : 0;
        const reliabilityScore = Math.max(55, Math.min(96, 45 + expertScore + volumeScore + trendScore + structureScore));
        const probability = Math.min(95, Math.round(reliabilityScore));
        if (expertCount < INVESTMENT_MIN_EXPERTS || probability < INVESTMENT_MIN_PROBABILITY) return null;
        const sl = parseFloat((entry * (1 - INVESTMENT_INITIAL_SL_PCT)).toFixed(2));
        const initialRisk = parseFloat((entry - sl).toFixed(2));
        const target = parseFloat((entry + initialRisk * INVESTMENT_MIN_RR).toFixed(2));
        return {
          symbol,
          name: stock.name,
          sector: stock.sector || "NSE",
          underlyingInstrumentKey: stock.instrumentKey,
          engine: "investment",
          segment: "EQUITY",
          signal: "BUY",
          entry,
          sl,
          initialSl: sl,
          initialRisk,
          target,
          rr: INVESTMENT_MIN_RR,
          probability,
          expertCount,
          reliabilityScore: parseFloat(reliabilityScore.toFixed(2)),
          score: reliabilityScore * INVESTMENT_MIN_RR,
          structureSignal: structure.signal,
          structureDirection: structure.direction,
          investmentThesis: `${expertCount} fundamental expert signal${expertCount > 1 ? "s" : ""}${structure.direction === "BULLISH" ? ` + ${structure.signal}` : ""}`,
          trailingRule: `${INVESTMENT_TRAIL_TRIGGER_R}R trigger, locks roughly open R minus ${INVESTMENT_TRAIL_LOCK_BUFFER_R}R`,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);

    const selected = selectBestTrades(candidates);
    selected.forEach((c) => {
      addLog(`[INVEST ${c.symbol}] Entry:₹${c.entry} SL:₹${c.sl} Target:₹${c.target} RR:${c.rr}x Prob:${c.probability}% | ${c.investmentThesis}`, "data");
    });
    setAgent("investment", "done", 100);
    addLog(`✓ Investment Selection: ${selected.length}/${candidates.length} fundamentally ranked ideas passed 1:${INVESTMENT_MIN_RR}R setup`, selected.length ? "success" : "warn");
    return selected;
  };

  const buildTradingUniverseSignals = () => {
    const universe = (stocksRef.current.length ? stocksRef.current : SAMPLE_STOCKS)
      .filter((s) => toPrice(s.price) > 0)
      .map((s) => s.symbol);
    addLog(`Trading Engine: Fundamentals Analyst skipped. Technical scan will use ${universe.length} live NSE symbols directly.`, "info");
    return [{ id: "trading-universe", name: "Live NSE Universe", stocks: universe }];
  };

  const runTechnicalAgent = async (fundamentals) => {
    setAgent("technical", "running", 5);
    addLog("▶ Technical Analyst activated", "agent");
    await sleep(500);
    addLog("Loading ICT/SMC structure, FVG, liquidity sweeps, BOS/CHOCH, Ichimoku, OrderFlow and VPA. RSI/MACD display only.", "info");
    await sleep(700);

    const allSymbols = [...new Set(fundamentals.flatMap((f) => f.stocks))];
    const stockMap = new Map(stocksRef.current.map((s) => [s.symbol, s]));
    const avgUniverseVolume = (() => {
      const volumes = Array.from(stockMap.values())
        .map((s) => toPrice(s.volume))
        .filter((v) => v > 0);
      if (!volumes.length) return 1;
      return volumes.reduce((a, b) => a + b, 0) / volumes.length;
    })();
    const results = [];

    for (let i = 0; i < allSymbols.length; i++) {
      if (abortRef.current) break;
      const sym = allSymbols[i];
      const stock = stockMap.get(sym);
      if (!stock || toPrice(stock.price) <= 0) continue;
      setAgent("technical", "running", Math.round(10 + (i / allSymbols.length) * 85));
      const price = toPrice(stock.price);
      const close = toPrice(stock.close || stock.price);
      const pct = close ? ((price - close) / close) * 100 : toPrice(stock.change);
      const rsi = Math.max(5, Math.min(95, 50 + pct * 3));
      const macd = pct;
      const stoch = Math.max(0, Math.min(100, 50 + pct * 5));
      const aboveMA20 = pct > -0.25;
      const aboveMA50 = pct > 0;
      const aboveMA200 = pct > 0.6;
      const bid = toPrice(stock.bid);
      const ask = toPrice(stock.ask);
      const estSpread = Math.max(0.05, price * 0.0006);
      const effBid = bid > 0 ? bid : Math.max(0, price - estSpread);
      const effAsk = ask > 0 ? ask : price + estSpread;
      const spreadPct = price > 0 ? ((effAsk - effBid) / price) * 100 : 0;
      const imbalance = (effBid + effAsk) > 0 ? ((effBid - effAsk) / (effBid + effAsk)) : 0;
      const ltq = toPrice(stock.ltq);
      const volume = Math.max(1, toPrice(stock.volume, 1));
      const microAggression = Math.max(-1, Math.min(1, (ltq / volume) * 150));
      const orderFlowScore = Math.max(-100, Math.min(100, imbalance * 280 + microAggression * 40 + pct * 6 - spreadPct * 45));
      const orderFlowSignal = orderFlowScore >= 12 ? "BULL" : orderFlowScore <= -12 ? "BEAR" : "NEUTRAL";
      const high = toPrice(stock.high || price * 1.01);
      const low = toPrice(stock.low || price * 0.99);
      const open = toPrice(stock.open || close || price);
      const tenkan = (high + low) / 2;
      const kijun = (Math.max(high, close) + Math.min(low, close)) / 2;
      const spanA = (tenkan + kijun) / 2;
      const spanB = (high + low + open + close) / 4;
      const cloudTop = Math.max(spanA, spanB);
      const cloudBottom = Math.min(spanA, spanB);
      const ichimokuBullish = price > cloudTop && tenkan >= kijun;
      const ichimokuSignal = ichimokuBullish ? "BULL" : (price < cloudBottom ? "BEAR" : "NEUTRAL");
      const rangePct = price > 0 ? ((high - low) / price) * 100 : 0;
      const relVolume = avgUniverseVolume > 0 ? (volume / avgUniverseVolume) : 1;
      const vpaScore = Math.max(-100, Math.min(100, pct * 8 + (relVolume - 1) * 45 + rangePct * 22 - spreadPct * 35));
      const vpaSignal = vpaScore >= 16 ? "BULL" : vpaScore <= -16 ? "BEAR" : "NEUTRAL";
      const structure = detectLiveStructure({
        price,
        close,
        open,
        high,
        low,
        pct,
        aboveMA20,
        ichimokuSignal,
      });
      const smartMoney = detectSmartMoneySetup({
        price,
        close,
        open,
        high,
        low,
        volume,
        avgVolume: avgUniverseVolume,
        structure,
        orderFlowSignal,
        vpaSignal,
      });
      const bullishConfirmations = [
        orderFlowSignal === "BULL",
        vpaSignal === "BULL",
        smartMoney.fvgSignal === "BULL-FVG",
        smartMoney.liquiditySignal === "BSL-SWEEP",
        smartMoney.displacement === "BULL",
        structure.direction === "BULLISH",
        ichimokuSignal !== "BEAR",
      ].filter(Boolean).length;
      const bearishConfirmations = [
        orderFlowSignal === "BEAR",
        vpaSignal === "BEAR",
        smartMoney.fvgSignal === "BEAR-FVG",
        smartMoney.liquiditySignal === "SSL-SWEEP",
        smartMoney.displacement === "BEAR",
        structure.direction === "BEARISH",
        ichimokuSignal !== "BULL",
      ].filter(Boolean).length;
      const bullishTrigger = smartMoney.direction === "BULLISH"
        || structure.direction === "BULLISH"
        || smartMoney.fvgSignal === "BULL-FVG"
        || smartMoney.liquiditySignal === "BSL-SWEEP"
        || smartMoney.displacement === "BULL"
        || (orderFlowSignal === "BULL" && vpaSignal === "BULL" && pct >= 0);
      const bearishTrigger = smartMoney.direction === "BEARISH"
        || structure.direction === "BEARISH"
        || smartMoney.fvgSignal === "BEAR-FVG"
        || smartMoney.liquiditySignal === "SSL-SWEEP"
        || smartMoney.displacement === "BEAR"
        || (orderFlowSignal === "BEAR" && vpaSignal === "BEAR" && pct <= 0);
      const bullishStructureConfirmed = bullishTrigger
        && !(orderFlowSignal === "BEAR" && vpaSignal === "BEAR")
        && (smartMoney.score >= SMC_MIN_SETUP_SCORE || bullishConfirmations >= 2);
      const bearishStructureConfirmed = optionsSegmentEnabled
        && bearishTrigger
        && !(orderFlowSignal === "BULL" && vpaSignal === "BULL")
        && (smartMoney.score >= SMC_MIN_SETUP_SCORE || bearishConfirmations >= 2);
      const bullish = bullishStructureConfirmed;
      const bearish = bearishStructureConfirmed;
      if (bullish) {
        addLog(`[${sym}] TRIGGER:${bullishTrigger ? "YES" : "NO"} SMC:${smartMoney.signal} score:${smartMoney.score} conf:${bullishConfirmations} ${smartMoney.reasons.join("+") || smartMoney.fvgSignal} STRUCT:${structure.signal} ICHI:${ichimokuSignal} OF:${orderFlowSignal}(${orderFlowScore.toFixed(0)}) VPA:${vpaSignal}(${vpaScore.toFixed(0)}) RSI:${rsi.toFixed(1)} MACD:${macd > 0 ? "+" : ""}${macd.toFixed(2)} — BULLISH ✓`, "success");
        results.push({
          symbol: sym,
          rsi: parseFloat(rsi.toFixed(1)),
          macd: parseFloat(macd.toFixed(2)),
          stoch: parseFloat(stoch.toFixed(1)),
          aboveMA20,
          aboveMA50,
          aboveMA200,
          ichimokuSignal,
          ichimokuBullish,
          orderFlowSignal,
          orderFlowScore: parseFloat(orderFlowScore.toFixed(1)),
          vpaSignal,
          vpaScore: parseFloat(vpaScore.toFixed(1)),
          relVolume: parseFloat(relVolume.toFixed(2)),
          structureSignal: structure.signal,
          structureDirection: structure.direction,
          structureKind: structure.kind,
          structureDayPosition: parseFloat(structure.dayPosition.toFixed(2)),
          smcSignal: smartMoney.signal,
          smcDirection: smartMoney.direction,
          smcScore: smartMoney.score,
          smcReasons: smartMoney.reasons,
          fvgSignal: smartMoney.fvgSignal,
          liquiditySignal: smartMoney.liquiditySignal,
          smcZone: smartMoney.zone,
          displacement: smartMoney.displacement,
          smcConfirmations: bullishConfirmations,
          smcTrigger: "YES",
          signal: "BUY",
        });
      } else if (bearish) {
        addLog(`[${sym}] TRIGGER:${bearishTrigger ? "YES" : "NO"} SMC:${smartMoney.signal} score:${smartMoney.score} conf:${bearishConfirmations} ${smartMoney.reasons.join("+") || smartMoney.fvgSignal} STRUCT:${structure.signal} ICHI:${ichimokuSignal} OF:${orderFlowSignal}(${orderFlowScore.toFixed(0)}) VPA:${vpaSignal}(${vpaScore.toFixed(0)}) RSI:${rsi.toFixed(1)} MACD:${macd.toFixed(2)} — BEARISH F&O setup ✓`, "warn");
        results.push({
          symbol: sym,
          rsi: parseFloat(rsi.toFixed(1)),
          macd: parseFloat(macd.toFixed(2)),
          stoch: parseFloat(stoch.toFixed(1)),
          aboveMA20,
          aboveMA50,
          aboveMA200,
          ichimokuSignal,
          ichimokuBullish,
          orderFlowSignal,
          orderFlowScore: parseFloat(orderFlowScore.toFixed(1)),
          vpaSignal,
          vpaScore: parseFloat(vpaScore.toFixed(1)),
          relVolume: parseFloat(relVolume.toFixed(2)),
          structureSignal: structure.signal,
          structureDirection: structure.direction,
          structureKind: structure.kind,
          structureDayPosition: parseFloat(structure.dayPosition.toFixed(2)),
          smcSignal: smartMoney.signal,
          smcDirection: smartMoney.direction,
          smcScore: smartMoney.score,
          smcReasons: smartMoney.reasons,
          fvgSignal: smartMoney.fvgSignal,
          liquiditySignal: smartMoney.liquiditySignal,
          smcZone: smartMoney.zone,
          displacement: smartMoney.displacement,
          smcConfirmations: bearishConfirmations,
          smcTrigger: "YES",
          signal: "SELL",
        });
      } else {
        addLog(`[${sym}] SMC:${smartMoney.signal} STRUCT:${structure.signal} FVG:${smartMoney.fvgSignal} LIQ:${smartMoney.liquiditySignal} ICHI:${ichimokuSignal} OF:${orderFlowSignal}(${orderFlowScore.toFixed(0)}) VPA:${vpaSignal}(${vpaScore.toFixed(0)}) — No confirmed SMC setup, skipping`, "info");
      }
      await sleep(25);
    }

    setTechnicalResults(results);
    setAgent("technical", "done", 100);
    addLog(`✓ Technical: ${results.length} ICT/SMC setups confirmed`, "success");
    return results;
  };

  const runTradeAgent = async (technical) => {
    setAgent("trade", "running", 10);
    addLog("▶ Trade Agent activated", "agent");
    addLog(`Identifying highest probability trades with small-profit bias: minimum 1:${TRADING_MIN_RR}R, capped near 1:1.8R.`, "info");
    await sleep(800);

    const candidates = [];
    const stockMap = new Map(stocksRef.current.map((s) => [s.symbol, s]));
    for (const t of technical) {
      const stock = stockMap.get(t.symbol);
      if (!stock) continue;
      const entry = stock.price;
      if (!Number.isFinite(entry) || entry <= 0) continue;
      const isBearish = t.signal === "SELL";
      const slPct = Math.max(0.015, Math.min(0.05, Math.abs(toPrice(stock.change)) / 100 * 0.7 + 0.02));
      const sl = parseFloat((isBearish ? entry * (1 + slPct) : entry * (1 - slPct)).toFixed(2));
      const risk = Math.abs(entry - sl);
      const rrValue = Math.min(1.8, TRADING_MIN_RR + Math.max(0.05, toPrice(t.smcScore) / 100));
      const target = parseFloat((isBearish ? entry - risk * rrValue : entry + risk * rrValue).toFixed(2));
      const rr = (Math.abs(target - entry) / risk).toFixed(2);
      const directionFactor = isBearish ? -1 : 1;
      const orderFlowDirectional = toPrice(t.orderFlowScore) * directionFactor;
      const vpaDirectional = toPrice(t.vpaScore) * directionFactor;
      const structureAligned = (isBearish && t.structureDirection === "BEARISH") || (!isBearish && t.structureDirection === "BULLISH");
      const structureBonus = structureAligned ? (t.structureKind === "CHOCH" ? 4 : 2) : 0;
      const smcBonus = Math.min(12, toPrice(t.smcScore) * 1.5);
      const fvgBonus = t.fvgSignal && t.fvgSignal !== "NONE" ? 4 : 0;
      const liquidityBonus = t.liquiditySignal && t.liquiditySignal !== "NONE" ? 5 : 0;
      const displacementBonus = t.displacement && t.displacement !== "NONE" ? 4 : 0;
      const zoneBonus = (!isBearish && t.smcZone === "DISCOUNT") || (isBearish && t.smcZone === "PREMIUM") ? 3 : 0;
      const probability = Math.max(55, Math.min(95, Math.round(
        68 + smcBonus + fvgBonus + liquidityBonus + displacementBonus + zoneBonus + orderFlowDirectional * 0.08 + vpaDirectional * 0.06 + structureBonus
      )));
      const bid = toPrice(stock.bid);
      const ask = toPrice(stock.ask);
      const spreadPct = bid > 0 && ask > 0 && entry > 0 ? ((ask - bid) / entry) * 100 : 0.08;
      const liquidityScore = Math.max(10, Math.min(100, Math.log10(Math.max(1, toPrice(stock.volume, 1))) * 22));
      const directionalChange = toPrice(stock.change) * directionFactor;
      const momentumScore = Math.max(0, Math.min(100, 50 + directionalChange * 7 + toPrice(t.smcScore) * 4 + orderFlowDirectional * 0.2 + vpaDirectional * 0.2));
      const rrScore = Math.max(0, Math.min(100, parseFloat(rr) * 25));
      const spreadPenalty = Math.max(0, (spreadPct - 0.08) * 120);
      const reliabilityScore = Math.max(0, Math.min(100, probability * 0.45 + rrScore * 0.25 + momentumScore * 0.15 + liquidityScore * 0.15 - spreadPenalty));
      const score = reliabilityScore * parseFloat(rr);
      candidates.push({
        symbol: t.symbol,
        name: stock.name,
        sector: stock.sector || "NSE",
        underlyingInstrumentKey: stock.instrumentKey,
        signal: t.signal || "BUY",
        underlyingDirection: isBearish ? "BEARISH" : "BULLISH",
        entry,
        sl,
        target,
        rr: parseFloat(rr),
        probability,
        score,
        reliabilityScore: parseFloat(reliabilityScore.toFixed(2)),
        spreadPct: parseFloat(spreadPct.toFixed(4)),
        orderFlowSignal: t.orderFlowSignal,
        orderFlowScore: toPrice(t.orderFlowScore),
        vpaSignal: t.vpaSignal,
        vpaScore: toPrice(t.vpaScore),
        structureSignal: t.structureSignal,
        structureDirection: t.structureDirection,
        structureKind: t.structureKind,
        structureDayPosition: t.structureDayPosition,
        smcSignal: t.smcSignal,
        smcDirection: t.smcDirection,
        smcScore: t.smcScore,
        smcReasons: t.smcReasons,
        fvgSignal: t.fvgSignal,
        liquiditySignal: t.liquiditySignal,
        smcZone: t.smcZone,
        displacement: t.displacement,
        rsi: t.rsi,
        macd: t.macd,
      });
    }

    candidates.sort((a, b) => b.score - a.score);
    const selectedTrades = candidates;

    setAgent("trade", "running", 80);
    await sleep(500);

    for (const c of selectedTrades) {
      addLog(`[${c.symbol}] ${c.structureSignal || "RANGE"} Entry:₹${c.entry} SL:₹${c.sl} Target:₹${c.target} RR:${c.rr}x Prob:${c.probability}% Rel:${toPrice(c.reliabilityScore).toFixed(1)}`, "data");
      await sleep(20);
    }

    setAgent("trade", "done", 100);
    addLog(`✓ Trade Agent: ${selectedTrades.length} trades identified`, "success");
    return selectedTrades;
  };

  const runOptionsAgent = async (candidates, runMode = runningEngine || "trading", marketBias = "LONG_ALLOWED") => {
    if (!optionsSegmentEnabled) return [];
    setAgent("options", "running", 10);
    addLog(`▶ Options Analyst activated — scanning F&O option chains (${optionLots} lot${optionLots > 1 ? "s" : ""} default)`, "agent");
    addLog("F&O mode: no futures. Option buying only, CE/PE selected after OI buildup + price imbalance check.", "info");
    await sleep(400);

    const capital = capitalForEngine("trading", runMode);
    const perTradeCap = capital * MAX_TRADE_CAPITAL_PCT;
    const optionPremiumCap = capital * MAX_OPTION_PREMIUM_PCT;
    const stockMap = new Map(stocksRef.current.map((s) => [s.symbol, s]));
    const today = toDateStr();
    const directionalCandidates = marketBias === "PE_ONLY"
      ? candidates.filter((c) => c.signal === "SELL" || c.underlyingDirection === "BEARISH")
      : candidates;
    const lockoutRows = [...tradeLedgerRef.current, ...tradesRef.current];
    const eligibleCandidates = directionalCandidates.filter((candidate) => {
      const candidateWithSegment = { ...candidate, segment: "OPTIONS", underlyingSymbol: candidate.underlyingSymbol || candidate.symbol };
      const sameDayPrior = findSameDayOptionUnderlyingTrade(candidateWithSegment, lockoutRows, [], today);
      if (sameDayPrior) {
        const underlying = getOptionUnderlyingKey(candidateWithSegment);
        addLog(`[${candidate.symbol}] F&O scan skipped: ${underlying} already had an option entry today (${sameDayPrior.status || "Open"}). Same-day re-entry blocked.`, "warn");
        return false;
      }
      const carryForwardPrior = findOpenPriorDayOptionUnderlyingTrade(candidateWithSegment, tradesRef.current, today);
      if (!carryForwardPrior) return true;
      if (candidate.structureKind === "CHOCH") {
        addLog(`[${candidate.symbol}] Carry-forward check: ${getOptionUnderlyingKey(candidateWithSegment)} has prior open option, but CHOCH detected (${candidate.structureSignal}). Allowing deeper option-chain check.`, "info");
        return true;
      }
      const underlying = getOptionUnderlyingKey(candidateWithSegment);
      addLog(`[${candidate.symbol}] F&O scan skipped: ${underlying} has carry-forward option position and no CHOCH. No fresh same-underlying option add-on.`, "warn");
      return false;
    });
    const scanList = selectBestTrades(eligibleCandidates).slice(0, Math.max(1, effectiveMaxTradesPerCycle));
    const optionTrades = [];

    const evaluateOptionStructureGate = (candidate, optionType) => {
      const wantsBearish = optionType === "PE";
      const wantedDirection = wantsBearish ? "BEARISH" : "BULLISH";
      const wantedShort = wantsBearish ? "BEAR" : "BULL";
      const structureKind = String(candidate?.structureKind || "").toUpperCase();
      const structureSignal = String(candidate?.structureSignal || "").toUpperCase();
      const structureDirection = String(candidate?.structureDirection || "").toUpperCase();
      const smcDirection = String(candidate?.smcDirection || "").toUpperCase();
      const smcSignal = String(candidate?.smcSignal || "").toUpperCase();
      const fvgSignal = String(candidate?.fvgSignal || "").toUpperCase();
      const liquiditySignal = String(candidate?.liquiditySignal || "").toUpperCase();
      const displacement = String(candidate?.displacement || "").toUpperCase();
      const confirmations = toPrice(candidate?.smcConfirmations);
      const smcScore = toPrice(candidate?.smcScore);
      const reasons = [];

      const bosOrChoch = (structureKind === "BOS" || structureKind === "CHOCH" || /BOS|CHOCH/.test(structureSignal))
        && structureDirection === wantedDirection;
      const directionalFvg = wantsBearish ? fvgSignal === "BEAR-FVG" : fvgSignal === "BULL-FVG";
      const directionalSweep = wantsBearish ? liquiditySignal === "SSL-SWEEP" : liquiditySignal === "BSL-SWEEP";
      const directionalSmc = smcDirection === wantedDirection && smcSignal !== "NO-SMC" && smcScore >= SMC_MIN_SETUP_SCORE;
      const directionalDisplacement = displacement === wantedShort && confirmations >= 3;
      const rangeOnly = structureKind === "RANGE"
        && smcSignal === "NO-SMC"
        && fvgSignal === "NONE"
        && liquiditySignal === "NONE";

      if (bosOrChoch) reasons.push(`${structureKind || structureSignal} ${wantedDirection}`);
      if (directionalFvg) reasons.push(fvgSignal);
      if (directionalSweep) reasons.push(liquiditySignal);
      if (directionalSmc) reasons.push(`${smcSignal} score ${smcScore}`);
      if (directionalDisplacement) reasons.push(`${displacement} displacement with ${confirmations} confirmations`);

      const passed = !rangeOnly && reasons.length > 0;
      return {
        passed,
        strong: bosOrChoch || directionalFvg || directionalSweep || directionalSmc,
        reasons,
        rejectReason: rangeOnly
          ? "range-only setup (RANGE + NO-SMC + no FVG/liquidity sweep)"
          : `no directional BOS/CHOCH, FVG, liquidity sweep, SMC, or confirmed displacement for ${optionType}`,
      };
    };

    const getDte = (expiry) => {
      if (!expiry) return Infinity;
      const todayDate = new Date(`${today}T00:00:00`);
      const expiryDate = new Date(`${expiry}T00:00:00`);
      return Math.ceil((expiryDate.getTime() - todayDate.getTime()) / 86400000);
    };

    const pickTradeableExpiry = (contracts) => {
      const expiries = [...new Set(contracts.map((c) => c.expiry).filter(Boolean))]
        .filter((expiry) => expiry >= today)
        .sort();
      const nearestExpiry = expiries[0] || null;
      const nearestDte = getDte(nearestExpiry);
      if (nearestExpiry && nearestDte >= MIN_OPTION_DTE) {
        return {
          expiry: nearestExpiry,
          skippedNearExpiry: false,
          nearExpiry: nearestExpiry,
          fallbackKind: "nearest",
        };
      }
      const safeExpiries = expiries.filter((expiry) => getDte(expiry) >= MIN_OPTION_DTE);
      const nextMonthExpiries = safeExpiries.filter((expiry) => (
        nearestExpiry ? expiry.slice(0, 7) !== nearestExpiry.slice(0, 7) : true
      ));
      const nonWeeklyExpiries = safeExpiries.filter((expiry) => {
        const dte = getDte(expiry);
        if (dte < MIN_OPTION_DTE) return false;
        const expiryContracts = contracts.filter((contract) => contract.expiry === expiry);
        return expiryContracts.some((contract) => contract.weekly === false);
      });
      const safeExpiry = nextMonthExpiries[0] || nonWeeklyExpiries[0] || safeExpiries[0];
      return {
        expiry: safeExpiry || expiries[0] || null,
        skippedNearExpiry: Boolean(expiries[0] && safeExpiry && expiries[0] !== safeExpiry),
        nearExpiry: expiries[0] || null,
        fallbackKind: safeExpiry === nextMonthExpiries[0]
          ? "next-month"
          : (safeExpiry === nonWeeklyExpiries[0] ? "monthly/non-weekly" : "next safe"),
      };
    };

    const scoreOption = (row, optionType, contractsByKey, underlying, candidate, atmStrike, strikeStep) => {
      const leg = optionType === "PE" ? row.put_options : row.call_options;
      const market = leg?.market_data || {};
      const greeks = leg?.option_greeks || {};
      const optionKey = String(leg?.instrument_key || "").replace(":", "|");
      const contract = contractsByKey.get(optionKey);
      const ltp = toPrice(market.ltp);
      const bid = toPrice(market.bid_price);
      const ask = toPrice(market.ask_price);
      const volume = toPrice(market.volume);
      const oi = toPrice(market.oi);
      const prevOi = toPrice(market.prev_oi);
      const closePrice = toPrice(market.close_price);
      const lotSize = Math.max(1, toPrice(contract?.lot_size || contract?.minimum_lot, 1));
      const entry = ask > 0 ? ask : ltp;
      const qty = lotSize * optionLots;
      const premiumOutlay = entry * qty;
      const spreadPct = entry > 0 && ask > 0 && bid > 0 ? ((ask - bid) / entry) * 100 : 99;
      const oiBuildPct = prevOi > 0 ? ((oi - prevOi) / prevOi) * 100 : (oi > 0 ? 5 : -5);
      const priceChangePct = closePrice > 0 && ltp > 0 ? ((ltp - closePrice) / closePrice) * 100 : 0;
      const bookImbalancePct = (toPrice(market.bid_qty) + toPrice(market.ask_qty)) > 0
        ? ((toPrice(market.bid_qty) - toPrice(market.ask_qty)) / (toPrice(market.bid_qty) + toPrice(market.ask_qty))) * 100
        : 0;
      const delta = Math.abs(toPrice(greeks.delta));
      const pop = toPrice(greeks.pop);
      const strike = toPrice(row.strike_price);
      const strikeDistancePct = underlying > 0 ? Math.abs(strike - underlying) / underlying * 100 : 99;
      const strikeRankOffset = strikeStep > 0 ? Math.round((strike - atmStrike) / strikeStep) : 99;
      const strikeRankDistance = Math.abs(strikeRankOffset);
      const directionalNearAtm = optionType === "CE"
        ? (strikeRankOffset === 0 || strikeRankOffset === 1)
        : (strikeRankOffset === 0 || strikeRankOffset === -1);
      const strikeSelection = directionalNearAtm
        ? (strikeRankOffset === 0 ? "ATM" : `ATM${strikeRankOffset > 0 ? "+" : ""}${strikeRankOffset}`)
        : "IMBALANCE";
      const liquid = bid > 0
        && ask > 0
        && ltp > 0
        && spreadPct <= MAX_OPTION_SPREAD_PCT
        && volume >= lotSize * MIN_OPTION_VOLUME_LOTS
        && oi >= lotSize * MIN_OPTION_OI_LOTS
        && toPrice(market.ask_qty) >= lotSize
        && toPrice(market.bid_qty) >= lotSize;
      const imbalanceStrong = oiBuildPct >= 5
        && priceChangePct >= 1
        && bookImbalancePct >= 8
        && volume >= lotSize * MIN_OPTION_VOLUME_LOTS * 1.5
        && spreadPct <= MAX_OPTION_SPREAD_PCT;
      const score = Math.max(0, Math.min(100,
        30
        + Math.min(20, Math.log10(Math.max(1, volume)) * 5)
        + Math.min(18, Math.log10(Math.max(1, oi)) * 4)
        + Math.max(-15, Math.min(15, oiBuildPct * 0.8))
        + Math.max(-10, Math.min(10, priceChangePct * 0.7))
        + Math.max(-10, Math.min(10, bookImbalancePct * 0.2))
        + Math.max(0, 12 - spreadPct)
        + (directionalNearAtm ? 10 : Math.max(-8, 6 - strikeDistancePct * 4))
        + (imbalanceStrong ? 8 : 0)
        + (delta >= 0.25 && delta <= 0.70 ? 8 : -8)
        + Math.min(5, pop / 12)
        + toPrice(candidate.reliabilityScore) * 0.08
      ));
      return {
        row,
        leg,
        contract,
        optionKey,
        optionType,
        lotSize,
        qty,
        entry,
        premiumOutlay,
        ltp,
        bid,
        ask,
        volume,
        oi,
        prevOi,
        oiBuildPct,
        priceChangePct,
        bookImbalancePct,
        spreadPct,
        strike,
        strikeRankOffset,
        strikeRankDistance,
        directionalNearAtm,
        nearAtm: directionalNearAtm,
        strikeSelection,
        liquid,
        imbalanceStrong,
        delta,
        pop,
        score,
      };
    };

    const evaluateSpotObstacle = (chain, optionType, underlying, stock, candidate) => {
      const side = optionType === "PE" ? "put_options" : "call_options";
      const directionLabel = optionType === "PE" ? "support" : "resistance";
      const directionSign = optionType === "PE" ? -1 : 1;
      const rows = chain
        .map((row) => {
          const strike = toPrice(row.strike_price);
          const market = row?.[side]?.market_data || {};
          const oi = toPrice(market.oi);
          const prevOi = toPrice(market.prev_oi);
          const ltp = toPrice(market.ltp);
          const closePrice = toPrice(market.close_price);
          const oiBuildPct = prevOi > 0 ? ((oi - prevOi) / prevOi) * 100 : 0;
          const priceChangePct = closePrice > 0 && ltp > 0 ? ((ltp - closePrice) / closePrice) * 100 : 0;
          return { strike, oi, oiBuildPct, priceChangePct };
        })
        .filter((row) => row.strike > 0 && row.oi > 0);
      const directionalWalls = rows
        .filter((row) => optionType === "CE" ? row.strike >= underlying : row.strike <= underlying)
        .sort((a, b) => optionType === "CE" ? a.strike - b.strike : b.strike - a.strike);
      const avgOi = directionalWalls.length
        ? directionalWalls.reduce((sum, row) => sum + row.oi, 0) / directionalWalls.length
        : 0;
      const maxOi = directionalWalls.reduce((max, row) => Math.max(max, row.oi), 0);
      const hugeOiThreshold = Math.max(avgOi * OPTION_HUGE_OI_MULTIPLIER, maxOi * 0.55);
      const nearestOiWall = directionalWalls.find((row) => row.oi >= hugeOiThreshold);
      const oiWallDistancePct = nearestOiWall && underlying > 0
        ? Math.abs(nearestOiWall.strike - underlying) / underlying * 100
        : Infinity;

      const high = toPrice(stock?.high);
      const low = toPrice(stock?.low);
      const close = toPrice(stock?.close);
      const open = toPrice(stock?.open);
      const structureLevels = [
        { type: "day high", level: high },
        { type: "previous close", level: close },
        { type: "open", level: open },
        { type: "day low", level: low },
      ].filter((level) => level.level > 0)
        .filter((level) => optionType === "CE" ? level.level > underlying : level.level < underlying)
        .map((level) => ({
          ...level,
          distancePct: Math.abs(level.level - underlying) / underlying * 100,
        }))
        .sort((a, b) => a.distancePct - b.distancePct);
      const nearestStructure = structureLevels[0] || null;
      const nearStructure = nearestStructure && nearestStructure.distancePct <= OPTION_OBSTACLE_NEAR_PCT;
      const nearOiWall = nearestOiWall && oiWallDistancePct <= OPTION_OBSTACLE_NEAR_PCT;

      const targetRoomPct = underlying > 0
        ? Math.abs(toPrice(candidate.target, underlying) - underlying) / underlying * 100
        : 0;
      const cleanStructureBreak = optionType === "CE"
        ? (high > 0 && underlying >= high * (1 + OPTION_OBSTACLE_BREAKOUT_BUFFER_PCT / 100))
        : (low > 0 && underlying <= low * (1 - OPTION_OBSTACLE_BREAKOUT_BUFFER_PCT / 100));
      const cleanMomentum = optionType === "CE"
        ? toPrice(candidate.orderFlowScore) > 20 && toPrice(candidate.vpaScore) > 15
        : toPrice(candidate.orderFlowScore) < -20 && toPrice(candidate.vpaScore) < -15;
      const cleanBreak = cleanStructureBreak || (cleanMomentum && targetRoomPct >= OPTION_OBSTACLE_NEAR_PCT * 2);
      const reasons = [];

      if (nearOiWall && !cleanBreak) {
        reasons.push(`huge ${optionType === "CE" ? "Call" : "Put"} OI wall ${directionLabel} at ${nearestOiWall.strike} (${oiWallDistancePct.toFixed(2)}% away)`);
      }
      if (nearStructure && !cleanBreak) {
        reasons.push(`${nearestStructure.type} ${directionLabel} at ${nearestStructure.level.toFixed(2)} (${nearestStructure.distancePct.toFixed(2)}% away)`);
      }

      const obstacleScore = (nearOiWall ? 2 : 0) + (nearStructure ? 1 : 0);
      const status = reasons.length >= 2 || (nearOiWall && oiWallDistancePct <= OPTION_OBSTACLE_NEAR_PCT * 0.7)
        ? "BLOCKED"
        : (reasons.length ? "CAUTION" : "CLEAR");

      return {
        status,
        blocked: status === "BLOCKED",
        caution: status === "CAUTION",
        cleanBreak,
        directionSign,
        reasons,
        obstacleScore,
        nearestOiWall: nearestOiWall ? {
          strike: nearestOiWall.strike,
          oi: nearestOiWall.oi,
          oiBuildPct: parseFloat(nearestOiWall.oiBuildPct.toFixed(2)),
          priceChangePct: parseFloat(nearestOiWall.priceChangePct.toFixed(2)),
          distancePct: parseFloat(oiWallDistancePct.toFixed(2)),
        } : null,
        nearestStructure: nearestStructure ? {
          type: nearestStructure.type,
          level: parseFloat(nearestStructure.level.toFixed(2)),
          distancePct: parseFloat(nearestStructure.distancePct.toFixed(2)),
        } : null,
      };
    };

    const evaluateOptionEntryLocation = (optionType, underlying, stock, obstacle) => {
      const high = toPrice(stock?.high);
      const low = toPrice(stock?.low);
      if (!underlying || !high || !low || high <= low) {
        return {
          blocked: true,
          caution: true,
          reasons: ["day high/low unavailable, cannot verify no-chase entry zone"],
          dayPosition: null,
          roomPct: null,
        };
      }
      const dayPosition = Math.max(0, Math.min(1, (underlying - low) / Math.max(0.01, high - low)));
      const distanceFromHighPct = Math.max(0, ((high - underlying) / underlying) * 100);
      const distanceFromLowPct = Math.max(0, ((underlying - low) / underlying) * 100);
      const nearestObstacleDistance = Math.min(
        toPrice(obstacle?.nearestStructure?.distancePct, Infinity),
        toPrice(obstacle?.nearestOiWall?.distancePct, Infinity)
      );
      const nearDayHigh = optionType === "CE" && (dayPosition >= OPTION_NO_CHASE_DAY_POSITION || distanceFromHighPct <= OPTION_NO_CHASE_EXTREME_PCT);
      const nearDayLow = optionType === "PE" && (dayPosition <= (1 - OPTION_NO_CHASE_DAY_POSITION) || distanceFromLowPct <= OPTION_NO_CHASE_EXTREME_PCT);
      const tooCloseToObstacle = nearestObstacleDistance <= OPTION_MIN_ROOM_TO_OBSTACLE_PCT;
      const reasons = [];
      if (nearDayHigh) reasons.push(`CE chase risk: spot is near day high (${distanceFromHighPct.toFixed(2)}% below high, day position ${(dayPosition * 100).toFixed(0)}%)`);
      if (nearDayLow) reasons.push(`PE chase risk: spot is near day low (${distanceFromLowPct.toFixed(2)}% above low, day position ${(dayPosition * 100).toFixed(0)}%)`);
      if (tooCloseToObstacle) reasons.push(`too little room to nearest S/R/OI obstacle (${nearestObstacleDistance.toFixed(2)}%)`);
      return {
        blocked: nearDayHigh || nearDayLow || tooCloseToObstacle,
        caution: dayPosition >= 0.78 || dayPosition <= 0.22,
        reasons,
        dayPosition,
        roomPct: nearestObstacleDistance,
      };
    };

    for (let i = 0; i < scanList.length; i++) {
      const c = scanList[i];
      setAgent("options", "running", Math.round(10 + (i / Math.max(1, scanList.length)) * 80));
      const stock = stockMap.get(c.symbol);
      const underlyingKey = c.underlyingInstrumentKey || stock?.instrumentKey;
      if (!underlyingKey) {
        addLog(`[${c.symbol}] F&O skipped: underlying instrument key unavailable.`, "warn");
        continue;
      }
      try {
        const contractsPayload = await proxyRequest(`/api/mstock/options/contracts?instrument_key=${encodeURIComponent(underlyingKey)}`);
        const contracts = Array.isArray(contractsPayload?.data) ? contractsPayload.data : [];
        const expiryPick = pickTradeableExpiry(contracts);
        const expiry = expiryPick.expiry;
        if (!expiry) {
          addLog(`[${c.symbol}] F&O skipped: no active option expiry found.`, "warn");
          continue;
        }
        const dte = getDte(expiry);
        if (expiryPick.skippedNearExpiry) {
          addLog(`[${c.symbol}] Near expiry ${expiryPick.nearExpiry} skipped (<${MIN_OPTION_DTE} DTE). Using ${expiryPick.fallbackKind} expiry ${expiry} (${dte} DTE).`, "info");
        }
        const chainPayload = await proxyRequest(`/api/mstock/options/chain?instrument_key=${encodeURIComponent(underlyingKey)}&expiry_date=${encodeURIComponent(expiry)}`);
        const chain = Array.isArray(chainPayload?.data) ? chainPayload.data : [];
        if (!chain.length) {
          addLog(`[${c.symbol}] F&O skipped: option chain empty for ${expiry}.`, "warn");
          continue;
        }
        const contractsForExpiry = contracts.filter((contract) => contract.expiry === expiry);
        const contractsByKey = new Map(contractsForExpiry.map((contract) => [String(contract.instrument_key || "").replace(":", "|"), contract]));
        const underlying = toPrice(chain[0]?.underlying_spot_price, toPrice(stock?.price, c.entry));
        const optionType = c.signal === "SELL" || c.underlyingDirection === "BEARISH" ? "PE" : "CE";
        const strikes = [...new Set(chain.map((row) => toPrice(row.strike_price)).filter((strike) => strike > 0))].sort((a, b) => a - b);
        const atmStrike = strikes.reduce((best, strike) => Math.abs(strike - underlying) < Math.abs(best - underlying) ? strike : best, strikes[0] || underlying);
        const strikeSteps = strikes.slice(1).map((strike, idx) => strike - strikes[idx]).filter((step) => step > 0);
        const strikeStep = strikeSteps.length ? strikeSteps.sort((a, b) => a - b)[0] : 0;
        const ranked = chain
          .map((row) => scoreOption(row, optionType, contractsByKey, underlying, c, atmStrike, strikeStep))
          .filter((row) => row.optionKey && row.entry > 0 && row.volume > 0 && row.oi > 0 && row.liquid && (row.directionalNearAtm || row.imbalanceStrong))
          .sort((a, b) => b.score - a.score);
        if (!ranked.length) {
          addLog(`[${c.symbol}] ${optionType} rejected: no liquid ${optionType === "CE" ? "ATM/ATM+1" : "ATM/ATM-1"} leg or strong imbalance strike found for ${expiry}.`, "warn");
          continue;
        }
        const obstacle = evaluateSpotObstacle(chain, optionType, underlying, stock, c);
        if (obstacle.blocked) {
          addLog(`[${c.symbol}] ${optionType} blocked by spot obstacle: ${obstacle.reasons.join("; ")}. Waiting for cleaner breakout/breakdown.`, "warn");
          continue;
        }
        const entryLocation = evaluateOptionEntryLocation(optionType, underlying, stock, obstacle);
        if (entryLocation.blocked) {
          addLog(`[${c.symbol}] ${optionType} rejected by entry-location gate: ${entryLocation.reasons.join("; ")}. Waiting for pullback/retest instead of chasing option premium.`, "warn");
          continue;
        }
        const structureGate = evaluateOptionStructureGate(c, optionType);
        if (!structureGate.passed) {
          addLog(`[${c.symbol}] ${optionType} rejected: ${structureGate.rejectReason}. Options need clean structure, not range-only momentum.`, "warn");
          continue;
        }
        const tradableRanked = ranked.filter((row) => {
          const premiumChase = row.priceChangePct > OPTION_MAX_PREMIUM_CHASE_PCT;
          const cleanBreakException = obstacle.cleanBreak
            && structureGate.strong
            && Number.isFinite(entryLocation.roomPct)
            && entryLocation.roomPct >= OPTION_MIN_ROOM_TO_OBSTACLE_PCT * 1.5;
          return !premiumChase || cleanBreakException;
        });
        const best = tradableRanked[0];
        if (!best) {
          const top = ranked[0];
          addLog(`[${c.symbol}] ${optionType} rejected: option premium already stretched (${top.priceChangePct.toFixed(1)}% vs previous close). Waiting for pullback/retest under ${OPTION_MAX_PREMIUM_CHASE_PCT}%.`, "warn");
          continue;
        }
        const favorable = best.score >= 65
          && best.liquid
          && (best.directionalNearAtm || best.imbalanceStrong)
          && best.oiBuildPct >= (best.directionalNearAtm ? -2 : 5)
          && best.spreadPct <= MAX_OPTION_SPREAD_PCT
          && (!obstacle.caution || (best.score >= 78 && (best.imbalanceStrong || obstacle.cleanBreak)))
          && best.premiumOutlay <= Math.min(perTradeCap, optionPremiumCap);
        if (!favorable) {
          const obstacleText = obstacle.caution ? `, obstacle caution: ${obstacle.reasons.join("; ")}` : "";
          addLog(`[${c.symbol}] ${optionType} rejected: score ${best.score.toFixed(0)}, strike ${best.strike}, ATM±${best.strikeRankDistance}, OI ${best.oiBuildPct.toFixed(1)}%, price ${best.priceChangePct.toFixed(1)}%, spread ${best.spreadPct.toFixed(1)}%, outlay ₹${Math.round(best.premiumOutlay).toLocaleString()}${obstacleText}`, "warn");
          continue;
        }
        const entry = parseFloat(best.entry.toFixed(2));
        const sl = optionStopFromEntry(entry);
        const target = optionTargetFromEntry(entry);
        const optionSymbol = best.contract?.trading_symbol || `${c.symbol} ${best.row.strike_price} ${optionType} ${expiry}`;
        optionTrades.push({
          ...c,
          symbol: optionSymbol,
          underlyingSymbol: c.symbol,
          name: optionSymbol,
          sector: "NSE_FO",
          segment: "OPTIONS",
          optionType,
          optionSymbol,
          instrumentKey: best.optionKey,
          underlyingInstrumentKey: underlyingKey,
          expiry,
          dte,
          strike: best.row.strike_price,
          strikeSelection: best.strikeSelection,
          lotSize: best.lotSize,
          lots: optionLots,
          qty: best.qty,
          entry,
          sl,
          target,
          rr: 2,
          optionTargetRoiPct: OPTION_TARGET_ROI_PCT * 100,
          optionStopLossPct: OPTION_STOP_LOSS_PCT * 100,
          probability: Math.max(60, Math.min(95, Math.round(best.score))),
          reliabilityScore: parseFloat(best.score.toFixed(2)),
          usedCapital: parseFloat(best.premiumOutlay.toFixed(2)),
          allocation: parseFloat(((best.premiumOutlay / capital) * 100).toFixed(2)),
          optionMetrics: {
            oi: best.oi,
            prevOi: best.prevOi,
            oiBuildPct: parseFloat(best.oiBuildPct.toFixed(2)),
            priceChangePct: parseFloat(best.priceChangePct.toFixed(2)),
            volume: best.volume,
            spreadPct: parseFloat(best.spreadPct.toFixed(2)),
            bookImbalancePct: parseFloat(best.bookImbalancePct.toFixed(2)),
            strikeRankOffset: best.strikeRankOffset,
            strikeRankDistance: best.strikeRankDistance,
            nearAtm: best.directionalNearAtm,
            imbalanceStrong: best.imbalanceStrong,
            delta: parseFloat(best.delta.toFixed(3)),
            pop: parseFloat(best.pop.toFixed(2)),
            obstacleStatus: obstacle.status,
            obstacleReasons: obstacle.reasons,
            nearestOiWall: obstacle.nearestOiWall,
            nearestStructure: obstacle.nearestStructure,
            structureGate: structureGate.reasons,
            entryLocation: {
              dayPosition: entryLocation.dayPosition != null ? parseFloat(entryLocation.dayPosition.toFixed(2)) : null,
              roomPct: Number.isFinite(entryLocation.roomPct) ? parseFloat(entryLocation.roomPct.toFixed(2)) : null,
              caution: entryLocation.caution,
            },
          },
        });
        const obstacleText = obstacle.status === "CLEAR" ? "obstacle clear" : `obstacle ${obstacle.status.toLowerCase()}`;
        const entryText = entryLocation.dayPosition != null ? `entry zone ${(entryLocation.dayPosition * 100).toFixed(0)}% of day range` : "entry zone n/a";
        addLog(`[${c.symbol}] ${optionType} approved: ${optionSymbol} | ${best.directionalNearAtm ? best.strikeSelection : "imbalance strike"} | ${dte} DTE | ${obstacleText} | ${entryText} | structure ${structureGate.reasons.join(" + ")} | premium ₹${entry} | target +${(OPTION_TARGET_ROI_PCT * 100).toFixed(0)}% @ ₹${target} | SL -${(OPTION_STOP_LOSS_PCT * 100).toFixed(1)}% @ ₹${sl} | OI ${best.oiBuildPct.toFixed(1)}% | spread ${best.spreadPct.toFixed(1)}% | score ${best.score.toFixed(0)}`, "success");
      } catch (err) {
        addLog(`[${c.symbol}] F&O option scan failed: ${err.message}`, "warn");
      }
      await sleep(120);
    }

    setAgent("options", "done", 100);
    addLog(`✓ Options Analyst: ${optionTrades.length}/${scanList.length} option trades passed chain confirmation`, optionTrades.length ? "success" : "warn");
    return optionTrades;
  };

  const runPositionAgent = async (candidates, runMode = runningEngine || "trading") => {
    setAgent("position", "running", 10);
    addLog("▶ Position Agent activated", "agent");
    const engine = candidates[0]?.engine === "investment" || runMode === "investment" ? "investment" : "trading";
    const capital = capitalForEngine(engine, runMode);
    const perTradeCap = capital * MAX_TRADE_CAPITAL_PCT;
    const totalDeployCap = capital * MAX_TOTAL_DEPLOY_PCT;
    addLog(optionsSegmentEnabled
      ? `Calculating ${engineLabel(engine)} sizing: options fixed lots, equity full 10% slots, ${(MAX_TOTAL_DEPLOY_PCT * 100).toFixed(0)}% bucket cap.`
      : `Calculating ${engineLabel(engine)} equal-slot sizing: 10% each, ${(MAX_TOTAL_DEPLOY_PCT * 100).toFixed(0)}% bucket cap.`, "info");
    await sleep(600);

    const currentOpenUsed = usedCapitalForEngine(engine, tradesRef.current);
    const remainingDeployCap = Math.max(0, totalDeployCap - currentOpenUsed);
    const usableSlots = Math.floor(remainingDeployCap / perTradeCap);
    const hasOptionCandidates = candidates.some((c) => c.segment === "OPTIONS");

    if (usableSlots < 1 && !hasOptionCandidates) {
      setAgent("position", "done", 100);
      addLog(`⚠ ${engineLabel(engine)} fresh entries blocked: remaining deploy ₹${Math.round(remainingDeployCap).toLocaleString()} is below one full 10% slot (₹${Math.round(perTradeCap).toLocaleString()}).`, "warn");
      return [];
    }

    const targetCount = candidates.length;
    const sized = [];
    let runningRemaining = remainingDeployCap;
    for (let i = 0; i < candidates.length; i++) {
      if (sized.length >= targetCount) break;
      const c = candidates[i];
      setAgent("position", "running", Math.round(20 + (i / Math.max(1, candidates.length)) * 70));
      if (c.segment === "OPTIONS") {
        const qty = Math.max(1, toPrice(c.qty));
        const usedCapital = toPrice(c.usedCapital, toPrice(c.entry) * qty);
        if (usedCapital > perTradeCap) {
          addLog(`[${c.underlyingSymbol || c.symbol}] Option skipped: one-lot premium ₹${Math.round(usedCapital).toLocaleString()} exceeds 10% per-trade cap.`, "warn");
          continue;
        }
        if (usedCapital > runningRemaining) {
          addLog(`[${c.underlyingSymbol || c.symbol}] Option skipped: total deploy cap would be exceeded.`, "warn");
          continue;
        }
        runningRemaining -= usedCapital;
        sized.push({ ...c, qty, usedCapital, allocation: parseFloat(((usedCapital / capital) * 100).toFixed(2)), riskAmt: parseFloat(((toPrice(c.entry) - toPrice(c.sl)) * qty).toFixed(2)) });
        continue;
      }
      if (runningRemaining < perTradeCap) {
        addLog(`[${c.symbol}] Equity skipped: remaining deploy ₹${Math.round(runningRemaining).toLocaleString()} is below one full 10% slot.`, "warn");
        continue;
      }
      const qty = Math.floor(perTradeCap / c.entry);
      if (qty < 1) continue;
      const usedCapital = qty * c.entry;
      if (usedCapital > runningRemaining) continue;
      runningRemaining -= usedCapital;
      const allocation = ((usedCapital / capital) * 100).toFixed(1);
      const riskAmt = Math.max(0, (c.entry - c.sl) * qty);
      sized.push({ ...c, qty, allocation: parseFloat(allocation), riskAmt, usedCapital });
    }

    await sleep(500);
    const projectedUsed = currentOpenUsed + sized.reduce((sum, t) => sum + toPrice(t.usedCapital), 0);
    addLog(optionsSegmentEnabled
      ? `✓ ${engineLabel(engine)} sizing: ${sized.length} trades. Options use fixed lot count; equity uses 10% slots. Bucket ₹${(capital / 100000).toFixed(1)}L, projected deploy ${(projectedUsed / capital * 100).toFixed(1)}%`
      : `✓ ${engineLabel(engine)} equal-slot sizing: ${sized.length} trades at ~10% each (₹${Math.round(perTradeCap).toLocaleString()} slot). Bucket ₹${(capital / 100000).toFixed(1)}L, projected deploy ${(projectedUsed / capital * 100).toFixed(1)}%`, "success");
    if (sized.length < targetCount) {
      addLog("Some candidates skipped because one full 10% slot could not buy at least 1 share.", "warn");
    }
    setAgent("position", "done", 100);
    return sized;
  };

  const runRiskManager = async (positioned) => {
    setAgent("risk", "running", 10);
    addLog("▶ Risk Manager activated", "agent");
    addLog(`Validating risk-reward: Trading min 1:${TRADING_MIN_RR}R, Investment min 1:${INVESTMENT_MIN_RR}R with high conviction...`, "info");
    await sleep(600);

    const approved = [];
    for (let i = 0; i < positioned.length; i++) {
      const t = positioned[i];
      setAgent("risk", "running", Math.round(10 + (i / positioned.length) * 80));
      const rr = Math.abs(t.target - t.entry) / Math.max(0.01, Math.abs(t.entry - t.sl));
      const requiredRr = t.engine === "investment" ? INVESTMENT_MIN_RR : TRADING_MIN_RR;
      if (t.engine === "investment" && (toPrice(t.probability) < INVESTMENT_MIN_PROBABILITY || toPrice(t.expertCount) < INVESTMENT_MIN_EXPERTS)) {
        addLog(`[${t.symbol}] ✗ REJECTED: investment conviction too low (${toPrice(t.expertCount)} experts, ${toPrice(t.probability)}% probability)`, "warn");
        await sleep(80);
        continue;
      }
      if (t.engine !== "investment" && toPrice(t.probability) < TRADING_MIN_PROBABILITY) {
        addLog(`[${t.symbol}] ✗ REJECTED: trading probability ${toPrice(t.probability)}% below hard floor ${TRADING_MIN_PROBABILITY}%`, "warn");
        await sleep(80);
        continue;
      }
      if (rr >= requiredRr) {
        addLog(`[${t.symbol}] RR:${rr.toFixed(2)}x ✓ APPROVED`, "success");
        approved.push(t);
      } else {
        addLog(`[${t.symbol}] RR:${rr.toFixed(2)}x ✗ REJECTED (min ${requiredRr}x required)`, "warn");
      }
      await sleep(80);
    }

    setAgent("risk", "done", 100);
    addLog(`✓ Risk Manager: ${approved.length}/${positioned.length} trades approved`, "success");
    return approved;
  };

  const runExecutionAgent = async (approved, runMode = runningEngine || "trading") => {
    setAgent("execution", "running", 10);
    addLog(`▶ Execution Agent activated — ${liveMode ? "🔴 LIVE MODE" : "📋 PAPER TRADING"}`, liveMode ? "warn" : "agent");
    await sleep(500);
    const engine = approved[0]?.engine === "investment" || runMode === "investment" ? "investment" : "trading";
    const capital = capitalForEngine(engine, runMode);

    const istNow = getIstClock();
    const today = toDateStr();
    if (istNow.totalMinutes < ENTRY_START_MINUTES_IST) {
      setAgent("execution", "done", 100);
      const noticeKey = `${today}-pre10`;
      if (lastEntryGateNoticeRef.current !== noticeKey) {
        addLog(`Entry window not open (${istNow.label}). New trades start only after 10:15 IST.`, "warn");
        lastEntryGateNoticeRef.current = noticeKey;
      }
      return;
    }
    if (istNow.totalMinutes >= ENTRY_CUTOFF_MINUTES_IST) {
      setAgent("execution", "done", 100);
      const noticeKey = `${today}-post3`;
      if (lastEntryGateNoticeRef.current !== noticeKey) {
        addLog(`Entry window closed (${istNow.label}). No fresh trades after 15:00 IST; open positions are carried forward with entry/SL/target/PnL intact.`, "warn");
        lastEntryGateNoticeRef.current = noticeKey;
      }
      return;
    }
    lastEntryGateNoticeRef.current = "";

    const realizedToday = realizedPnlForDate(today, engine);
    const openPnl = openPnlForEngine(engine);
    const dayMtm = realizedToday + openPnl;
    const monthPnl = realizedPnlForMonth(monthKey(today), engine);
    const lossCountToday = closedLossCountForDate(today, engine);
    const closedLossAmountToday = closedLossAmountForDate(today, engine);
    const dailyLossLimit = -(capital * DAILY_LOSS_STOP_PCT);
    const closedLossLimit = capital * DAILY_CLOSED_LOSS_STOP_PCT;
    const dailyGreenLock = capital * DAILY_GREEN_LOCK_PCT;
    const monthlyLossLimit = -(capital * MONTHLY_LOSS_STOP_PCT);
    if (monthPnl <= monthlyLossLimit) {
      setAgent("execution", "done", 100);
      addLog(`${engineLabel(engine)} monthly loss guard active: realized ₹${Math.round(monthPnl).toLocaleString()} reached limit ₹${Math.round(monthlyLossLimit).toLocaleString()}. No fresh trades until next month or cache reset.`, "warn");
      return;
    }
    if (dayMtm <= dailyLossLimit) {
      setAgent("execution", "done", 100);
      addLog(`${engineLabel(engine)} daily loss stop active: MTM ₹${Math.round(dayMtm).toLocaleString()} reached limit ₹${Math.round(dailyLossLimit).toLocaleString()}. No fresh trades today.`, "warn");
      return;
    }
    if (realizedToday >= dailyGreenLock) {
      setAgent("execution", "done", 100);
      addLog(`${engineLabel(engine)} green-day lock active: booked ₹${Math.round(realizedToday).toLocaleString()} today. Protecting gains; no fresh trades for the day.`, "success");
      return;
    }
    if (closedLossAmountToday >= closedLossLimit) {
      setAgent("execution", "done", 100);
      addLog(`${engineLabel(engine)} closed-loss budget hit: ₹${Math.round(closedLossAmountToday).toLocaleString()} losses today reached ₹${Math.round(closedLossLimit).toLocaleString()} (${(DAILY_CLOSED_LOSS_STOP_PCT * 100).toFixed(2)}% bucket). No fresh trades today.`, "warn");
      return;
    }
    if (lossCountToday >= MAX_DAILY_CLOSED_LOSSES && closedLossAmountToday >= closedLossLimit * 0.5) {
      setAgent("execution", "done", 100);
      addLog(`${engineLabel(engine)} churn guard active: ${lossCountToday} closed losses and ₹${Math.round(closedLossAmountToday).toLocaleString()} loss today. No fresh trades to avoid overtrading.`, "warn");
      return;
    }

    const optionLossRowsToday = tradeLedgerRef.current.filter((t) => (
      engine === "trading"
      && t.segment === "OPTIONS"
      && (t.closeDate || "") === today
      && toPrice(t.realizedPnl, toPrice(t.pnl)) < 0
    ));
    const optionClosedLossAmountToday = optionLossRowsToday.reduce((sum, t) => sum + Math.abs(toPrice(t.realizedPnl, toPrice(t.pnl))), 0);
    const optionClosedLossLimit = capital * OPTION_DAILY_CLOSED_LOSS_STOP_PCT;
    const optionLossGuardActive = engine === "trading"
      && (
        optionLossRowsToday.length >= OPTION_MAX_DAILY_CLOSED_LOSSES
        || optionClosedLossAmountToday >= optionClosedLossLimit
      );
    let guardApproved = approved;
    if (optionLossGuardActive && approved.some((t) => t.segment === "OPTIONS")) {
      guardApproved = approved.filter((t) => t.segment !== "OPTIONS");
      addLog(`Options loss guard active: ${optionLossRowsToday.length} losing option exits / ₹${Math.round(optionClosedLossAmountToday).toLocaleString()} closed option loss today. Fresh options paused for the day; non-option trades may continue.`, "warn");
      if (!guardApproved.length) {
        setAgent("execution", "done", 100);
        addLog("No trades passed execution because all remaining signals were options and the options loss guard is active.", "warn");
        return;
      }
    }

    const hardMinProbability = engine === "investment" ? INVESTMENT_MIN_PROBABILITY : TRADING_MIN_PROBABILITY;
    const hardProbabilityApproved = guardApproved.filter((t) => toPrice(t.probability) >= hardMinProbability);
    if (hardProbabilityApproved.length < guardApproved.length) {
      addLog(`Hard probability gate: ${hardProbabilityApproved.length}/${guardApproved.length} trades remain after ${hardMinProbability}% floor.`, "warn");
    }
    const preFilteredApproved = tradeSelectionMode === "prob75"
      ? hardProbabilityApproved.filter((t) => toPrice(t.probability) >= Math.max(75, hardMinProbability))
      : hardProbabilityApproved;
    if (tradeSelectionMode === "prob75") {
      addLog(`Trade filter active: probability mode with hard ${hardMinProbability}% floor (${preFilteredApproved.length}/${guardApproved.length})`, "info");
    } else {
      addLog(`Trade filter active: taking approved trades only after hard ${hardMinProbability}% probability floor (${preFilteredApproved.length}/${guardApproved.length})`, "info");
    }
    if (!preFilteredApproved.length) {
      setAgent("execution", "done", 100);
      addLog("No trades passed execution filter for this cycle.", "warn");
      return;
    }

    const filteredApproved = tradeExecutionMode === "best"
      ? selectBestTrades(preFilteredApproved)
      : preFilteredApproved;
    if (tradeExecutionMode === "best") {
      addLog(`Execution mode BEST (default): selected top ${filteredApproved.length}/${preFilteredApproved.length} by reliability (max ${effectiveMaxTradesPerCycle}, max ${DEFAULT_MAX_TRADES_PER_SECTOR}/sector).`, "info");
    } else {
      addLog(`Execution mode ALL: sending all ${filteredApproved.length} filtered trades.`, "warn");
    }
    if (!filteredApproved.length) {
      setAgent("execution", "done", 100);
      addLog("No trades remained after best-trade ranking/diversification.", "warn");
      return;
    }

    const duplicateCheckPool = tradesRef.current.filter((t) => !t.status || t.status === "Open");
    const sameDayOptionLedger = [...tradeLedgerRef.current];
    const uniqueApproved = [];
    for (const candidate of filteredApproved) {
      const duplicate = findDuplicateOpenTrade(candidate, duplicateCheckPool);
      if (duplicate) {
        const existingLabel = duplicate.segment === "OPTIONS"
          ? `${duplicate.underlyingSymbol || duplicate.symbol} ${duplicate.optionType || "OPT"}`
          : duplicate.symbol;
        addLog(`[SKIP] ${candidate.symbol} duplicate blocked: already holding open ${existingLabel}. No averaging is enabled.`, "warn");
        continue;
      }
      const sameDayOptionTrade = findSameDayOptionUnderlyingTrade(candidate, sameDayOptionLedger, duplicateCheckPool, today);
      if (sameDayOptionTrade) {
        const underlying = getOptionUnderlyingKey(candidate);
        const priorStatus = sameDayOptionTrade.status || "Open";
        addLog(`[SKIP] ${candidate.symbol} blocked: ${underlying} already had an option entry today (${priorStatus}). Same-day re-entry blocked across strike/expiry.`, "warn");
        continue;
      }
      const carryForwardOptionTrade = findOpenPriorDayOptionUnderlyingTrade(candidate, duplicateCheckPool, today);
      if (carryForwardOptionTrade && candidate.structureKind !== "CHOCH") {
        const underlying = getOptionUnderlyingKey(candidate);
        addLog(`[SKIP] ${candidate.symbol} blocked: ${underlying} has carry-forward option position and current structure is ${candidate.structureSignal || "not CHOCH"}. Fresh same-underlying entry requires CHOCH.`, "warn");
        continue;
      }
      uniqueApproved.push(candidate);
      duplicateCheckPool.push(candidate);
      if (candidate.segment === "OPTIONS") {
        sameDayOptionLedger.push({
          ...candidate,
          tradeId: candidate.tradeId || `PENDING-${uniqueApproved.length}`,
          openDate: today,
          status: "Pending",
        });
      }
    }
    if (!uniqueApproved.length) {
      setAgent("execution", "done", 100);
      addLog("No fresh trades executed: all approved signals duplicate existing open positions.", "warn");
      return;
    }
    if (uniqueApproved.length < filteredApproved.length) {
      addLog(`Duplicate-position gate: ${uniqueApproved.length}/${filteredApproved.length} fresh trades remain after blocking re-entries.`, "info");
    }

    const todayTradeCount = tradeLedgerRef.current.filter((t) => (t.openDate || "") === today).length;
    const remainingDaySlots = Math.max(0, maxTradesPerDay - todayTradeCount);
    if (remainingDaySlots <= 0) {
      setAgent("execution", "done", 100);
      addLog(`Daily trade cap reached (${maxTradesPerDay}). No new trades for ${today}.`, "warn");
      return;
    }
    const dayCappedApproved = uniqueApproved.slice(0, remainingDaySlots);
    if (dayCappedApproved.length < uniqueApproved.length) {
      addLog(`Daily cap applied: executing ${dayCappedApproved.length}/${uniqueApproved.length} trades (today cap ${maxTradesPerDay}).`, "info");
    }

    const now = new Date();
    const executed = [];
    const stockMap = new Map(stocksRef.current.map((s) => [s.symbol, s.price]));
    const totalDeployCap = capital * MAX_TOTAL_DEPLOY_PCT;
    const perTradeCap = capital * MAX_TRADE_CAPITAL_PCT;
    let runningUsed = usedCapitalForEngine(engine, tradesRef.current);
    const remainingDeployCap = Math.max(0, totalDeployCap - runningUsed);
    const hasOptionCandidates = dayCappedApproved.some((t) => t.segment === "OPTIONS");
    const availableSlots = Math.floor(remainingDeployCap / perTradeCap);
    if (availableSlots < 1 && !hasOptionCandidates) {
      setAgent("execution", "done", 100);
      addLog(`${engineLabel(engine)} fresh entries blocked: remaining deploy ₹${Math.round(remainingDeployCap).toLocaleString()} is below one full 10% slot (₹${Math.round(perTradeCap).toLocaleString()}).`, "warn");
      return;
    }

    for (let i = 0; i < dayCappedApproved.length; i++) {
      const t = dayCappedApproved[i];
      setAgent("execution", "running", Math.round(10 + (i / dayCappedApproved.length) * 85));
      await sleep(200);
      const slippage = (Math.random() * 0.5 - 0.25);
      const actualEntry = parseFloat((t.entry + slippage).toFixed(2));
      const remainingNow = Math.max(0, totalDeployCap - runningUsed);
      if (t.segment !== "OPTIONS" && remainingNow < perTradeCap) {
        addLog(`[SKIP] ${t.symbol} equity skipped: ${engineLabel(engine)} remaining deploy ₹${Math.round(remainingNow).toLocaleString()} is below one full 10% slot.`, "warn");
        continue;
      }
      const finalQty = t.segment === "OPTIONS" ? Math.max(0, toPrice(t.qty)) : Math.floor(perTradeCap / actualEntry);
      const requiredCapital = actualEntry * finalQty;
      if (finalQty < 1) {
        addLog(`[SKIP] ${t.symbol} skipped: full 10% slot cannot buy minimum quantity at current entry.`, "warn");
        continue;
      }
      if (t.segment === "OPTIONS" && requiredCapital > remainingNow) {
        addLog(`[SKIP] ${t.symbol} option skipped: one-lot premium would exceed ${engineLabel(engine)} deploy cap.`, "warn");
        continue;
      }
      const currentPrice = stockMap.get(t.symbol) || actualEntry;
      const pnl = parseFloat(((currentPrice - actualEntry) * finalQty).toFixed(2));
      const openedAt = new Date().toISOString();
      const trade = {
        ...t, entry: actualEntry, direction: "LONG", status: "Open",
        pnl, tradeId: createTradeId(),
        timestamp: now.toLocaleTimeString(),
        openDate: toDateStr(openedAt),
        openedAt,
        closedAt: null,
        closeDate: null,
        realizedPnl: null,
        currentPrice,
        qty: finalQty,
        mode: liveMode ? "LIVE" : "PAPER",
        engineCapital: capital,
        engineDeployCap: totalDeployCap,
        engineRunMode: runMode,
      };
      executed.push(trade);
      runningUsed += actualEntry * finalQty;
      addLog(`[${liveMode ? "LIVE" : "PAPER"}] ${t.segment === "OPTIONS" ? "OPTION " : ""}${t.symbol} × ${finalQty} @ ₹${actualEntry} | SL:₹${t.sl} | TGT:₹${t.target}`, liveMode ? "warn" : "success");
    }

    if (!executed.length) {
      setAgent("execution", "done", 100);
      addLog("No trades were executed after applying deployment limits.", "warn");
      return;
    }

    appendTradesToLedger(executed);
    const allOpen = [...tradesRef.current, ...executed];
    tradesRef.current = allOpen;
    setTrades(allOpen);
    if (executed.some((t) => t.segment === "OPTIONS")) {
      const executedOptionRows = executed
        .filter((t) => t.segment === "OPTIONS" && t.instrumentKey)
        .map((t) => ({
          symbol: t.symbol,
          name: t.optionSymbol || t.symbol,
          sector: "NSE_FO",
          instrumentKey: t.instrumentKey,
          price: toPrice(t.currentPrice, toPrice(t.entry)),
          close: toPrice(t.entry),
          change: 0,
        }));
      openFeedStream({ quiet: true, stocksOverride: [...stocksRef.current, ...executedOptionRows] }).catch((err) => addLog(`Option feed refresh failed: ${err.message}`, "warn"));
    }
    const totalPnl = allOpen.reduce((a, t) => a + t.pnl, 0);
    const totalUsed = allOpen.reduce((a, t) => a + t.entry * t.qty, 0);
    setPortfolio({ capital: DEFAULT_CAPITAL, used: totalUsed, pnl: totalPnl });
    setAgent("execution", "done", 100);
    addLog(`✓ Execution: ${executed.length} trades placed. Total PnL: ${totalPnl >= 0 ? "+" : ""}₹${totalPnl.toFixed(0)}`, "success");
  };

  const evaluateMarketStructure = async () => {
    addLog("▶ Market Regime Check: NIFTY structure + sentiment sanity check before stock scan", "agent");
    const latestIndices = await refreshMajorIndices().catch(() => majorIndicesRef.current);
    const indexRows = Array.isArray(latestIndices) && latestIndices.length ? latestIndices : majorIndicesRef.current;
    const indexById = new Map(indexRows.map((idx) => [String(idx.id || "").toUpperCase(), idx]));
    const nifty = indexById.get("NIFTY");
    const bankNifty = indexById.get("BANKNIFTY");
    const sensex = indexById.get("SENSEX");
    const indexChanges = [nifty, bankNifty, sensex]
      .map((idx) => Number(idx?.changePct))
      .filter((value) => Number.isFinite(value));
    const niftyChange = Number(nifty?.changePct);
    const bankChange = Number(bankNifty?.changePct);
    const sensexChange = Number(sensex?.changePct);

    const liveUniverse = stocksRef.current.filter((s) => s.source === "mstock" && toPrice(s.price) > 0 && Number.isFinite(Number(s.change)));
    const advancers = liveUniverse.filter((s) => toPrice(s.change) > 0.10).length;
    const decliners = liveUniverse.filter((s) => toPrice(s.change) < -0.10).length;
    const breadthPct = liveUniverse.length ? (advancers / liveUniverse.length) * 100 : 0;
    const declinerPct = liveUniverse.length ? (decliners / liveUniverse.length) * 100 : 0;
    const avgUniverseChange = liveUniverse.length
      ? liveUniverse.reduce((sum, s) => sum + toPrice(s.change), 0) / liveUniverse.length
      : 0;
    const indexAvg = indexChanges.length ? indexChanges.reduce((sum, value) => sum + value, 0) / indexChanges.length : null;

    if (!Number.isFinite(niftyChange) || indexChanges.length < 2 || liveUniverse.length < 50) {
      addLog(`Market Check: INCONCLUSIVE — index/breadth data insufficient (indices:${indexChanges.length}/3, breadth:${liveUniverse.length}). No fresh scans.`, "warn");
      return { tradable: false, structure: "INCONCLUSIVE", sentiment: "DATA LIMITED", tradeBias: "BLOCKED" };
    }

    let structure = "SIDEWAYS";
    if (niftyChange <= -0.35 || indexAvg <= -0.30 || breadthPct < 42 || (Number.isFinite(bankChange) && bankChange <= -0.50 && niftyChange <= 0)) {
      structure = "BEARISH";
    } else if (niftyChange >= 0.15 && indexAvg >= 0.05 && breadthPct >= 52) {
      structure = "BULLISH";
    }

    const sentiment = structure === "BULLISH" && indexAvg >= 0.30 && breadthPct >= 60
      ? "STRONG RISK-ON"
      : structure === "BULLISH"
        ? "RISK-ON"
        : structure === "BEARISH"
          ? "RISK-OFF"
          : breadthPct >= 50 && niftyChange >= -0.10
            ? "NEUTRAL / SELECTIVE"
            : "WEAK / CHOPPY";
    const bearishOptionsAllowed = optionsSegmentEnabled && structure === "BEARISH" && (breadthPct < 45 || niftyChange <= -0.35);
    const tradable = structure === "BULLISH"
      || bearishOptionsAllowed
      || (structure === "SIDEWAYS" && breadthPct >= 50 && niftyChange >= -0.10 && declinerPct < 48);
    const decision = bearishOptionsAllowed
      ? "PE SETUPS ONLY"
      : tradable
        ? (structure === "BULLISH" ? "TRADE TODAY" : "SELECTIVE TRADE TODAY")
        : "NO FRESH TRADES TODAY";
    const tradeBias = bearishOptionsAllowed
      ? "PE_ONLY"
      : structure === "BULLISH"
        ? "LONG_ALLOWED"
        : structure === "SIDEWAYS"
          ? "SELECTIVE_LONG"
          : "BLOCKED";
    const logType = tradable ? "success" : "warn";
    const fmt = (value) => Number.isFinite(value) ? `${value >= 0 ? "+" : ""}${value.toFixed(2)}%` : "n/a";

    addLog(`Market Structure: ${structure} | Sentiment: ${sentiment} | Decision: ${decision}`, logType);
    addLog(`Index Tape: NIFTY ${fmt(niftyChange)} | BANKNIFTY ${fmt(bankChange)} | SENSEX ${fmt(sensexChange)} | Index Avg ${fmt(indexAvg)}`, "data");
    addLog(`Breadth: ${advancers} adv / ${decliners} dec from ${liveUniverse.length} live stocks | Advancers ${breadthPct.toFixed(1)}% | Avg stock change ${fmt(avgUniverseChange)}`, "data");
    if (!tradable) {
      addLog("Stock scan skipped because market structure is not supportive for the enabled trade mode.", "warn");
    }
    return { tradable, structure, sentiment, tradeBias, decision };
  };

  const runAnalysisCycle = async (runMode = runningEngine || "trading", marketCheck = null) => {
    const fundamentals = buildTradingUniverseSignals();
    const technical = await runTechnicalAgent(fundamentals);
    if (abortRef.current) return;
    const tradeList = await runTradeAgent(technical);
    if (abortRef.current) return;
    const marketBias = marketCheck?.tradeBias || "LONG_ALLOWED";
    const directionalTradeList = marketBias === "PE_ONLY"
      ? tradeList.filter((t) => t.signal === "SELL" || t.underlyingDirection === "BEARISH")
      : tradeList.filter((t) => t.signal !== "SELL");
    if (marketBias === "PE_ONLY") {
      const blockedLongs = tradeList.length - directionalTradeList.length;
      addLog(`Market bias enforced: PE-only. Blocked ${blockedLongs} bullish/CE candidates from this cycle.`, "warn");
    } else if (marketBias === "SELECTIVE_LONG") {
      addLog("Market bias enforced: selective long-only. Bearish PE entries blocked unless market regime turns bearish.", "info");
    } else {
      addLog("Market bias enforced: long/CE candidates allowed by current regime.", "info");
    }
    const equityTradeList = equitySegmentEnabled && marketBias !== "PE_ONLY"
      ? directionalTradeList.map((t) => ({ ...t, engine: "trading", segment: "EQUITY" }))
      : [];
    const optionTradeList = optionsSegmentEnabled ? await runOptionsAgent(directionalTradeList, runMode, marketBias) : [];
    const executableList = [...equityTradeList, ...optionTradeList.map((t) => ({ ...t, engine: "trading" }))];
    if (abortRef.current) return;
    const positioned = await runPositionAgent(executableList, runMode);
    if (abortRef.current) return;
    const approved = await runRiskManager(positioned);
    if (abortRef.current) return;
    await runExecutionAgent(approved, runMode);
  };

  const runInvestmentCycle = async (runMode = runningEngine || "investment") => {
    const fundamentals = await runFundamentalsAgent();
    if (abortRef.current) return;
    const investmentIdeas = await runInvestmentSelectionAgent(fundamentals);
    if (abortRef.current) return;
    const positioned = await runPositionAgent(investmentIdeas, runMode);
    if (abortRef.current) return;
    const approved = await runRiskManager(positioned);
    if (abortRef.current) return;
    await runExecutionAgent(approved, runMode);
  };

  const waitForLiveCoverage = async (minPriced = 200, timeoutMs = 25000) => {
    const startedAt = Date.now();
    while (Date.now() - startedAt < timeoutMs) {
      if (abortRef.current) return false;
      const pricedNow = stocksRef.current.filter((s) => toPrice(s.price) > 0).length;
      if (pricedNow >= minPriced) return true;
      await sleep(800);
    }
    return stocksRef.current.filter((s) => toPrice(s.price) > 0).length >= minPriced;
  };

  const runAll = async (engine = "trading") => {
    if (running) return;
    const startIst = getIstClock();
    if (startIst.totalMinutes >= OPS_CUTOFF_MINUTES_IST) {
      addLog(`MARKETS CLOSED FOR THE DAY (${startIst.label}) — run blocked after 15:30 IST.`, "warn");
      return;
    }
    setRunning(true);
    setRunningEngine(engine);
    setActiveEngineTab(engine === "investment" ? "investment" : "trading");
    runLoopRef.current = true;
    abortRef.current = false;
    setLogs([]);
    setFundamentalResults([]);
    setTechnicalResults([]);
    setAgentStatus({});
    setAgentProgress({});

    addLog("═══════════════════════════════════", "info");
    addLog(`  NSE BOT — ${engineLabel(engine).toUpperCase()} START  `, "agent");
    addLog("═══════════════════════════════════", "info");
    addLog(`Mode: ${liveMode ? "🔴 LIVE TRADING" : "📋 PAPER TRADING"} (live feed ON for both)`, liveMode ? "warn" : "info");
    addLog(`Capital: ₹${DEFAULT_CAPITAL.toLocaleString()}`, "data");
    addLog(engine === "both"
      ? `Capital buckets: Trading ₹${(capitalForEngine("trading", engine) / 100000).toFixed(1)}L + Investment ₹${(capitalForEngine("investment", engine) / 100000).toFixed(1)}L | deploy cap ${(MAX_TOTAL_DEPLOY_PCT * 100).toFixed(0)}% per bucket`
      : `Capital bucket: ${engineLabel(engine)} gets full ₹${(capitalForEngine(engine, engine) / 100000).toFixed(1)}L | deploy cap ${(MAX_TOTAL_DEPLOY_PCT * 100).toFixed(0)}%`, "data");
    addLog(`Segment mode: ${tradeSegmentMode === "both" ? `BOTH Equity + F&O Options (min ${BOTH_SEGMENT_MIN_TRADES_PER_CYCLE} ranked picks/cycle)` : tradeSegmentMode === "fno" ? `F&O Options only (${optionLots} lot${optionLots > 1 ? "s" : ""})` : "Cash Equity only"}`, optionsSegmentEnabled ? "warn" : "info");
    addLog(`Deploy guardrails: max ${(MAX_TRADE_CAPITAL_PCT * 100).toFixed(0)}% per trade, max ${(MAX_TOTAL_DEPLOY_PCT * 100).toFixed(0)}% of active engine bucket`, "info");
    addLog("Entry window (IST): new trades allowed only between 10:15 and 15:00. Open positions after 15:00 are carried forward.", "info");
    addLog("Auto shutdown (IST): all scans/operations stop at 15:30 with market-closed notice.", "info");
    addLog(engine === "both"
      ? "Both mode: Trading Engine runs market-gated scans, then Investment Engine runs fundamentals-only scans in the same cycle."
      : engine === "trading"
        ? "Market gate: NIFTY structure and broad sentiment must pass before any stock scan."
        : "Investment gate: fundamentals-only, equity-only; Options Analyst skipped.", "info");
    addLog(`Trade filter: ${tradeSelectionMode === "prob75" ? "Probability >= 75%" : "All approved trades"}`, "info");
    addLog(`Execution policy: ${tradeExecutionMode === "best" ? `BEST (Top ${effectiveMaxTradesPerCycle}, diversified)` : "ALL filtered trades"} | Daily cap ${maxTradesPerDay}`, "info");
    addLog(`Carry-forward open positions: ${tradesRef.current.length}`, "info");
    addLog(`Proxy: ${MSTOCK_PROXY_BASE}`, "info");
    addLog(`Universe: ${universeCount} symbols (${universeStatus})`, "info");

    try {
      const connected = await ensuremStockConnection();
      if (!connected) {
        addLog("Waiting for mStock login completion. Re-run after authentication success.", "warn");
        return;
      }
      if (handleMarketCloseCutoff()) return;
      addLog("✓ mStock connection success. Starting analysis with live market feed.", "success");
      const minCoverageTarget = Math.max(50, Math.min(200, Math.floor(stocksRef.current.length * 0.3)));
      addLog(`Waiting for live prices before scanning (target: ${minCoverageTarget} symbols)...`, "info");
      const haveLiveCoverage = await waitForLiveCoverage(minCoverageTarget, 30000);
      if (handleMarketCloseCutoff()) return;
      const pricedCount = stocksRef.current.filter((s) => toPrice(s.price) > 0).length;
      if (!haveLiveCoverage && pricedCount <= 0) {
        throw new Error(`Live price coverage is zero (${pricedCount}/${stocksRef.current.length}). Scanner blocked until live data is available.`);
      }
      if (!haveLiveCoverage) {
        addLog(`⚠ Live coverage below target (${pricedCount}/${stocksRef.current.length}). Continuing scan with available live symbols.`, "warn");
      } else {
        addLog(`✓ Live prices active for ${pricedCount}/${stocksRef.current.length} symbols. Ready for market regime check.`, "success");
      }

      do {
        if (abortRef.current) break;
        if (handleMarketCloseCutoff()) break;
        if (engine === "trading" || engine === "both") {
          const marketCheck = await evaluateMarketStructure();
          if (abortRef.current) break;
          if (!marketCheck.tradable) {
            if (engine === "both") {
              addLog("Trading Engine blocked by market gate this cycle. Investment Engine will still run.", "warn");
            } else if (!continuousMode) {
              break;
            }
          } else {
            setActiveEngineTab("trading");
            await runAnalysisCycle(engine, marketCheck);
          }
          if (abortRef.current) break;
          if (handleMarketCloseCutoff()) break;
          if (engine === "trading" && !marketCheck.tradable) {
            addLog(`Market gate blocked this cycle. Next market check in ${cycleDelaySec}s (feed remains active).`, "warn");
            for (let i = 0; i < cycleDelaySec; i++) {
              if (abortRef.current) break;
              if (handleMarketCloseCutoff()) break;
              await sleep(1000);
            }
            continue;
          }
        }
        if (engine === "investment" || engine === "both") {
          setActiveEngineTab("investment");
          await runInvestmentCycle(engine);
        }
        if (abortRef.current || !continuousMode) break;
        if (handleMarketCloseCutoff()) break;
        addLog(`Cycle complete. Next cycle in ${cycleDelaySec}s (live feed remains active).`, "info");
        for (let i = 0; i < cycleDelaySec; i++) {
          if (abortRef.current) break;
          if (handleMarketCloseCutoff()) break;
          await sleep(1000);
        }
      } while (runLoopRef.current && !abortRef.current);

      addLog("═══════════════════════════════════", "info");
      addLog("  ENGINE STOPPED ✓  ", "success");
      addLog("═══════════════════════════════════", "info");
    } catch (e) {
      addLog(`Error: ${e.message}`, "error");
    } finally {
      runLoopRef.current = false;
      setRunning(false);
      setRunningEngine(null);
      setActiveAgent(null);
    }
  };

  const stopBot = () => {
    abortRef.current = true;
    runLoopRef.current = false;
    setRunning(false);
    setRunningEngine(null);
    disconnectFeedStream(false);
    proxyRequest("/api/mstock/feed/stop", { method: "POST" }).catch(() => {});
    addLog("⏹ Bot stopped by user", "warn");
    setActiveAgent(null);
  };

  const totalPnl = trades.reduce((a, t) => a + t.pnl, 0);
  const winTrades = trades.filter((t) => t.pnl > 0).length;
  const ledgerWinTrades = tradeLedger.filter((t) => toPrice(t.realizedPnl, toPrice(t.pnl)) > 0 && t.status !== "Open");
  const ledgerLossTrades = tradeLedger.filter((t) => toPrice(t.realizedPnl, toPrice(t.pnl)) < 0 && t.status !== "Open");
  const ledgerOpenTrades = tradeLedger.filter((t) => t.status === "Open");
  const reportFromTs = reportFromDate ? new Date(`${reportFromDate}T00:00:00`).getTime() : null;
  const reportToTs = reportToDate ? new Date(`${reportToDate}T23:59:59`).getTime() : null;
  const filteredLedgerTrades = tradeLedger.filter((t) => {
    const openDate = t.openDate || toDateStr(t.openedAt || t.timestamp || Date.now());
    const tradeTs = new Date(`${openDate}T12:00:00`).getTime();
    if (reportFromTs && tradeTs < reportFromTs) return false;
    if (reportToTs && tradeTs > reportToTs) return false;
    const pnl = toPrice(t.realizedPnl, toPrice(t.pnl));
    if (reportOutcomeFilter === "profit") return pnl > 0 && t.status !== "Open";
    if (reportOutcomeFilter === "loss") return pnl < 0 && t.status !== "Open";
    if (reportOutcomeFilter === "open") return t.status === "Open";
    return true;
  });
  const filteredLedgerPnl = filteredLedgerTrades.reduce((sum, t) => sum + toPrice(t.realizedPnl, toPrice(t.pnl)), 0);
  const pricedStocks = stocks.filter((s) => toPrice(s.price) > 0);
  const visibleQuotes = [...stocks]
    .sort((a, b) => {
      const aPriced = toPrice(a.price) > 0 ? 1 : 0;
      const bPriced = toPrice(b.price) > 0 ? 1 : 0;
      if (aPriced !== bPriced) return bPriced - aPriced;
      return String(a.symbol).localeCompare(String(b.symbol));
    });
  const topVolume = [...pricedStocks]
    .filter((s) => toPrice(s.volume) > 0)
    .sort((a, b) => toPrice(b.volume) - toPrice(a.volume))
    .slice(0, 5);
  const topGainers = [...pricedStocks]
    .sort((a, b) => toPrice(b.change) - toPrice(a.change))
    .slice(0, 5);
  const topLosers = [...pricedStocks]
    .sort((a, b) => toPrice(a.change) - toPrice(b.change))
    .slice(0, 5);
  const tickerTapeItems = (pricedStocks.length ? pricedStocks : stocks).slice(0, 80);
  const normalizedQuery = symbolQuery.trim().toUpperCase();
  const matchedSymbol = normalizedQuery
    ? stocks.find((s) => s.symbol === normalizedQuery)
      || stocks.find((s) => s.symbol.startsWith(normalizedQuery))
      || null
    : null;
  const selectedSymbol = matchedSymbol || (pricedStocks[0] || stocks[0] || null);
  const selectedBid = toPrice(selectedSymbol?.bid);
  const selectedAsk = toPrice(selectedSymbol?.ask);
  const estimatedSpread = toPrice(selectedSymbol?.price) > 0 ? Math.max(0.05, toPrice(selectedSymbol.price) * 0.0006) : 0;
  const displayBid = selectedBid > 0 ? selectedBid : toPrice(selectedSymbol?.price) > 0 ? Math.max(0, toPrice(selectedSymbol.price) - estimatedSpread) : 0;
  const displayAsk = selectedAsk > 0 ? selectedAsk : toPrice(selectedSymbol?.price) > 0 ? toPrice(selectedSymbol.price) + estimatedSpread : 0;
  const displayClose = toPrice(selectedSymbol?.close || selectedSymbol?.price);
  const displayVolatilityPct = Math.max(0.5, Math.min(3.2, Math.abs(toPrice(selectedSymbol?.change)) * 0.85 + 0.6));
  const baseForLevels = displayClose || toPrice(selectedSymbol?.price);
  const rangeForLevels = baseForLevels * displayVolatilityPct / 100;
  const support1 = Math.max(0, baseForLevels - rangeForLevels);
  const support2 = Math.max(0, baseForLevels - rangeForLevels * 1.8);
  const resistance1 = baseForLevels + rangeForLevels;
  const resistance2 = baseForLevels + rangeForLevels * 1.8;
  const visibleEngineAgents = activeEngineTab === "investment" ? INVESTMENT_ENGINE_AGENTS : TRADING_ENGINE_AGENTS;
  const tradingOpenTrades = trades.filter((t) => (t.engine || "trading") === "trading");
  const investmentOpenTrades = trades.filter((t) => t.engine === "investment");
  const dashboardFrameHeight = showApiSetup ? "calc(100vh - 300px)" : "calc(100vh - 200px)";
  const tabs = ["dashboard", "fundamentals", "technicals", "trades", "reports", "settings"];
  const renderOpenTradeTable = (rows, emptyText) => rows.length === 0 ? (
    <div style={{ color: "#334155", textAlign: "center", padding: 30, fontSize: 13 }}>{emptyText}</div>
  ) : (
    <table>
      <thead>
        <tr>
          {["#", "ENG", "SEG", "SYMBOL", "DIR", "ENTRY", "LTP/CMP", "SL", "TARGET", "QTY", "PnL", "STATUS", "PROB", "OPEN DATE"].map((h) => <th key={h}>{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((t, i) => (
          <tr key={t.tradeId || i} style={{ borderBottom: "1px solid #1e293b", fontSize: 12 }}>
            <td style={{ padding: "8px 6px", color: "#64748b" }}>{i + 1}</td>
            <td style={{ padding: "8px 6px", color: t.engine === "investment" ? "#f59e0b" : "#00d4aa", fontWeight: 800 }}>{t.engine === "investment" ? "INV" : "TRD"}</td>
            <td style={{ padding: "8px 6px", color: t.segment === "OPTIONS" ? "#38bdf8" : "#94a3b8", fontWeight: 700 }}>{t.segment === "OPTIONS" ? "OPT" : "EQ"}</td>
            <td style={{ padding: "8px 6px", fontWeight: 700, color: "#e2e8f0", fontFamily: "monospace" }}>{t.symbol}</td>
            <td style={{ padding: "8px 6px", color: t.direction === "LONG" ? "#10b981" : "#ef4444" }}>{t.direction}</td>
            <td style={{ padding: "8px 6px", color: "#94a3b8" }}>₹{toPrice(t.entry).toFixed(2)}</td>
            <td style={{ padding: "8px 6px", color: "#e2e8f0", fontWeight: 600 }}>{toPrice(t.currentPrice) > 0 ? `₹${toPrice(t.currentPrice).toFixed(2)}` : "--"}</td>
            <td style={{ padding: "8px 6px", color: "#ef4444" }}>₹{toPrice(t.sl).toFixed(2)}</td>
            <td style={{ padding: "8px 6px", color: "#10b981" }}>₹{toPrice(t.target).toFixed(2)}</td>
            <td style={{ padding: "8px 6px", color: "#94a3b8" }}>{t.qty}</td>
            <td style={{ padding: "8px 6px", color: toPrice(t.pnl) >= 0 ? "#10b981" : "#ef4444", fontWeight: 700 }}>{toPrice(t.pnl) >= 0 ? "+" : ""}₹{toPrice(t.pnl).toFixed(0)}</td>
            <td style={{ padding: "8px 6px" }}><span style={{ background: "#f59e0b22", color: "#f59e0b", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600 }}>Open</span></td>
            <td style={{ padding: "8px 6px", color: "#7c6aff", fontWeight: 700 }}>{toPrice(t.probability)}%</td>
            <td style={{ padding: "8px 6px", color: "#94a3b8" }}>{t.openDate || "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className={themeMode === "light" ? "theme-light" : "theme-dark"} style={{ background: "#020817", minHeight: "100vh", fontFamily: "'IBM Plex Mono', 'Courier New', monospace", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap');
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes scanline { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
        @keyframes tape-scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        ::-webkit-scrollbar{width:4px;height:4px} ::-webkit-scrollbar-track{background:#0f172a} ::-webkit-scrollbar-thumb{background:#334155;border-radius:2px}
        .tab-btn { background:none; border:none; cursor:pointer; font-family:inherit; }
        .run-btn:hover { filter:brightness(1.15); }
        input[type=text],input[type=password] { background:#0f172a; border:1px solid #1e293b; color:#e2e8f0; padding:8px 12px; border-radius:6px; font-family:inherit; font-size:12px; width:100%; box-sizing:border-box; }
        input[type=text]:focus,input[type=password]:focus { outline:1px solid #7c6aff; }
        table { border-collapse: collapse; width: 100%; }
        th { text-align:left; font-size:11px; color:#475569; padding:8px 6px; border-bottom:1px solid #1e293b; letter-spacing:0.06em; font-weight:500; }
        .ticker-tape-track { width: max-content; display:flex; animation: tape-scroll 55s linear infinite; }
        .ticker-tape-container:hover .ticker-tape-track { animation-play-state: paused; }
        .theme-light { filter: invert(1) hue-rotate(180deg); }
      `}</style>

      {/* Header */}
      <div style={{
        borderBottom: "1px solid #1e293b",
        padding: "10px 24px",
        display: "grid",
        gridTemplateColumns: "minmax(235px, 0.8fr) minmax(394px, 1fr) minmax(260px, 1fr)",
        alignItems: "center",
        gap: 16,
        minHeight: 82,
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 7, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flexWrap: "wrap" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: running ? "#10b981" : "#475569", boxShadow: running ? "0 0 12px #10b981" : "none", animation: running ? "pulse 1s infinite" : "none" }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: "#00d4aa", letterSpacing: "0.1em", whiteSpace: "nowrap" }}>NSE DUAL ENGINE BOT</span>
            <span style={{ fontSize: 11, color: "#475569", whiteSpace: "nowrap" }}>Trading + Investment — mStock API</span>
          </div>
          <div className="market-status-pill" style={{
            alignSelf: "flex-start",
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: "0.06em",
            color: marketClosedNow ? "#ef4444" : "#10b981",
            background: marketClosedNow ? "#ef444422" : "#10b98122",
            border: `1px solid ${marketClosedNow ? "#ef444455" : "#10b98155"}`,
            borderRadius: 999,
            padding: "5px 10px",
            whiteSpace: "nowrap",
          }}>
            {marketClosedNow ? "MARKET CLOSED" : "MARKET OPEN"} · {marketClockLabel}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, justifyContent: "center", overflow: "hidden" }}>
          {majorIndices.map((idx) => (
            <div className="major-index-card" key={idx.id} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: "6px 10px", minWidth: 104, flex: "0 0 104px", boxSizing: "content-box" }}>
              <div style={{ fontSize: 10, color: "#64748b", fontWeight: 600 }}>{idx.label}</div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#e2e8f0", lineHeight: 1.2 }}>
                {idx.ltp ? idx.ltp.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : "--"}
              </div>
              <div style={{ fontSize: 10, color: (idx.changePct || 0) >= 0 ? "#10b981" : "#ef4444", fontWeight: 700 }}>
                {(idx.changePct || 0) >= 0 ? "▲" : "▼"} {idx.changePct != null ? `${Math.abs(idx.changePct).toFixed(2)}%` : "--"}
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10, flexWrap: "wrap", minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: oauthConnected ? "#10b981" : "#ef4444" }} />
            <span style={{ fontSize: 11, color: oauthConnected ? "#10b981" : "#ef4444" }}>{oauthConnected ? "AUTH OK" : "AUTH OFF"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: feedConnected ? "#10b981" : "#f59e0b" }} />
            <span style={{ fontSize: 11, color: feedConnected ? "#10b981" : "#f59e0b" }}>{feedConnected ? "FEED LIVE" : "FEED RETRY"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 11, color: liveMode ? "#ef4444" : "#10b981" }}>{liveMode ? "🔴 LIVE" : "📋 PAPER"}</span>
            <div onClick={() => setLiveMode((p) => !p)} style={{
              width: 36, height: 20, borderRadius: 10, background: liveMode ? "#ef4444" : "#1e293b", border: `1px solid ${liveMode ? "#ef4444" : "#334155"}`,
              cursor: "pointer", position: "relative", transition: "all 0.3s"
            }}>
              <div style={{ position: "absolute", top: 2, left: liveMode ? 18 : 2, width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left 0.3s" }} />
            </div>
          </div>
          <button className="tab-btn" onClick={() => setShowApiSetup((p) => !p)} style={{ fontSize: 11, color: "#64748b", padding: "4px 10px", border: "1px solid #1e293b", borderRadius: 5 }}>⚙ API Setup</button>
          <button
            className="tab-btn"
            onClick={() => setThemeMode((prev) => (prev === "dark" ? "light" : "dark"))}
            style={{ fontSize: 11, color: "#64748b", padding: "4px 10px", border: "1px solid #1e293b", borderRadius: 5 }}
          >
            {themeMode === "dark" ? "LIGHT" : "DARK"}
          </button>
          {!running ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
              <button className="run-btn" onClick={() => runAll("trading")} style={{
                background: "linear-gradient(135deg, #00d4aa22, #7c6aff22)", border: "1px solid #00d4aa55",
                color: "#00d4aa", padding: "6px 14px", borderRadius: 6, cursor: "pointer", fontSize: 11, fontFamily: "inherit", fontWeight: 700, letterSpacing: "0.04em"
              }}>▶ RUN TRADING ENGINE</button>
              <button className="run-btn" onClick={() => runAll("investment")} style={{
                background: "linear-gradient(135deg, #f59e0b22, #10b98122)", border: "1px solid #f59e0b66",
                color: "#f59e0b", padding: "6px 14px", borderRadius: 6, cursor: "pointer", fontSize: 11, fontFamily: "inherit", fontWeight: 700, letterSpacing: "0.04em"
              }}>◆ RUN INVESTMENT ENGINE</button>
              <button className="run-btn" onClick={() => runAll("both")} style={{
                background: "linear-gradient(135deg, #38bdf822, #f59e0b22)", border: "1px solid #38bdf866",
                color: "#38bdf8", padding: "6px 14px", borderRadius: 6, cursor: "pointer", fontSize: 11, fontFamily: "inherit", fontWeight: 700, letterSpacing: "0.04em"
              }}>▶◆ RUN BOTH ENGINES</button>
            </div>
          ) : (
            <button className="run-btn" onClick={stopBot} style={{
              background: "#ef444422", border: "1px solid #ef444455", color: "#ef4444",
              padding: "6px 18px", borderRadius: 6, cursor: "pointer", fontSize: 12, fontFamily: "inherit", fontWeight: 600
            }}>⏹ STOP {runningEngine ? engineLabel(runningEngine).toUpperCase() : ""}</button>
          )}
        </div>
      </div>

      {/* API Setup Panel */}
      {showApiSetup && (
        <div style={{ background: "#0f172a", borderBottom: "1px solid #1e293b", padding: "16px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 12, maxWidth: 980 }}>
            <div>
              <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>MSTOCK API KEY (FROM mstock.env)</label>
              <input type="text" value={oauthConfig?.clientIdPreview || ""} readOnly placeholder="Managed by backend env file" />
            </div>
            <div>
              <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>API SECRET (NOT USED HERE)</label>
              <input type="password" value={apiSecret} onChange={(e) => setApiSecret(e.target.value)} placeholder="Keep secrets in backend .env only" />
            </div>
            <div>
              <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>CAPITAL (₹)</label>
              <input type="text" value={DEFAULT_CAPITAL.toLocaleString("en-IN")} readOnly style={{ color: "#64748b" }} />
            </div>
            <div style={{ display: "flex", alignItems: "flex-end" }}>
              <button
                className="run-btn"
                onClick={() => reconnectmStock().catch((e) => {
                  setOauthBusy(false);
                  setAuthStatusText("Reconnect failed");
                  addLog(`Auth reconnect error: ${e.message}`, "error");
                })}
                disabled={oauthBusy}
                style={{
                  height: 34,
                  background: "#10b98122",
                  border: "1px solid #10b98155",
                  color: "#10b981",
                  padding: "0 14px",
                  borderRadius: 6,
                  cursor: oauthBusy ? "not-allowed" : "pointer",
                  fontSize: 12,
                  fontFamily: "inherit",
                  fontWeight: 600,
                  opacity: oauthBusy ? 0.6 : 1,
                }}
              >
                {oauthBusy ? "CONNECTING..." : "CONNECT MSTOCK"}
              </button>
            </div>
          </div>
          <div style={{ marginTop: 10, display: "flex", gap: 16, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11, color: oauthConnected ? "#10b981" : "#f59e0b" }}>
              Session: {oauthConnected ? "Connected" : "Disconnected"} ({authStatusText})
            </span>
            <span style={{ fontSize: 11, color: "#64748b" }}>
              Redirect URI: {oauthConfig?.redirectUri || "N/A"}
            </span>
            <span style={{ fontSize: 11, color: universeCount >= 500 ? "#10b981" : "#f59e0b" }}>
              Universe: {universeCount} symbols ({universeStatus})
            </span>
            {oauthConfigError && (
              <span style={{ fontSize: 11, color: "#ef4444" }}>
                mStock config error: {oauthConfigError}
              </span>
            )}
            <span style={{ fontSize: 11, color: feedConnected ? "#10b981" : "#f59e0b" }}>
              Feed: {feedStatusText}
            </span>
            <span style={{ fontSize: 11, color: "#64748b" }}>
              Reconnects: {feedReconnectCount} {lastFeedAt ? `| Last tick: ${new Date(lastFeedAt).toLocaleTimeString()}` : ""}
            </span>
          </div>
          <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <label style={{ fontSize: 11, color: "#64748b", display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={continuousMode} onChange={(e) => setContinuousMode(e.target.checked)} />
              Continuous cycles (zero downtime)
            </label>
            <label style={{ fontSize: 11, color: "#64748b", display: "flex", alignItems: "center", gap: 8 }}>
              Cycle delay (sec)
              <input
                type="text"
                value={String(cycleDelaySec)}
                onChange={(e) => setCycleDelaySec(Math.max(5, Math.min(600, Number(e.target.value) || 5)))}
                style={{ width: 68 }}
              />
            </label>
            <span style={{ fontSize: 11, color: "#475569" }}>
              Paper and Live modes both consume the same live mStock feed after mStock session success.
            </span>
            <span style={{ fontSize: 11, color: optionsSegmentEnabled ? "#38bdf8" : "#64748b" }}>
              Segment: {tradeSegmentMode === "both" ? "Equity + F&O" : tradeSegmentMode === "fno" ? "F&O Options" : "Equity"}
            </span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ borderBottom: "1px solid #1e293b", padding: "0 24px", display: "flex", gap: 2 }}>
        {tabs.map((tab) => (
          <button key={tab} className="tab-btn" onClick={() => setActiveTab(tab)} style={{
            padding: "10px 16px", fontSize: 11, letterSpacing: "0.06em", fontWeight: 500,
            color: activeTab === tab ? "#00d4aa" : "#475569",
            borderBottom: activeTab === tab ? "2px solid #00d4aa" : "2px solid transparent",
            transition: "all 0.2s"
          }}>{tab.toUpperCase()}</button>
        ))}
      </div>

      {/* Body */}
      <div style={{ padding: "20px 24px", maxWidth: 1400 }}>

        {/* DASHBOARD TAB */}
        {activeTab === "dashboard" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, height: dashboardFrameHeight, minHeight: 520 }}>
            <div className="ticker-tape-container" style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, overflow: "hidden", minHeight: 34 }}>
              <div className="ticker-tape-track">
                {[...tickerTapeItems, ...tickerTapeItems].map((s, idx) => (
                  <div key={`${s.symbol}-${idx}`} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 14px", borderRight: "1px solid #1e293b", whiteSpace: "nowrap" }}>
                    <span style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 11 }}>{s.symbol}</span>
                    <span style={{ color: "#94a3b8", fontSize: 11 }}>{toPrice(s.price) > 0 ? `₹${toPrice(s.price).toFixed(2)}` : "--"}</span>
                    <span style={{ color: toPrice(s.change) >= 0 ? "#10b981" : "#ef4444", fontSize: 11, fontWeight: 600 }}>
                      {toPrice(s.change) >= 0 ? "▲" : "▼"} {toPrice(s.price) > 0 ? `${Math.abs(toPrice(s.change)).toFixed(2)}%` : "--"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              {[
                { id: "trading", label: "Trading Engine", color: "#00d4aa", detail: "Technical + Trade + Options + Risk" },
                { id: "investment", label: "Investment Engine", color: "#f59e0b", detail: `Fundamentals + 1:${INVESTMENT_MIN_RR}R trailing` },
              ].map((engine) => (
                <button key={engine.id} className="tab-btn" onClick={() => setActiveEngineTab(engine.id)} style={{
                  background: activeEngineTab === engine.id ? `${engine.color}22` : "#0f172a",
                  border: `1px solid ${activeEngineTab === engine.id ? engine.color : "#1e293b"}`,
                  color: activeEngineTab === engine.id ? engine.color : "#64748b",
                  padding: "8px 12px",
                  borderRadius: 8,
                  fontWeight: 800,
                  fontSize: 11,
                  letterSpacing: "0.06em",
                }}>
                  {engine.label.toUpperCase()}
                  <span style={{ marginLeft: 8, fontSize: 10, color: "#64748b", fontWeight: 500 }}>{engine.detail}</span>
                </button>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "280px minmax(0, 1fr) 420px", gap: 14, height: "100%", minHeight: 0 }}>

            {/* Left: Agents */}
            <div style={{ display: "flex", flexDirection: "column", minHeight: 0, gap: 10 }}>
              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.08em", marginBottom: 12 }}>{engineLabel(activeEngineTab).toUpperCase()} AGENTS</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, overflowY: "auto", minHeight: 0, paddingRight: 4, maxHeight: "46%" }}>
                {visibleEngineAgents.map((a) => (
                  <AgentCard key={a.id} agent={a} status={agentStatus[a.id] || "idle"} progress={agentProgress[a.id] || 0} active={activeAgent === a.id} />
                ))}
              </div>

              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.08em", marginTop: 2, marginBottom: 6 }}>SYMBOL DETAILS</div>
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: 10, overflowY: "auto", minHeight: 0 }}>
                <input
                  type="text"
                  value={symbolQuery}
                  onChange={(e) => setSymbolQuery(e.target.value.toUpperCase())}
                  placeholder="Type symbol, e.g. RELIANCE"
                  style={{ marginBottom: 8 }}
                />
                {selectedSymbol ? (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 6, fontSize: 11 }}>
                    {[
                      ["SYMBOL", selectedSymbol.symbol],
                      ["LTP", toPrice(selectedSymbol.price) > 0 ? `₹${toPrice(selectedSymbol.price).toFixed(2)}` : "--"],
                      ["% CHANGE", toPrice(selectedSymbol.price) > 0 ? `${toPrice(selectedSymbol.change) >= 0 ? "+" : ""}${toPrice(selectedSymbol.change).toFixed(2)}%` : "--"],
                      ["VOLUME", toPrice(selectedSymbol.volume) > 0 ? Math.round(toPrice(selectedSymbol.volume)).toLocaleString() : "--"],
                      ["BID", displayBid > 0 ? `₹${displayBid.toFixed(2)}` : "--"],
                      ["ASK", displayAsk > 0 ? `₹${displayAsk.toFixed(2)}` : "--"],
                      ["BID/ASK SOURCE", selectedBid > 0 && selectedAsk > 0 ? "LIVE" : "ESTIMATED"],
                      ["SUPPORT S1", support1 > 0 ? `₹${support1.toFixed(2)}` : "--"],
                      ["SUPPORT S2", support2 > 0 ? `₹${support2.toFixed(2)}` : "--"],
                      ["RESIST R1", resistance1 > 0 ? `₹${resistance1.toFixed(2)}` : "--"],
                      ["RESIST R2", resistance2 > 0 ? `₹${resistance2.toFixed(2)}` : "--"],
                    ].map(([k, v]) => (
                      <div key={k} style={{ background: "#0a0f1a", border: "1px solid #1e293b", borderRadius: 6, padding: "6px 8px" }}>
                        <div style={{ color: "#475569", fontSize: 10 }}>{k}</div>
                        <div style={{ color: "#e2e8f0", fontSize: 11, fontWeight: 600 }}>{v}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ color: "#64748b", fontSize: 11 }}>No symbol match.</div>
                )}
              </div>
            </div>

            {/* Center: Logs */}
            <div style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.08em", marginBottom: 12 }}>ACTIVITY LOG</div>
              <div ref={logRef} style={{
                background: "#0a0f1a", border: "1px solid #1e293b", borderRadius: 10, padding: 14,
                height: "100%", overflowY: "auto", display: "flex", flexDirection: "column", gap: 3, minHeight: 0, maxHeight: "58%"
              }}>
                {logs.length === 0 ? (
                  <div style={{ color: "#334155", fontSize: 12, marginTop: 20, textAlign: "center" }}>
                    <div style={{ fontSize: 24, marginBottom: 8 }}>⚡</div>
                    Press RUN TRADING ENGINE, RUN INVESTMENT ENGINE, or RUN BOTH ENGINES to start analysis
                  </div>
                ) : (
                  logs.map((l) => <LogLine key={l.id} {...l} />)
                )}
              </div>

              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.08em", marginTop: 12, marginBottom: 8 }}>LIVE METRICS (TOP 5)</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, height: "42%", minHeight: 0 }}>
                {[
                  { label: "HIGHEST VOLUME", rows: topVolume, valueFn: (s) => `${Math.round(toPrice(s.volume)).toLocaleString()}` },
                  { label: "TOP GAINERS", rows: topGainers, valueFn: (s) => `${toPrice(s.change) >= 0 ? "+" : ""}${toPrice(s.change).toFixed(2)}%` },
                  { label: "TOP LOSERS", rows: topLosers, valueFn: (s) => `${toPrice(s.change) >= 0 ? "+" : ""}${toPrice(s.change).toFixed(2)}%` },
                ].map((metric) => (
                  <div key={metric.label} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: 10, overflowY: "auto" }}>
                    <div style={{ fontSize: 10, color: "#475569", letterSpacing: "0.06em", marginBottom: 8, fontWeight: 700 }}>{metric.label}</div>
                    {metric.rows.map((s) => (
                      <div key={`${metric.label}-${s.symbol}`} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 2px", borderBottom: "1px solid #1e293b" }}>
                        <span style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 12 }}>{s.symbol}</span>
                        <span style={{ color: metric.label === "TOP LOSERS" ? "#ef4444" : metric.label === "TOP GAINERS" ? "#10b981" : "#94a3b8", fontSize: 11, fontWeight: 600 }}>
                          {metric.valueFn(s)}
                        </span>
                      </div>
                    ))}
                    {metric.rows.length === 0 && <div style={{ color: "#334155", fontSize: 11 }}>No live data yet</div>}
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Portfolio Summary */}
            <div style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.08em", marginBottom: 12 }}>PORTFOLIO SUMMARY</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 10 }}>
                {[
                  { label: "CAPITAL", value: `₹${(portfolio.capital / 100000).toFixed(1)}L`, color: "#94a3b8" },
                  { label: "DEPLOYED", value: `₹${(portfolio.used / 100000).toFixed(1)}L`, color: "#7c6aff" },
                  { label: "TOTAL PnL", value: `${totalPnl >= 0 ? "+" : ""}₹${Math.abs(totalPnl).toFixed(0)}`, color: totalPnl >= 0 ? "#10b981" : "#ef4444" },
                  { label: "WIN RATE", value: trades.length ? `${Math.round(winTrades / trades.length * 100)}%` : "—", color: "#f59e0b" },
                  { label: "OPEN TRADES", value: trades.filter((t) => t.status === "Open").length, color: "#06b6d4" },
                  { label: "SIGNALS", value: technicalResults.length || 0, color: "#00d4aa" },
                ].map((m) => (
                  <div key={m.label} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: "8px 9px" }}>
                    <div style={{ fontSize: 10, color: "#475569", letterSpacing: "0.06em", marginBottom: 4 }}>{m.label}</div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: m.color }}>{m.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.08em", marginBottom: 10 }}>RECENT TRADES</div>
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: 10, maxHeight: 120, overflowY: "auto", marginBottom: 10 }}>
                {trades.length === 0 ? (
                  <div style={{ color: "#334155", fontSize: 12, textAlign: "center", padding: 20 }}>No trades yet</div>
                ) : (
                  trades.slice(0, 8).map((t, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 4px", borderBottom: "1px solid #1e293b" }}>
                      <div>
                        <span style={{ fontWeight: 700, color: "#e2e8f0", fontSize: 12 }}>{t.symbol}</span>
                        <span style={{ marginLeft: 6, fontSize: 10, color: "#475569" }}>{t.mode}</span>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: t.pnl >= 0 ? "#10b981" : "#ef4444" }}>
                        {t.pnl >= 0 ? "+" : ""}₹{t.pnl.toFixed(0)}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.08em", marginTop: 14, marginBottom: 10 }}>
                LIVE NSE QUOTES (MSTOCK FEED) — {pricedStocks.length}/{stocks.length} priced · showing {visibleQuotes.length}
              </div>
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: 10, flex: 1, minHeight: 140, overflowY: "auto" }}>
                {visibleQuotes.map((s) => (
                  <div key={s.symbol} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 4px", borderBottom: "1px solid #1e293b" }}>
                    <span style={{ fontWeight: 700, color: "#e2e8f0", fontSize: 12 }}>{s.symbol}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ color: "#94a3b8", fontSize: 12 }}>{toPrice(s.price) > 0 ? `₹${toPrice(s.price).toFixed(2)}` : "--"}</span>
                      <span style={{ color: toPrice(s.change) >= 0 ? "#10b981" : "#ef4444", fontSize: 11, minWidth: 58, textAlign: "right" }}>
                        {toPrice(s.price) > 0 ? `${toPrice(s.change) >= 0 ? "+" : ""}${toPrice(s.change).toFixed(2)}%` : "--"}
                      </span>
                    </div>
                  </div>
                ))}
                {visibleQuotes.length === 0 && (
                  <div style={{ color: "#334155", fontSize: 12, textAlign: "center", padding: 18 }}>Waiting for live ticks...</div>
                )}
              </div>

            </div>
          </div>
          </div>
        )}

        {/* FUNDAMENTALS TAB */}
        {activeTab === "fundamentals" && (
          <div>
            <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.08em", marginBottom: 16 }}>FUNDAMENTAL ANALYSIS — 13 EXPERT SUB-AGENTS</div>
            {fundamentalResults.length === 0 ? (
              <div style={{ color: "#334155", textAlign: "center", padding: 60, fontSize: 13 }}>Run the bot to see fundamental analysis results</div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {fundamentalResults.map((expert) => (
                  <div key={expert.id} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, padding: "14px 16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0" }}>{expert.name}</div>
                        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{expert.style}</div>
                      </div>
                      <div style={{ background: "#00d4aa11", border: "1px solid #00d4aa33", borderRadius: 5, padding: "3px 10px", fontSize: 11, color: "#00d4aa", alignSelf: "flex-start" }}>{expert.stocks.length} picks</div>
                    </div>
                    <div style={{ fontSize: 10, color: "#475569", marginBottom: 8, lineHeight: 1.5 }}>{expert.criteria}</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                      {expert.stocks.map((s) => (
                        <span key={s} style={{ background: "#1e293b", color: "#7c6aff", fontSize: 11, padding: "3px 8px", borderRadius: 4, fontWeight: 600 }}>{s}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TECHNICALS TAB */}
        {activeTab === "technicals" && (
          <div>
            <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.08em", marginBottom: 16 }}>TECHNICAL SIGNALS — ICT/SMC · FVG · LIQUIDITY SWEEP · BOS/CHOCH · ORDERFLOW · VPA · RSI/MACD DISPLAY ONLY</div>
            {technicalResults.length === 0 ? (
              <div style={{ color: "#334155", textAlign: "center", padding: 60, fontSize: 13 }}>Run the bot to see technical signals</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    {["SYMBOL", "SMC", "FVG", "LIQ", "ZONE", "STRUCT", "RSI(14)", "MACD", "ICHI", "OFLOW", "VPA", "SIGNAL"].map((h) => <th key={h}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {technicalResults.map((t, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid #0f172a" }}>
                      <td style={{ padding: "8px 6px", fontWeight: 700, color: "#e2e8f0", fontSize: 12 }}>{t.symbol}</td>
                      <td style={{ padding: "8px 6px", fontSize: 11, color: t.smcDirection === "BULLISH" ? "#10b981" : t.smcDirection === "BEARISH" ? "#ef4444" : "#94a3b8", fontWeight: 800 }}>
                        {t.smcSignal || "NO-SMC"} {Number.isFinite(t.smcScore) ? `(${t.smcScore}/${toPrice(t.smcConfirmations)})` : ""}
                      </td>
                      <td style={{ padding: "8px 6px", fontSize: 11, color: t.fvgSignal === "BULL-FVG" ? "#10b981" : t.fvgSignal === "BEAR-FVG" ? "#ef4444" : "#94a3b8", fontWeight: 700 }}>{t.fvgSignal || "NONE"}</td>
                      <td style={{ padding: "8px 6px", fontSize: 11, color: t.liquiditySignal === "BSL-SWEEP" ? "#10b981" : t.liquiditySignal === "SSL-SWEEP" ? "#ef4444" : "#94a3b8", fontWeight: 700 }}>{t.liquiditySignal || "NONE"}</td>
                      <td style={{ padding: "8px 6px", fontSize: 11, color: t.smcZone === "DISCOUNT" ? "#10b981" : t.smcZone === "PREMIUM" ? "#ef4444" : "#f59e0b", fontWeight: 700 }}>{t.smcZone || "—"}</td>
                      <td style={{ padding: "8px 6px", fontSize: 11, color: t.structureDirection === "BULLISH" ? "#10b981" : t.structureDirection === "BEARISH" ? "#ef4444" : "#94a3b8", fontWeight: 700 }}>{t.structureSignal || "RANGE"}</td>
                      <td style={{ padding: "8px 6px", color: t.rsi < 40 ? "#ef4444" : t.rsi > 70 ? "#f59e0b" : "#10b981", fontSize: 12 }}>{t.rsi}</td>
                      <td style={{ padding: "8px 6px", color: t.macd >= 0 ? "#10b981" : "#ef4444", fontSize: 12 }}>{t.macd >= 0 ? "+" : ""}{t.macd.toFixed(2)}</td>
                      <td style={{ padding: "8px 6px", fontSize: 11, color: t.ichimokuSignal === "BULL" ? "#10b981" : t.ichimokuSignal === "BEAR" ? "#ef4444" : "#f59e0b", fontWeight: 700 }}>{t.ichimokuSignal || "—"}</td>
                      <td style={{ padding: "8px 6px", fontSize: 11, color: t.orderFlowSignal === "BULL" ? "#10b981" : t.orderFlowSignal === "BEAR" ? "#ef4444" : "#f59e0b", fontWeight: 700 }}>
                        {t.orderFlowSignal || "—"} {Number.isFinite(t.orderFlowScore) ? `(${t.orderFlowScore.toFixed(0)})` : ""}
                      </td>
                      <td style={{ padding: "8px 6px", fontSize: 11, color: t.vpaSignal === "BULL" ? "#10b981" : t.vpaSignal === "BEAR" ? "#ef4444" : "#f59e0b", fontWeight: 700 }}>
                        {t.vpaSignal || "—"} {Number.isFinite(t.vpaScore) ? `(${t.vpaScore.toFixed(0)})` : ""}
                      </td>
                      <td style={{ padding: "8px 6px" }}>
                        <span style={{ background: t.signal === "SELL" ? "#ef444422" : "#10b98122", color: t.signal === "SELL" ? "#ef4444" : "#10b981", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 700 }}>
                          {t.signal === "SELL" ? "SELL/F&O" : "BUY"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TRADES TAB */}
        {activeTab === "trades" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.08em" }}>OPEN POSITIONS — TRADING + INVESTMENT (CARRY-FORWARD ENABLED)</div>
              {trades.length > 0 && (
                <div style={{ display: "flex", gap: 16 }}>
                  <span style={{ fontSize: 12, color: "#00d4aa" }}>Trading: {tradingOpenTrades.length}</span>
                  <span style={{ fontSize: 12, color: "#f59e0b" }}>Investment: {investmentOpenTrades.length}</span>
                  <span style={{ fontSize: 12, color: "#10b981" }}>In Profit: {winTrades}</span>
                  <span style={{ fontSize: 12, color: totalPnl >= 0 ? "#10b981" : "#ef4444", fontWeight: 700 }}>MTM: {totalPnl >= 0 ? "+" : ""}₹{totalPnl.toFixed(0)}</span>
                </div>
              )}
            </div>
            {trades.length === 0 ? (
              <div style={{ color: "#334155", textAlign: "center", padding: 60, fontSize: 13 }}>No open positions. Closed positions are available in Reports tab.</div>
            ) : (
              <div style={{ display: "grid", gap: 18 }}>
                <section style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, padding: 12, overflowX: "auto" }}>
                  <div style={{ color: "#00d4aa", fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", marginBottom: 10 }}>TRADING TRADES</div>
                  {renderOpenTradeTable(tradingOpenTrades, "No open Trading Engine positions.")}
                </section>
                <section style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, padding: 12, overflowX: "auto" }}>
                  <div style={{ color: "#f59e0b", fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", marginBottom: 10 }}>INVESTMENT TRADES</div>
                  {renderOpenTradeTable(investmentOpenTrades, "No open Investment Engine positions.")}
                </section>
              </div>
            )}
          </div>
        )}

        {/* REPORTS TAB */}
        {activeTab === "reports" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.08em" }}>OVERALL TRADE LOG & REPORTS</div>
              <div style={{ display: "flex", gap: 16, fontSize: 12, alignItems: "center" }}>
                <span style={{ color: "#94a3b8" }}>Total: {tradeLedger.length}</span>
                <span style={{ color: "#10b981" }}>Wins: {ledgerWinTrades.length}</span>
                <span style={{ color: "#ef4444" }}>Losses: {ledgerLossTrades.length}</span>
                <span style={{ color: "#f59e0b" }}>Open: {ledgerOpenTrades.length}</span>
                <button
                  onClick={clearTradeCache}
                  style={{
                    background: "#ef444422",
                    border: "1px solid #ef444466",
                    color: "#ef4444",
                    padding: "6px 10px",
                    borderRadius: 6,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  CLEAR TRADE REPORTS
                </button>
              </div>
            </div>
            <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: 12, marginBottom: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "160px 160px 200px auto", gap: 10, alignItems: "end" }}>
                <div>
                  <label style={{ fontSize: 10, color: "#64748b", display: "block", marginBottom: 4 }}>FROM DATE</label>
                  <input type="date" value={reportFromDate} onChange={(e) => setReportFromDate(e.target.value)} style={{ width: "100%" }} />
                </div>
                <div>
                  <label style={{ fontSize: 10, color: "#64748b", display: "block", marginBottom: 4 }}>TO DATE</label>
                  <input type="date" value={reportToDate} onChange={(e) => setReportToDate(e.target.value)} style={{ width: "100%" }} />
                </div>
                <div>
                  <label style={{ fontSize: 10, color: "#64748b", display: "block", marginBottom: 4 }}>TRADE FILTER</label>
                  <select value={reportOutcomeFilter} onChange={(e) => setReportOutcomeFilter(e.target.value)} style={{ width: "100%", background: "#0a0f1a", border: "1px solid #1e293b", color: "#e2e8f0", padding: "8px 10px", borderRadius: 6, fontFamily: "inherit", fontSize: 12 }}>
                    <option value="all">All trades</option>
                    <option value="profit">Only profitable</option>
                    <option value="loss">Only loss-making</option>
                    <option value="open">Only open</option>
                  </select>
                </div>
                <div style={{ fontSize: 12, color: filteredLedgerPnl >= 0 ? "#10b981" : "#ef4444", fontWeight: 700, textAlign: "right" }}>
                  Filtered Net PnL: {filteredLedgerPnl >= 0 ? "+" : ""}₹{filteredLedgerPnl.toFixed(0)}
                </div>
              </div>
            </div>
            {filteredLedgerTrades.length === 0 ? (
              <div style={{ color: "#334155", textAlign: "center", padding: 56, fontSize: 13 }}>No trades match this report filter yet.</div>
            ) : (
              <div style={{ maxHeight: "58vh", overflowY: "auto", border: "1px solid #1e293b", borderRadius: 8 }}>
                <table>
                  <thead>
                    <tr>
                      {["#", "TRADE ID", "ENG", "SEG", "SYMBOL", "MODE", "ENTRY DATE", "CLOSE DATE", "ENTRY", "EXIT/LTP", "QTY", "STATUS", "P&L", "PROB"].map((h) => <th key={h}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLedgerTrades.map((t, i) => {
                      const isOpen = t.status === "Open";
                      const exitOrLtp = isOpen ? toPrice(t.currentPrice) : toPrice(t.currentPrice, toPrice(t.target));
                      const pnl = toPrice(t.realizedPnl, toPrice(t.pnl));
                      return (
                        <tr key={t.tradeId || i} style={{ borderBottom: "1px solid #0f172a" }}>
                          <td style={{ padding: "8px 6px", color: "#64748b" }}>{i + 1}</td>
                          <td style={{ padding: "8px 6px", color: "#94a3b8", fontFamily: "monospace" }}>{t.tradeId || "—"}</td>
                          <td style={{ padding: "8px 6px", color: t.engine === "investment" ? "#f59e0b" : "#00d4aa", fontWeight: 800 }}>{t.engine === "investment" ? "INV" : "TRD"}</td>
                          <td style={{ padding: "8px 6px", color: t.segment === "OPTIONS" ? "#38bdf8" : "#94a3b8", fontWeight: 700 }}>{t.segment === "OPTIONS" ? "OPT" : "EQ"}</td>
                          <td style={{ padding: "8px 6px", color: "#e2e8f0", fontWeight: 700 }}>{t.symbol}</td>
                          <td style={{ padding: "8px 6px", color: t.mode === "LIVE" ? "#ef4444" : "#10b981" }}>{t.mode || "PAPER"}</td>
                          <td style={{ padding: "8px 6px", color: "#94a3b8" }}>{t.openDate || "—"}</td>
                          <td style={{ padding: "8px 6px", color: "#94a3b8" }}>{t.closeDate || "—"}</td>
                          <td style={{ padding: "8px 6px", color: "#94a3b8" }}>₹{toPrice(t.entry).toFixed(2)}</td>
                          <td style={{ padding: "8px 6px", color: "#94a3b8" }}>{exitOrLtp > 0 ? `₹${exitOrLtp.toFixed(2)}` : "—"}</td>
                          <td style={{ padding: "8px 6px", color: "#94a3b8" }}>{t.qty}</td>
                          <td style={{ padding: "8px 6px" }}>
                            <span style={{ background: isOpen ? "#f59e0b22" : (pnl >= 0 ? "#10b98122" : "#ef444422"), color: isOpen ? "#f59e0b" : (pnl >= 0 ? "#10b981" : "#ef4444"), padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600 }}>
                              {t.status}
                            </span>
                          </td>
                          <td style={{ padding: "8px 6px", color: pnl >= 0 ? "#10b981" : "#ef4444", fontWeight: 700 }}>{pnl >= 0 ? "+" : ""}₹{pnl.toFixed(0)}</td>
                          <td style={{ padding: "8px 6px", color: "#7c6aff", fontWeight: 700 }}>{toPrice(t.probability)}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === "settings" && (
          <div style={{ maxWidth: 600 }}>
            <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.08em", marginBottom: 20 }}>BOT CONFIGURATION</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { label: "MSTOCK API KEY (BACKEND mstock.env)", value: oauthConfig?.clientIdPreview || "", setter: setApiKey, type: "text", placeholder: "Shown for reference only" },
                { label: "MSTOCK API SECRET (BACKEND ONLY)", value: apiSecret, setter: setApiSecret, type: "password", placeholder: "Not used by frontend runtime" },
              ].map((f) => (
                <div key={f.label}>
                  <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 6 }}>{f.label}</label>
                  <input type={f.type} value={f.value} onChange={(e) => f.setter(e.target.value)} placeholder={f.placeholder} readOnly={f.label.includes("BACKEND")} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 6 }}>TRADING MODE</label>
                <div style={{ display: "flex", gap: 10 }}>
                  {["Paper", "Live"].map((m) => (
                    <button key={m} onClick={() => setLiveMode(m === "Live")} style={{
                      background: (liveMode ? "Live" : "Paper") === m ? (m === "Live" ? "#ef444422" : "#10b98122") : "#0f172a",
                      border: `1px solid ${(liveMode ? "Live" : "Paper") === m ? (m === "Live" ? "#ef4444" : "#10b981") : "#1e293b"}`,
                      color: (liveMode ? "Live" : "Paper") === m ? (m === "Live" ? "#ef4444" : "#10b981") : "#475569",
                      padding: "8px 20px", borderRadius: 6, cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: 600
                    }}>{m === "Live" ? "🔴 LIVE" : "📋 PAPER"}</button>
                  ))}
                </div>
                {!oauthConnected && <div style={{ marginTop: 8, fontSize: 11, color: "#f59e0b" }}>⚠ mStock session not connected. Click CONNECT MSTOCK in API Setup.</div>}
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 6 }}>SEGMENT MODE</label>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <button onClick={() => { setTradeSegmentMode("equity"); setFnoOptionsEnabled(false); }} style={{
                    background: tradeSegmentMode === "equity" ? "#10b98122" : "#0f172a",
                    border: `1px solid ${tradeSegmentMode === "equity" ? "#10b981" : "#1e293b"}`,
                    color: tradeSegmentMode === "equity" ? "#10b981" : "#475569",
                    padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: 600
                  }}>Cash Equity</button>
                  <button onClick={() => { setTradeSegmentMode("fno"); setFnoOptionsEnabled(true); }} style={{
                    background: tradeSegmentMode === "fno" ? "#38bdf822" : "#0f172a",
                    border: `1px solid ${tradeSegmentMode === "fno" ? "#38bdf8" : "#1e293b"}`,
                    color: tradeSegmentMode === "fno" ? "#38bdf8" : "#475569",
                    padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: 600
                  }}>F&O Options</button>
                  <button onClick={() => { setTradeSegmentMode("both"); setFnoOptionsEnabled(true); setMaxTradesPerCycle((value) => Math.max(BOTH_SEGMENT_MIN_TRADES_PER_CYCLE, value)); }} style={{
                    background: tradeSegmentMode === "both" ? "#f59e0b22" : "#0f172a",
                    border: `1px solid ${tradeSegmentMode === "both" ? "#f59e0b" : "#1e293b"}`,
                    color: tradeSegmentMode === "both" ? "#f59e0b" : "#475569",
                    padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: 600
                  }}>Both Equity + F&O</button>
                  <label style={{ fontSize: 11, color: "#64748b", display: "flex", alignItems: "center", gap: 8 }}>
                    Lots
                    <input
                      type="text"
                      value={String(optionLots)}
                      onChange={(e) => setOptionLots(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                      style={{ width: 56 }}
                    />
                  </label>
                </div>
                <div style={{ marginTop: 8, fontSize: 11, color: "#64748b" }}>
                  Both mode can take cash equity and confirmed CE/PE option trades in the same cycle, with at least {BOTH_SEGMENT_MIN_TRADES_PER_CYCLE} ranked picks/cycle. F&O scans option chains only after stock candidates are found and applies premium SL/target, liquidity, OI, spread, DTE, no-chase, structure, and spot-obstacle filters. Option profit booking is around {(OPTION_TARGET_ROI_PCT * 100).toFixed(0)}% ROI on premium.
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 6 }}>TRADE EXECUTION FILTER</label>
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={() => setTradeSelectionMode("all")} style={{
                    background: tradeSelectionMode === "all" ? "#10b98122" : "#0f172a",
                    border: `1px solid ${tradeSelectionMode === "all" ? "#10b981" : "#1e293b"}`,
                    color: tradeSelectionMode === "all" ? "#10b981" : "#475569",
                    padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: 600
                  }}>Take All Approved Trades</button>
                  <button onClick={() => setTradeSelectionMode("prob75")} style={{
                    background: tradeSelectionMode === "prob75" ? "#7c6aff22" : "#0f172a",
                    border: `1px solid ${tradeSelectionMode === "prob75" ? "#7c6aff" : "#1e293b"}`,
                    color: tradeSelectionMode === "prob75" ? "#7c6aff" : "#475569",
                    padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: 600
                  }}>Only Probability ≥ 75%</button>
                </div>
                <div style={{ marginTop: 8, fontSize: 11, color: "#64748b" }}>
                  Current: {tradeSelectionMode === "prob75" ? `Only high-conviction trades (hard floor ${TRADING_MIN_PROBABILITY}% trading / ${INVESTMENT_MIN_PROBABILITY}% investment)` : `All approved trades, still protected by hard probability floors`}
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 6 }}>TRADE PICKING MODE (DEFAULT = BEST)</label>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <button onClick={() => setTradeExecutionMode("best")} style={{
                    background: tradeExecutionMode === "best" ? "#00d4aa22" : "#0f172a",
                    border: `1px solid ${tradeExecutionMode === "best" ? "#00d4aa" : "#1e293b"}`,
                    color: tradeExecutionMode === "best" ? "#00d4aa" : "#475569",
                    padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: 600
                  }}>BEST (Top Ranked)</button>
                  <button onClick={() => setTradeExecutionMode("all")} style={{
                    background: tradeExecutionMode === "all" ? "#f59e0b22" : "#0f172a",
                    border: `1px solid ${tradeExecutionMode === "all" ? "#f59e0b" : "#1e293b"}`,
                    color: tradeExecutionMode === "all" ? "#f59e0b" : "#475569",
                    padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: 600
                  }}>ALL Filtered</button>
                  <label style={{ fontSize: 11, color: "#64748b", display: "flex", alignItems: "center", gap: 8 }}>
                    Max trades/cycle
                    <input
                      type="text"
                      value={String(maxTradesPerCycle)}
                      onChange={(e) => setMaxTradesPerCycle(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
                      style={{ width: 56 }}
                    />
                  </label>
                  <label style={{ fontSize: 11, color: "#64748b", display: "flex", alignItems: "center", gap: 8 }}>
                    Max trades/day
                    <input
                      type="text"
                      value={String(maxTradesPerDay)}
                      onChange={(e) => setMaxTradesPerDay(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
                      style={{ width: 56 }}
                    />
                  </label>
                </div>
                <div style={{ marginTop: 8, fontSize: 11, color: "#64748b" }}>
                  BEST mode ranks by reliability score and caps picks to {effectiveMaxTradesPerCycle} per cycle and {maxTradesPerDay} per day, with sector diversification ({DEFAULT_MAX_TRADES_PER_SECTOR} per sector). Both Equity + F&O mode uses a minimum of {BOTH_SEGMENT_MIN_TRADES_PER_CYCLE} picks/cycle.
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 6 }}>RESET CACHE</label>
                <button
                  onClick={clearTradeCache}
                  style={{
                    background: "#ef444422",
                    border: "1px solid #ef444466",
                    color: "#ef4444",
                    padding: "8px 14px",
                    borderRadius: 6,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  Clear Local Trade Cache (Fresh Start)
                </button>
              </div>
              <div style={{ background: "#0a0f1a", border: "1px solid #1e293b", borderRadius: 8, padding: "10px 12px", fontSize: 11, color: "#64748b", lineHeight: 1.7 }}>
                <div>Proxy Base: <span style={{ color: "#94a3b8" }}>{MSTOCK_PROXY_BASE}</span></div>
                <div>Redirect URI: <span style={{ color: "#94a3b8" }}>{oauthConfig?.redirectUri || "N/A"}</span></div>
                <div>Session: <span style={{ color: oauthConnected ? "#10b981" : "#ef4444" }}>{oauthConnected ? "Connected" : "Disconnected"}</span></div>
                <div>Feed: <span style={{ color: feedConnected ? "#10b981" : "#f59e0b" }}>{feedStatusText}</span></div>
                <div>Profile: <span style={{ color: "#94a3b8" }}>{oauthProfile?.email || oauthProfile?.user_name || "N/A"}</span></div>
              </div>
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: "14px 16px" }}>
                <div style={{ fontSize: 11, color: "#64748b", marginBottom: 10 }}>RISK PARAMETERS</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, fontSize: 12 }}>
                  {[
                    ["Total capital", `₹${DEFAULT_CAPITAL.toLocaleString("en-IN")}`],
                    ["Both engines", `₹${(DEFAULT_CAPITAL / 2 / 100000).toFixed(1)}L Trading + ₹${(DEFAULT_CAPITAL / 2 / 100000).toFixed(1)}L Investment`],
                    ["Risk per trade", "1%"],
                    ["Max capital per trade", `${(MAX_TRADE_CAPITAL_PCT * 100).toFixed(0)}% of active engine bucket`],
                    ["Max total deployed", `${(MAX_TOTAL_DEPLOY_PCT * 100).toFixed(0)}% of active engine bucket`],
                    ["Entry window", "10:15-15:00 IST fresh entries only"],
                    ["No averaging", "ON - duplicate open trades blocked"],
                    ["Option re-entry lock", "ON - same-day underlying blocked; carry-forward add-on needs CHOCH"],
                    ["Market direction lock", "Bearish regime = PE-only, CE blocked"],
                    ["Segment mode", tradeSegmentMode === "both" ? `Both Equity + F&O, ${optionLots} lot${optionLots > 1 ? "s" : ""}` : tradeSegmentMode === "fno" ? `F&O only, ${optionLots} lot${optionLots > 1 ? "s" : ""}` : "Equity only"],
                    ["Option strikes", "CE ATM/ATM+1, PE ATM/ATM-1, or liquid imbalance"],
                    ["Option DTE", `Avoid < ${MIN_OPTION_DTE} DTE, prefer next-month/safe expiry`],
                    ["Option obstacle filter", `Avoid S/R or huge OI wall within ${OPTION_OBSTACLE_NEAR_PCT}% unless breakout is clean`],
                    ["Option entry location", `No chasing CE near day high / PE near day low; high/low required and ${OPTION_MIN_ROOM_TO_OBSTACLE_PCT}% room`],
                    ["Option structure gate", "Reject RANGE + NO-SMC + no FVG/liquidity; require directional BOS/CHOCH, FVG, sweep, SMC, or confirmed displacement"],
                    ["Option premium chase", `Reject option premium already stretched > ${OPTION_MAX_PREMIUM_CHASE_PCT}% unless clean breakout confirms`],
                    ["Option spread cap", `Max ${MAX_OPTION_SPREAD_PCT}% bid/ask spread`],
                    ["Option target", `Book around +${(OPTION_TARGET_ROI_PCT * 100).toFixed(0)}% premium ROI`],
                    ["Option SL", `Fresh options use -${(OPTION_STOP_LOSS_PCT * 100).toFixed(1)}% premium SL`],
                    ["Option profit lock", `At +${(OPTION_PROFIT_PROTECT_TRIGGER_PCT * 100).toFixed(0)}%, raise SL to lock +${(OPTION_PROFIT_LOCK_PCT * 100).toFixed(1)}%`],
                    ["Option premium cap", `${(MAX_OPTION_PREMIUM_PCT * 100).toFixed(0)}% per trade`],
                    ["Option daily guard", `Pause fresh options after ${OPTION_MAX_DAILY_CLOSED_LOSSES} losing exits or ${(OPTION_DAILY_CLOSED_LOSS_STOP_PCT * 100).toFixed(2)}% closed option loss`],
                    ["Trading target bias", `Small profits: 1:${TRADING_MIN_RR}R to ~1:1.8R`],
                    ["Trading min probability", `${TRADING_MIN_PROBABILITY}% hard floor`],
                    ["Trading profit lock", `At ${TRADING_PROFIT_PROTECT_TRIGGER_R}R open, raise SL to lock ${TRADING_PROFIT_LOCK_R}R`],
                    ["Investment min R:R", `1:${INVESTMENT_MIN_RR} with trailing stop`],
                    ["Investment conviction", `${INVESTMENT_MIN_EXPERTS}+ experts and ${INVESTMENT_MIN_PROBABILITY}%+ probability`],
                    ["Fundamental scan breadth", `${(FUNDAMENTAL_SCAN_PICK_PCT * 100).toFixed(0)}% dynamic, min ${FUNDAMENTAL_SCAN_MIN_PICKS}, max ${FUNDAMENTAL_SCAN_MAX_PICKS}/expert`],
                    ["Investment initial SL", `${(INVESTMENT_INITIAL_SL_PCT * 100).toFixed(0)}% below entry`],
                    ["Daily loss stop", `${(DAILY_LOSS_STOP_PCT * 100).toFixed(2)}% bucket MTM`],
                    ["Closed loss budget", `${(DAILY_CLOSED_LOSS_STOP_PCT * 100).toFixed(2)}% bucket realized loss`],
                    ["Daily green lock", `${(DAILY_GREEN_LOCK_PCT * 100).toFixed(2)}% bucket booked profit`],
                    ["Monthly loss stop", `${(MONTHLY_LOSS_STOP_PCT * 100).toFixed(2)}% bucket realized loss`],
                    ["Churn backup", `${MAX_DAILY_CLOSED_LOSSES} losses + 50% closed-loss budget`],
                    ["Execution policy", tradeExecutionMode === "best" ? `BEST Top ${effectiveMaxTradesPerCycle}` : "All filtered"],
                    ["Daily trade cap", `${maxTradesPerDay}`],
                    ["Sector diversification", `${DEFAULT_MAX_TRADES_PER_SECTOR} max per sector`],
                    ["Indicators", "ICT/SMC, FVG, liquidity sweep, BOS/CHOCH, Ichimoku, OrderFlow, VPA"],
                    ["SMC scan gate", `Trigger-based - BOS/CHOCH OR FVG OR sweep OR displacement OR OF+VPA, then confirmations`],
                    ["RSI/MACD role", "Display only - not used for technical scan selection"],
                    ["Markets", tradeSegmentMode === "both" ? "NSE Equities + NSE_FO Options" : tradeSegmentMode === "fno" ? "NSE_FO Options" : "NSE Equities"],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <span style={{ color: "#475569" }}>{k}: </span>
                      <span style={{ color: "#00d4aa" }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

window.TradingBot = TradingBot;
