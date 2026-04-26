/**
 * src/components/Calculators/CalculatorsHub.jsx
 * A central hub for all financial planning tools, now in a premium card-style layout.
 */
import { useState } from 'react'
import { 
  Calculator, PieChart, TrendingUp, Target, 
  Coins, Wallet, Activity, ShieldCheck, 
  ArrowUpRight, MinusCircle, RefreshCw, Layers,
  ChevronLeft
} from 'lucide-react'
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Cell, PieChart as RePieChart, Pie
} from 'recharts'

// --- HELPER COMPONENTS ---

const CalcInput = ({ label, value, onChange, type = "number", prefix, suffix, min, max, step }) => (
  <div className="space-y-2">
    <label className="text-[11px] font-bold text-text-muted uppercase tracking-widest">{label}</label>
    <div className="relative group">
      {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted font-mono">{prefix}</span>}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        max={max}
        step={step}
        className={`w-full bg-bg-secondary/50 border border-border-subtle rounded-xl py-3 ${prefix ? 'pl-8' : 'pl-4'} ${suffix ? 'pr-8' : 'pr-4'} text-lg font-mono font-bold text-text-primary focus:border-accent-blue outline-none transition-all group-hover:border-border-bright shadow-sm`}
      />
      {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted font-mono">{suffix}</span>}
    </div>
  </div>
)

const ResultCard = ({ label, value, colorClass }) => (
  <div className="bg-bg-secondary/40 border border-border-subtle p-5 rounded-2xl">
    <div className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] mb-1">{label}</div>
    <div className={`text-2xl font-black font-mono tracking-tighter ${colorClass || 'text-text-primary'}`}>{value}</div>
  </div>
)

// --- INDIVIDUAL CALCULATORS ---

const SIPCalculator = () => {
  const [monthly, setMonthly] = useState(5000)
  const [rate, setRate] = useState(12)
  const [years, setYears] = useState(10)

  const n = years * 12
  const i = rate / 12 / 100
  const futureValue = monthly * (((Math.pow(1 + i, n) - 1) / i) * (1 + i))
  const invested = monthly * n
  const earnings = futureValue - invested

  const chartData = [
    { name: 'Invested', value: Math.round(invested) },
    { name: 'Interest', value: Math.round(earnings) }
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
      <div className="space-y-6">
        <CalcInput label="Monthly Investment" value={monthly} onChange={setMonthly} prefix="₹" />
        <CalcInput label="Expected Return Rate (p.a)" value={rate} onChange={setRate} suffix="%" />
        <CalcInput label="Duration" value={years} onChange={setYears} suffix="Y" />
        <div className="pt-4 grid grid-cols-1 gap-4">
          <ResultCard label="Estimated Wealth" value={`₹${Math.round(futureValue).toLocaleString()}`} colorClass="text-accent-blue" />
          <div className="grid grid-cols-2 gap-4">
            <ResultCard label="Total Invested" value={`₹${invested.toLocaleString()}`} />
            <ResultCard label="Wealth Gained" value={`₹${Math.round(earnings).toLocaleString()}`} colorClass="text-accent-green" />
          </div>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center p-6 bg-bg-secondary/10 rounded-3xl border border-border-subtle/50 min-h-[300px]">
        <ResponsiveContainer width="100%" height={260}>
          <RePieChart>
            <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
              <Cell fill="var(--bg-secondary)" stroke="var(--border-subtle)" strokeWidth={2} />
              <Cell fill="var(--accent-green)" stroke="var(--bg-card)" strokeWidth={2} />
            </Pie>
            <Tooltip 
               contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-bright)', borderRadius: '12px' }}
               formatter={(val) => `₹${val.toLocaleString()}`}
            />
          </RePieChart>
        </ResponsiveContainer>
        <div className="flex gap-6 mt-4">
          <div className="flex items-center gap-2 text-xs font-bold text-text-muted"><div className="w-3 h-3 rounded bg-bg-secondary border border-border-subtle" /> Invested</div>
          <div className="flex items-center gap-2 text-xs font-bold text-text-muted"><div className="w-3 h-3 rounded bg-accent-green" /> Returns</div>
        </div>
      </div>
    </div>
  )
}

