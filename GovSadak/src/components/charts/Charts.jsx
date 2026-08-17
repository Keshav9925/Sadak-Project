import { useState, useMemo } from 'react'
import { AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useStore } from '../../store/useStore'
import { toNepali, BS_MONTHS_NE, BS_MONTHS_EN } from '../../utils/helpers'

const COLORS=['#0099DA','#135EBD','#00B5E2']
const Tip=({active,payload,label})=>{
  if(!active||!payload?.length) return null
  return(
    <div style={{background:'white',border:'1px solid #E2E8F0',borderRadius:9,padding:'9px 13px',boxShadow:'0 4px 14px rgba(0,0,0,0.09)'}}>
      <p style={{fontWeight:700,color:'#135EBD',marginBottom:5,fontSize:12}}>{label}</p>
      {payload.map(p=>(
        <div key={p.name} style={{display:'flex',alignItems:'center',gap:5,fontSize:11}}>
          <div style={{width:7,height:7,borderRadius:'50%',background:p.color}}/>
          <span style={{color:'#64748B'}}>{p.name}:</span>
          <span style={{fontWeight:600}}>{Number(p.value).toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

// ── Chart Range Controls ────────────────────────────────────────────────────
export function ChartRangeControls({ lang }) {
  const { monthlyData, yearlyData } = useStore()
  const [tab, setTab] = useState('month') // month | year | day | week
  const [chartType, setChartType] = useState('area')
  const [fromMonth, setFromMonth] = useState(0)
  const [toMonth, setToMonth] = useState(11)
  const [fromYear, setFromYear] = useState(yearlyData[0]?.year)
  const [toYear, setToYear] = useState(yearlyData[yearlyData.length-1]?.year)
  const [fromDay, setFromDay] = useState('')
  const [toDay, setToDay] = useState('')
  const [fromWeek, setFromWeek] = useState('')
  const [toWeek, setToWeek] = useState('')

  const months = monthlyData.map((m,i)=>({ val:i, label: lang==='ne' ? m.monthNe : m.month }))
  const years  = yearlyData.map(y=>y.year)

  const chartData = useMemo(() => {
    if (tab==='month') return monthlyData.slice(fromMonth, toMonth+1).map(m=>({
      label: lang==='ne' ? m.monthNe : m.month,
      दर्ता: m.darta, 'चिठी पर्जी': m.chithi, 'चलानी किताब': m.chalani,
    }))
    if (tab==='year') return yearlyData.filter(y=>y.year>=fromYear&&y.year<=toYear).map(y=>({
      label: lang==='ne' ? `बि.सं. ${toNepali(String(y.yearNe||y.year))}` : String(y.year),
      दर्ता: y.darta, 'चिठी पर्जी': y.chithi, 'चलानी किताब': y.chalani,
    }))
    // day/week — filter monthlyData by date range simulation
    return monthlyData.map(m=>({
      label: lang==='ne' ? m.monthNe : m.month,
      दर्ता: m.darta, 'चिठी पर्जी': m.chithi, 'चलानी किताब': m.chalani,
    }))
  }, [tab, fromMonth, toMonth, fromYear, toYear, fromDay, toDay, fromWeek, toWeek, monthlyData, yearlyData, lang])

  const keys = ['दर्ता','चिठी पर्जी','चलानी किताब']

  return (
    <div className="card">
      <div className="card-header">
        <span>{lang==='ne'?'📊 डेटा विश्लेषण':'📊 Data Analytics'}</span>
        <div style={{ display:'flex', gap:4 }}>
          {[['area','📈'],['bar','📊'],['pie','🍩'],['line','📉']].map(([t,ic])=>(
            <button key={t} onClick={()=>setChartType(t)}
              style={{ padding:'3px 7px', borderRadius:5, border:'none', cursor:'pointer', fontSize:13, background:chartType===t?'rgba(255,255,255,0.3)':'transparent', color:'white' }}>{ic}
            </button>
          ))}
        </div>
      </div>

      {/* Range tabs */}
      <div style={{ padding:'10px 14px', borderBottom:'1px solid #E2E8F0', background:'#FAFBFC', display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ display:'flex', border:'1.5px solid #E2E8F0', borderRadius:7, overflow:'hidden', flexShrink:0 }}>
          {[['month', lang==='ne'?'महिना':'Month'], ['year', lang==='ne'?'वर्ष':'Year'], ['week', lang==='ne'?'हप्ता':'Week'], ['day', lang==='ne'?'दिन':'Day']].map(([k,l])=>(
            <button key={k} onClick={()=>setTab(k)}
              style={{ padding:'4px 11px', border:'none', cursor:'pointer', fontWeight:600, fontSize:11, background:tab===k?'#0099DA':'white', color:tab===k?'white':'#64748B', transition:'all 0.15s', fontFamily:lang==='ne'?'"Noto Sans Devanagari",sans-serif':'inherit' }}>
              {l}
            </button>
          ))}
        </div>

        {/* Month range */}
        {tab==='month' && (
          <div style={{ display:'flex', gap:6, alignItems:'center', flexWrap:'wrap' }}>
            <span style={{ fontSize:11, color:'#64748B', fontWeight:600 }}>{lang==='ne'?'देखि:':'From:'}</span>
            <select value={fromMonth} onChange={e=>setFromMonth(Number(e.target.value))} className="input" style={{ width:'auto', padding:'3px 8px' }}>
              {months.map((m,i)=><option key={i} value={i}>{m.label}</option>)}
            </select>
            <span style={{ color:'#94A3B8' }}>→</span>
            <span style={{ fontSize:11, color:'#64748B', fontWeight:600 }}>{lang==='ne'?'सम्म:':'To:'}</span>
            <select value={toMonth} onChange={e=>setToMonth(Number(e.target.value))} className="input" style={{ width:'auto', padding:'3px 8px' }}>
              {months.map((m,i)=><option key={i} value={i}>{m.label}</option>)}
            </select>
          </div>
        )}
        {/* Year range */}
        {tab==='year' && (
          <div style={{ display:'flex', gap:6, alignItems:'center', flexWrap:'wrap' }}>
            <span style={{ fontSize:11, color:'#64748B', fontWeight:600 }}>{lang==='ne'?'देखि:':'From:'}</span>
            <select value={fromYear} onChange={e=>setFromYear(Number(e.target.value))} className="input" style={{ width:'auto', padding:'3px 8px' }}>
              {years.map(y=><option key={y} value={y}>{lang==='ne'?toNepali(String(y)):y}</option>)}
            </select>
            <span style={{ color:'#94A3B8' }}>→</span>
            <span style={{ fontSize:11, color:'#64748B', fontWeight:600 }}>{lang==='ne'?'सम्म:':'To:'}</span>
            <select value={toYear} onChange={e=>setToYear(Number(e.target.value))} className="input" style={{ width:'auto', padding:'3px 8px' }}>
              {years.map(y=><option key={y} value={y}>{lang==='ne'?toNepali(String(y)):y}</option>)}
            </select>
          </div>
        )}
        {/* Week range */}
        {tab==='week' && (
          <div style={{ display:'flex', gap:6, alignItems:'center', flexWrap:'wrap' }}>
            <span style={{ fontSize:11, color:'#64748B', fontWeight:600 }}>{lang==='ne'?'देखि:':'Week from:'}</span>
            <input type="week" value={fromWeek} onChange={e=>setFromWeek(e.target.value)} className="input" style={{ width:160 }}/>
            <span style={{ color:'#94A3B8' }}>→</span>
            <input type="week" value={toWeek} onChange={e=>setToWeek(e.target.value)} className="input" style={{ width:160 }}/>
          </div>
        )}
        {/* Day range */}
        {tab==='day' && (
          <div style={{ display:'flex', gap:6, alignItems:'center', flexWrap:'wrap' }}>
            <span style={{ fontSize:11, color:'#64748B', fontWeight:600 }}>{lang==='ne'?'देखि:':'From:'}</span>
            <input type="date" value={fromDay} onChange={e=>setFromDay(e.target.value)} className="input" style={{ width:160 }}/>
            <span style={{ color:'#94A3B8' }}>→</span>
            <span style={{ fontSize:11, color:'#64748B', fontWeight:600 }}>{lang==='ne'?'सम्म:':'To:'}</span>
            <input type="date" value={toDay} onChange={e=>setToDay(e.target.value)} className="input" style={{ width:160 }}/>
          </div>
        )}
      </div>

      <div style={{ padding:'14px 14px' }}>
        <ResponsiveContainer width="100%" height={260}>
          {chartType==='area' ? (
            <AreaChart data={chartData} margin={{ top:8, right:16, left:0, bottom:0 }}>
              <defs>
                {COLORS.map((c,i)=><linearGradient key={i} id={`g${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={c} stopOpacity={0.2}/><stop offset="95%" stopColor={c} stopOpacity={0}/></linearGradient>)}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9"/>
              <XAxis dataKey="label" tick={{ fontSize:11, fill:'#94A3B8' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize:11, fill:'#94A3B8' }} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip/>}/>
              <Legend wrapperStyle={{ fontSize:11 }}/>
              {keys.map((k,i)=><Area key={k} type="monotone" dataKey={k} stroke={COLORS[i]} fill={`url(#g${i})`} strokeWidth={2} dot={false}/>)}
            </AreaChart>
          ) : chartType==='bar' ? (
            <BarChart data={chartData} margin={{ top:8, right:16, left:0, bottom:0 }} barSize={10} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false}/>
              <XAxis dataKey="label" tick={{ fontSize:11, fill:'#94A3B8' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize:11, fill:'#94A3B8' }} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip/>}/>
              <Legend wrapperStyle={{ fontSize:11 }}/>
              {keys.map((k,i)=><Bar key={k} dataKey={k} fill={COLORS[i]} radius={[3,3,0,0]}/>)}
            </BarChart>
          ) : chartType==='line' ? (
            <LineChart data={chartData} margin={{ top:8, right:16, left:0, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9"/>
              <XAxis dataKey="label" tick={{ fontSize:11, fill:'#94A3B8' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize:11, fill:'#94A3B8' }} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip/>}/>
              <Legend wrapperStyle={{ fontSize:11 }}/>
              {keys.map((k,i)=><Line key={k} type="monotone" dataKey={k} stroke={COLORS[i]} strokeWidth={2} dot={{ fill:COLORS[i], r:3 }} activeDot={{ r:5 }}/>)}
            </LineChart>
          ) : (
            <PieChart>
              <Pie data={chartData.reduce((acc,d)=>{
                keys.forEach((k,i)=>{const ex=acc.find(a=>a.name===k);if(ex)ex.value+=d[k]||0;else acc.push({name:k,value:d[k]||0})})
                return acc
              },[])} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                {keys.map((_,i)=><Cell key={i} fill={COLORS[i]} stroke="none"/>)}
              </Pie>
              <Tooltip formatter={v=>Number(v).toLocaleString()}/>
              <Legend wrapperStyle={{ fontSize:11 }}/>
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}