const CAGRCalculator = () => {
  const [initial, setInitial] = useState(100000)
  const [final, setFinal] = useState(250000)
  const [years, setYears] = useState(5)

  const cagr = (Math.pow(final / initial, 1 / years) - 1) * 100
  const absolute = ((final - initial) / initial) * 100

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in">
      <div className="space-y-6">
        <CalcInput label="Initial Investment" value={initial} onChange={setInitial} prefix="₹" />
        <CalcInput label="Final Value" value={final} onChange={setFinal} prefix="₹" />
        <CalcInput label="Time Period" value={years} onChange={setYears} suffix="Y" />
        <div className="pt-4 grid grid-cols-2 gap-4">
          <ResultCard label="CAGR" value={`${cagr.toFixed(2)}%`} colorClass="text-accent-blue" />
          <ResultCard label="Absolute Return" value={`${absolute.toFixed(2)}%`} colorClass="text-accent-green" />
        </div>
      </div>
      <div className="flex flex-col p-8 justify-center items-center text-center bg-accent-blue/5 rounded-3xl border border-accent-blue/10">
        <div className="w-16 h-16 rounded-2xl bg-accent-blue/10 flex items-center justify-center text-accent-blue mb-4">
          <Activity size={32} />
        </div>
        <h4 className="text-xl font-bold mb-2">Compound Growth</h4>
        <p className="text-sm text-text-secondary leading-relaxed max-w-xs">
          Your investment grew by <span className="text-accent-blue font-bold">{cagr.toFixed(2)}%</span> every year for {years} years.
        </p>
      </div>
    </div>
  )
}

const IntrinsicValueCalc = () => {
  const [eps, setEps] = useState(50)
  const [growth, setGrowth] = useState(15)
  const [yieldRate, setYieldRate] = useState(7.5)

  const value = (eps * (8.5 + 2 * growth) * 4.4) / yieldRate

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in">
      <div className="space-y-6">
        <CalcInput label="Current EPS (Annual)" value={eps} onChange={setEps} prefix="₹" />
        <CalcInput label="Expected Growth (next 5y)" value={growth} onChange={setGrowth} suffix="%" />
        <CalcInput label="Long-term Bond Yield" value={yieldRate} onChange={setYieldRate} suffix="%" />
        <div className="pt-4">
          <ResultCard label="Graham Intrinsic Value" value={`₹${Math.round(value).toLocaleString()}`} colorClass="text-accent-blue shadow-[var(--glow-blue)]" />
        </div>
      </div>
      <div className="p-8 bg-bg-secondary/20 rounded-3xl border border-border-subtle relative overflow-hidden">
        <ShieldCheck size={120} className="absolute -right-8 -bottom-8 text-accent-blue/5 rotate-12" />
        <h4 className="font-bold mb-4 flex items-center gap-2">
          <Target size={18} className="text-accent-blue" /> Valuation Tip
        </h4>
        <div className="space-y-4 text-xs font-medium text-text-secondary leading-relaxed">
           <p>Determines fair price based on revised Benjamin Graham model.</p>
           <p>Intrinsic Value represents the <span className="text-text-primary">true worth</span> of the asset regardless of current price.</p>
           <div className="p-3 bg-bg-card rounded-xl border border-border-subtle font-mono text-[10px] text-text-muted">
             V = EPS * (8.5 + 2g) * 4.4 / Y
           </div>
        </div>
      </div>
    </div>
  )
}

const LumpsumCalculator = () => {
  const [amount, setAmount] = useState(100000)
  const [rate, setRate] = useState(12)
  const [years, setYears] = useState(10)

  const futureValue = amount * Math.pow(1 + rate / 100, years)
  const invested = amount
  const earnings = futureValue - invested

  const chartData = [
    { name: 'Invested', value: Math.round(invested) },
    { name: 'Interest', value: Math.round(earnings) }
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in">
      <div className="space-y-6">
        <CalcInput label="Total Investment" value={amount} onChange={setAmount} prefix="₹" />
        <CalcInput label="Expected Return Rate (p.a)" value={rate} onChange={setRate} suffix="%" />
        <CalcInput label="Duration" value={years} onChange={setYears} suffix="Y" />
        <div className="pt-4 grid grid-cols-1 gap-4">
          <ResultCard label="Estimated Wealth" value={`₹${Math.round(futureValue).toLocaleString()}`} colorClass="text-accent-blue" />
          <div className="grid grid-cols-2 gap-4">
            <ResultCard label="Total Invested" value={`₹${invested.toLocaleString()}`} />
            <ResultCard label="Wealth Gained" value={`₹${Math.round(earnings).toLocaleString()}`} colorClass="text-accent-green" />
          </div>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center p-6 bg-bg-secondary/10 rounded-3xl border border-border-subtle/50 min-h-[300px]">
        <ResponsiveContainer width="100%" height={260}>
          <RePieChart>
            <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
              <Cell fill="var(--bg-secondary)" stroke="var(--border-subtle)" strokeWidth={2} />
              <Cell fill="var(--accent-blue)" stroke="var(--bg-card)" strokeWidth={2} />
            </Pie>
            <Tooltip 
               contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-bright)', borderRadius: '12px' }}
               formatter={(val) => `₹${val.toLocaleString()}`}
            />
          </RePieChart>
        </ResponsiveContainer>
        <div className="flex gap-6 mt-4">
          <div className="flex items-center gap-2 text-xs font-bold text-text-muted"><div className="w-3 h-3 rounded bg-bg-secondary border border-border-subtle" /> Invested</div>
          <div className="flex items-center gap-2 text-xs font-bold text-text-muted"><div className="w-3 h-3 rounded bg-accent-blue" /> Returns</div>
        </div>
      </div>
    </div>
  )
}

const GoalPlanner = () => {
  const [target, setTarget] = useState(1000000)
  const [years, setYears] = useState(5)
  const [rate, setRate] = useState(12)

  const i = rate / 100 / 12
  const n = years * 12
  const monthly = (target * i) / (Math.pow(1 + i, n) - 1)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in">
      <div className="space-y-6">
        <CalcInput label="Target Amount" value={target} onChange={setTarget} prefix="₹" />
        <CalcInput label="Time Horizon" value={years} onChange={setYears} suffix="Y" />
        <CalcInput label="Expected Return Rate" value={rate} onChange={setRate} suffix="%" />
        <div className="pt-4">
          <ResultCard label="Monthly Investment Needed" value={`₹${Math.round(monthly).toLocaleString()}`} colorClass="text-accent-blue" />
        </div>
      </div>
      <div className="flex flex-col p-8 justify-center items-center text-center bg-accent-blue/5 rounded-3xl border border-accent-blue/10">
        <div className="w-16 h-16 rounded-2xl bg-accent-blue/10 flex items-center justify-center text-accent-blue mb-4">
          <Target size={32} />
        </div>
        <h4 className="text-xl font-bold mb-2">Goal Blueprint</h4>
        <p className="text-sm text-text-secondary leading-relaxed max-w-xs">
          To reach <span className="text-text-primary font-bold">₹{target.toLocaleString()}</span> in {years} years, you need to invest <span className="text-accent-blue font-bold">₹{Math.round(monthly).toLocaleString()}</span> every month.
        </p>
      </div>
    </div>
  )
}

const InflationImpact = () => {
  const [amount, setAmount] = useState(50000)
  const [inflation, setInflation] = useState(6)
  const [years, setYears] = useState(10)

  const futureCost = amount * Math.pow(1 + inflation / 100, years)
  const purchasingPower = amount / Math.pow(1 + inflation / 100, years)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in">
      <div className="space-y-6">
        <CalcInput label="Current Monthly Expense" value={amount} onChange={setAmount} prefix="₹" />
        <CalcInput label="Expected Inflation (p.a)" value={inflation} onChange={setInflation} suffix="%" />
        <CalcInput label="Time Period" value={years} onChange={setYears} suffix="Y" />
        <div className="pt-4 grid grid-cols-1 gap-4">
          <ResultCard label="Future Cost" value={`₹${Math.round(futureCost).toLocaleString()}`} colorClass="text-accent-red" />
          <ResultCard label="Value of current ₹{amount.toLocaleString()} then" value={`₹${Math.round(purchasingPower).toLocaleString()}`} />
        </div>
      </div>
      <div className="flex flex-col p-8 justify-center items-center text-center bg-accent-red/5 rounded-3xl border border-accent-red/10">
        <div className="w-16 h-16 rounded-2xl bg-accent-red/10 flex items-center justify-center text-accent-red mb-4">
          <Layers size={32} />
        </div>
        <h4 className="text-xl font-bold mb-2">Purchasing Power</h4>
        <p className="text-sm text-text-secondary leading-relaxed max-w-xs">
          Due to {inflation}% inflation, your <span className="text-text-primary font-bold">₹{amount.toLocaleString()}</span> today will be worth only <span className="text-accent-red font-bold">₹{Math.round(purchasingPower).toLocaleString()}</span> in {years} years.
        </p>
      </div>
    </div>
  )
}

const DividendYield = () => {
  const [price, setPrice] = useState(1500)
  const [dividend, setDividend] = useState(30)
  const [shares, setShares] = useState(100)

  const yieldRate = (dividend / price) * 100
  const annualIncome = dividend * shares

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in">
      <div className="space-y-6">
        <CalcInput label="Current Stock Price" value={price} onChange={setPrice} prefix="₹" />
        <CalcInput label="Annual Dividend per Share" value={dividend} onChange={setDividend} prefix="₹" />
        <CalcInput label="Number of Shares" value={shares} onChange={setShares} />
        <div className="pt-4 grid grid-cols-2 gap-4">
          <ResultCard label="Dividend Yield" value={`${yieldRate.toFixed(2)}%`} colorClass="text-accent-green" />
          <ResultCard label="Annual Income" value={`₹${annualIncome.toLocaleString()}`} colorClass="text-accent-blue" />
        </div>
      </div>
      <div className="flex flex-col p-8 justify-center items-center text-center bg-accent-green/5 rounded-3xl border border-accent-green/10">
        <div className="w-16 h-16 rounded-2xl bg-accent-green/10 flex items-center justify-center text-accent-green mb-4">
          <RefreshCw size={32} />
        </div>
        <h4 className="text-xl font-bold mb-2">Passive Income</h4>
        <p className="text-sm text-text-secondary leading-relaxed max-w-xs">
          Your investment in this stock generates <span className="text-accent-green font-bold">₹{annualIncome.toLocaleString()}</span> in dividends every year.
        </p>
      </div>
    </div>
  )
}

const TaxEstimator = () => {
  const [profit, setProfit] = useState(200000)
  
  const stcg = profit * 0.20
  const ltcgExemptProfit = Math.max(0, profit - 125000)
  const ltcg = ltcgExemptProfit * 0.125

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in">
       <div className="space-y-6">
        <CalcInput label="Total Capital Gain (Profit)" value={profit} onChange={setProfit} prefix="₹" />
        <div className="pt-4 space-y-4">
           <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-muted uppercase">Short Term (STCG - 20%)</span>
              <span className="text-lg font-mono font-bold text-accent-red">₹{stcg.toLocaleString()}</span>
           </div>
           <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-muted uppercase">Long Term (LTCG - 12.5%*)</span>
              <span className="text-lg font-mono font-bold text-accent-green">₹{ltcg.toLocaleString()}</span>
           </div>
           <div className="h-px bg-border-subtle my-2" />
           <p className="text-[10px] text-text-muted italic leading-normal">
             *Calculated with ₹1.25 Lakh annual exemption (Indian norms).
           </p>
        </div>
      </div>
       <div className="flex items-center justify-center">
         <div className="text-center">
            <div className="text-4xl font-black gradient-text mb-2">₹{Math.round(profit - ltcg).toLocaleString()}</div>
            <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Post-Tax Wealth (LTCG Projection)</div>
         </div>
       </div>
    </div>
  )
}

// --- MAIN HUB ---

const ALL_CALCS = [
  { id: 'sip', name: 'SIP Calculator', category: 'Wealth', icon: Coins, desc: 'Calculate compounding benefits of monthly investments.', color: 'from-blue-600/60 to-cyan-600/60 dark:from-blue-500/20 dark:to-cyan-500/20' },
  { id: 'lumpsum', name: 'Lumpsum Calculator', category: 'Wealth', icon: Wallet, desc: 'Project growth for a one-time fixed investment.', color: 'from-purple-600/60 to-pink-600/60 dark:from-purple-500/20 dark:to-pink-500/20' },
  { id: 'cagr', name: 'CAGR Explorer', category: 'Analysis', icon: Activity, desc: 'Find annualized percentage returns on your assets.', color: 'from-emerald-600/60 to-teal-600/60 dark:from-accent-green/20 dark:to-emerald-500/20' },
  { id: 'intrinsic', name: 'Intrinsic Value', category: 'Analysis', icon: ShieldCheck, desc: 'Fair value assessment using Graham formula.', color: 'from-amber-600/60 to-orange-600/60 dark:from-amber-500/20 dark:to-orange-500/20' },
  { id: 'tax', name: 'Tax Estimator', category: 'Legal', icon: MinusCircle, desc: 'Quick LTCG/STCG liability checker (Indian market).', color: 'from-rose-600/60 to-red-600/60 dark:from-accent-red/20 dark:to-rose-500/20' },
  { id: 'goal', name: 'Goal Planner', category: 'Planning', icon: Target, desc: 'Calculate savings needed to reach your target.', color: 'from-indigo-600/60 to-blue-600/60 dark:from-indigo-500/20 dark:to-blue-500/20' },
  { id: 'inflation', name: 'Inflation Impact', category: 'Planning', icon: Layers, desc: 'Future value of money adjusted for inflation.', color: 'from-slate-600/60 to-gray-600/60 dark:from-slate-500/20 dark:to-gray-500/20' },
  { id: 'dividend', name: 'Div Yield', category: 'Analysis', icon: RefreshCw, desc: 'Annual dividend income relative to price.', color: 'from-teal-600/60 to-green-600/60 dark:from-teal-500/20 dark:to-green-500/20' },
]

export default function CalculatorsHub() {
  const [activeCalculator, setActiveCalculator] = useState(null)

  const renderCalculator = () => {
    switch (activeCalculator) {
      case 'sip': return <SIPCalculator />
      case 'lumpsum': return <LumpsumCalculator />
      case 'cagr': return <CAGRCalculator />
      case 'intrinsic': return <IntrinsicValueCalc />
      case 'tax': return <TaxEstimator />
      case 'goal': return <GoalPlanner />
      case 'inflation': return <InflationImpact />
      case 'dividend': return <DividendYield />
      default: return (
        <div className="flex flex-col items-center justify-center p-12 text-center text-text-muted border border-dashed border-border-subtle rounded-3xl bg-bg-secondary/20">
          <RefreshCw size={40} className="mb-4 opacity-20" />
          <h4 className="font-bold text-text-secondary text-lg">Calculator Incoming...</h4>
          <p className="text-sm">This specialized model is currently undergoing calibration for current volatility.</p>
        </div>
      )
    }
  }

  // Grid View
  if (!activeCalculator) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {ALL_CALCS.map((calc) => (
          <div 
            key={calc.id}
            onClick={() => setActiveCalculator(calc.id)}
            className="group relative bg-bg-card/40 border border-border-subtle rounded-3xl p-6 cursor-pointer hover:border-accent-blue hover:bg-accent-blue/5 hover:-translate-y-1 transition-all duration-300 overflow-hidden shadow-sm"
          >
            {/* Background Glow */}
            <div className={`absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br ${calc.color} blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
            
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl bg-gradient-to-br ${calc.color} border border-white/5`}>
                  <calc.icon size={22} className="text-white opacity-90" />
                </div>
                <div className="text-[10px] font-black tracking-widest text-text-muted uppercase bg-bg-secondary px-2.5 py-1 rounded-lg border border-border-subtle">
                  {calc.category}
                </div>
              </div>
              
              <h4 className="text-base font-black text-text-primary mb-2 group-hover:text-accent-blue transition-colors">
                {calc.name}
              </h4>
              <p className="text-xs text-text-secondary font-medium leading-relaxed opacity-80 mb-6">
                {calc.desc}
              </p>
              
              <div className="mt-auto flex items-center gap-1.5 text-[10px] font-bold text-accent-blue uppercase tracking-widest opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-300">
                Launch Model <ArrowUpRight size={10} />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Selected View
  const activeInfo = ALL_CALCS.find(c => c.id === activeCalculator)

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="glass-card p-0 overflow-hidden border-border-subtle shadow-2xl">
        <div className="p-6 border-b border-border-subtle bg-bg-secondary/40 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setActiveCalculator(null)}
              className="p-3 rounded-xl bg-bg-secondary border border-border-subtle hover:border-accent-blue transition-all group"
            >
              <ChevronLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
            </button>
            <div className="flex items-center gap-4">
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${activeInfo?.color} border border-white/5`}>
                <activeInfo.icon size={20} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-black tracking-tighter uppercase leading-none">{activeInfo?.name}</h3>
                <div className="text-[10px] text-text-muted font-bold tracking-[0.2em] uppercase mt-1">
                  Intelligent Analysis Model • {activeInfo?.category}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-10 bg-bg-primary/30">
          {renderCalculator()}
        </div>
      </div>
    </div>
  )
}
