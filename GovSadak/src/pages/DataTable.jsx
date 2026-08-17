import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plus, Download, Printer, Share2, Filter, X, Search } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { Modal, ConfirmModal, PageHeader, Field, RowActions, ShareModal, EmptyState, toast, DatePairField } from '../components/shared/UI'
import { STATUS_COLORS, formatDate, downloadCSV, filterRows, adToBs, bsToAd, adToBsNe, toNepali, fmt12Now } from '../utils/helpers'

const REMARKS_OPTS = [
  'निर्णय गर (Decision required)',
  'आवश्यक कार्यको लागि पठाइएको सम्बन्धमा (Forwarded for necessary action)',
  'Pending review', 'Approved', 'Returned for correction',
  'Processing', 'Completed', 'Forwarded'
]

function formatCellValue(fieldKey, val, dateMode, lang) {
  if (val === undefined || val === null || val === '') return '—'
  if (fieldKey==='date_ad' || fieldKey==='letter_date_ad') {
    return formatDate(val, dateMode, lang)
  }
  if (fieldKey==='date_bs' || fieldKey==='letter_date_bs') {
    // Always show BS value as-is (already stored as BS)
    return lang==='ne' ? val.replace(/[0-9]/g, c=>'०१२३४५६७८९'[c]) : val
  }
  if (lang==='ne' && /^\d+$/.test(String(val))) return toNepali(String(val))
  return String(val)
}

export function DataTablePage() {
  const { tableId } = useParams()
  const { tables, tableData, addRow, updateRow, deleteRow, dateMode, lang, currentUser } = useStore()
  const table = tables.find(t => t.id === tableId)
  const allRows = tableData[tableId] || []
  const fields = table?.fields || []
  const FL = table?.fieldLabels || {}

  // Filters
  const [search, setSearch]       = useState('')
  const [period, setPeriod]       = useState('all')
  const [dateFrom, setDateFrom]   = useState('')
  const [dateTo, setDateTo]       = useState('')
  const [bsFrom, setBsFrom]       = useState('')
  const [bsTo, setBsTo]           = useState('')
  const [showFilters, setFilters] = useState(false)

  // Modals
  const [addOpen, setAddOpen]     = useState(false)
  const [editOpen, setEditOpen]   = useState(false)
  const [viewOpen, setViewOpen]   = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [confirmId, setConfirmId] = useState(null)
  const [activeRow, setActiveRow] = useState(null)
  const [form, setForm]           = useState({})
  const setF = k => v => setForm(f => ({ ...f, [k]:v }))

  const filtered = useMemo(() =>
    filterRows(allRows, { search, dateFrom, dateTo, bsFrom, bsTo, period }),
    [allRows, search, dateFrom, dateTo, bsFrom, bsTo, period]
  )

  const blankForm = () => {
    const now = new Date()
    const today = now.toISOString().split('T')[0]
    const f = { date_ad: today, date_bs: adToBs(today), time: fmt12Now(), addedBy: currentUser?.username||currentUser?.name||'' }
    if (fields.includes('letter_date_ad')) { f.letter_date_ad = today; f.letter_date_bs = adToBs(today) }
    return f
  }

  const openAdd = () => { setForm(blankForm()); setAddOpen(true) }
  const openEdit = row => { setActiveRow(row); setForm({ ...row }); setEditOpen(true) }
  const openView = row => { setActiveRow(row); setViewOpen(true) }

  const save = isEdit => {
    if (isEdit) { updateRow(tableId, activeRow.id, form); toast.success('Record updated!') }
    else { addRow(tableId, form); toast.success('Record added!') }
    setAddOpen(false); setEditOpen(false)
  }

  const isDateField = k => ['date_ad','letter_date_ad'].includes(k)
  const isBsField   = k => ['date_bs','letter_date_bs'].includes(k)
  const isHidden    = k => isBsField(k) // hide standalone BS in form (shown in pair)

  const renderFormField = (k) => {
    if (k==='sn') return null
    // Date pair
    if (k==='date_ad') return (
      <DatePairField key="date_pair_main" labelAD="Date (AD) / मिति" labelBS="मिति (BS)"
        adValue={form.date_ad} bsValue={form.date_bs}
        onAdChange={v=>setForm(f=>({...f,date_ad:v,date_bs:adToBs(v)}))}
        onBsChange={v=>setForm(f=>({...f,date_bs:v,date_ad:bsToAd(v)||f.date_ad}))}
        required/>
    )
    if (k==='letter_date_ad') return (
      <DatePairField key="date_pair_letter" labelAD="Letter Date (AD)" labelBS="पत्रको मिति (BS)"
        adValue={form.letter_date_ad} bsValue={form.letter_date_bs}
        onAdChange={v=>setForm(f=>({...f,letter_date_ad:v,letter_date_bs:adToBs(v)}))}
        onBsChange={v=>setForm(f=>({...f,letter_date_bs:v,letter_date_ad:bsToAd(v)||f.letter_date_ad}))}/>
    )
    if (isBsField(k)) return null // rendered inside DatePairField
    if (k==='time') return (
      <div key={k}>
        <label className="label">Time (auto-filled)</label>
        <input value={form[k]||''} onChange={e=>setF(k)(e.target.value)} className="input" placeholder="10:30 AM"/>
      </div>
    )
    if (k==='remarks') return (
      <div key={k} style={{ gridColumn:'1/-1' }}>
        <label className="label nep">{FL[k]||k}</label>
        <select value={form[k]||''} onChange={e=>setF(k)(e.target.value)} className="input nep">
          <option value="">— Select —</option>
          {REMARKS_OPTS.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
        <input value={form[k]||''} onChange={e=>setF(k)(e.target.value)} className="input nep" style={{ marginTop:5 }} placeholder="Or type custom remark..."/>
      </div>
    )
    if (k==='subject' || k==='applicant' || k==='officer_name') return (
      <div key={k} style={{ gridColumn:k==='subject'?'1/-1':undefined }}>
        <label className="label nep">{FL[k]||k}</label>
        <input value={form[k]||''} onChange={e=>setF(k)(e.target.value)} className="input nep" placeholder={FL[k]||k}/>
      </div>
    )
    if (k==='addedBy') return (
      <div key={k}>
        <label className="label">{FL[k]||k}</label>
        <input value={form[k]||currentUser?.name||''} readOnly className="input" style={{ background:'#F8FAFC', color:'#94A3B8' }}/>
      </div>
    )
    return (
      <div key={k}>
        <label className="label nep">{FL[k]||k}</label>
        <input value={form[k]||''} onChange={e=>setF(k)(e.target.value)} className="input" placeholder={FL[k]||k}/>
      </div>
    )
  }

  if (!table) return <EmptyState icon="🗂️" title="Table not found"/>

  return (
    <div>
      <PageHeader
        title={lang==='ne' ? <span className="nep">{table.nameNe}</span> : table.name}
        subtitle={`${filtered.length} / ${allRows.length} records`}
        actions={
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            <button className="btn btn-ghost btn-sm no-print" onClick={()=>setFilters(!showFilters)}><Filter size={12}/> {lang==='ne'?'फिल्टर':'Filters'}</button>
            <button className="btn btn-ghost btn-sm no-print" onClick={()=>downloadCSV(filtered,`${table.name}.csv`)}><Download size={12}/> CSV</button>
            <button className="btn btn-ghost btn-sm no-print" onClick={()=>window.print()}><Printer size={12}/> Print</button>
            <button className="btn btn-ghost btn-sm no-print" onClick={()=>setShareOpen(true)}><Share2 size={12}/> Share</button>
            <button className="btn btn-primary btn-sm no-print" onClick={openAdd}><Plus size={12}/> {lang==='ne'?'थप्नुहोस्':'Add'}</button>
          </div>
        }
      />

      {/* Filter Panel */}
      {showFilters && (
        <motion.div initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }}
          className="card" style={{ marginBottom:14, padding:14 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10 }}>
            <p style={{ fontWeight:700, color:'#135EBD', fontSize:13 }}>{lang==='ne'?'🔍 खोज तथा फिल्टर':'🔍 Search & Filters'}</p>
            <button onClick={()=>{setSearch('');setDateFrom('');setDateTo('');setBsFrom('');setBsTo('');setPeriod('all')}} style={{ background:'none', border:'none', cursor:'pointer', fontSize:11, color:'#94A3B8', fontWeight:600 }}>Clear All</button>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))', gap:9 }}>
            <div>
              <label className="label">{lang==='ne'?'खोज्नुहोस्':'Search'}</label>
              <div style={{ position:'relative' }}>
                <Search size={12} style={{ position:'absolute', left:9, top:'50%', transform:'translateY(-50%)', color:'#94A3B8' }}/>
                <input value={search} onChange={e=>setSearch(e.target.value)} className="input" style={{ paddingLeft:28 }} placeholder="Any field..."/>
              </div>
            </div>
            <div>
              <label className="label">{lang==='ne'?'अवधि':'Period'}</label>
              <select value={period} onChange={e=>setPeriod(e.target.value)} className="input">
                {[['all',lang==='ne'?'सबै':'All'],['1d',lang==='ne'?'आज':'Today'],['1w',lang==='ne'?'यो हप्ता':'This Week'],['1m',lang==='ne'?'यो महिना':'This Month'],['1y',lang==='ne'?'यो वर्ष':'This Year'],['5y','5 Years']].map(([v,l])=><option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label">AD From</label>
              <input type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} className="input"/>
            </div>
            <div>
              <label className="label">AD To</label>
              <input type="date" value={dateTo} onChange={e=>setDateTo(e.target.value)} className="input"/>
            </div>
            <div>
              <label className="label nep">BS देखि</label>
              <input value={bsFrom} onChange={e=>setBsFrom(e.target.value)} className="input nep" placeholder="2081/01/01"/>
            </div>
            <div>
              <label className="label nep">BS सम्म</label>
              <input value={bsTo} onChange={e=>setBsTo(e.target.value)} className="input nep" placeholder="2081/12/30"/>
            </div>
          </div>
        </motion.div>
      )}

      {/* Quick search bar */}
      {!showFilters && (
        <div style={{ display:'flex', gap:7, marginBottom:13, alignItems:'center' }}>
          <div style={{ position:'relative', flex:1, maxWidth:300 }}>
            <Search size={12} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#94A3B8' }}/>
            <input value={search} onChange={e=>setSearch(e.target.value)} className="input" style={{ paddingLeft:30 }} placeholder={lang==='ne'?'खोज्नुहोस्...':'Search...'}/>
          </div>
          <select value={period} onChange={e=>setPeriod(e.target.value)} className="input" style={{ width:'auto' }}>
            {[['all',lang==='ne'?'सबै':'All'],['1d',lang==='ne'?'आज':'Today'],['1w','Week'],['1m','Month'],['1y','Year'],['5y','5yr']].map(([v,l])=><option key={v} value={v}>{l}</option>)}
          </select>
          {(search||period!=='all') && <button className="btn btn-ghost btn-sm" onClick={()=>{setSearch('');setPeriod('all')}}><X size={12}/></button>}
        </div>
      )}

      {/* Table */}
      <div className="card">
        {filtered.length===0
          ? <EmptyState icon="📋" title={lang==='ne'?'कुनै रेकर्ड छैन':'No records found'} subtitle="Add your first record"
              action={<button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={12}/> Add</button>}/>
          : <div style={{ overflowX:'auto' }}>
              <table className="gov-table">
                <thead>
                  <tr>
                    {fields.map(f => <th key={f} className={['subject','applicant','officer_name'].includes(f)?'':''}>{FL[f]||f}</th>)}
                    <th style={{ width:100 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row,i)=>(
                    <motion.tr key={row.id} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:Math.min(i*0.02,0.3) }}>
                      {fields.map(f=>(
                        <td key={f} className={['applicant','subject','officer_name','remarks'].includes(f)?'nep':''}>
                          {f==='remarks'
                            ? <span style={{ fontSize:11, color:'#135EBD', fontFamily:'"Noto Sans Devanagari",sans-serif' }}>{row[f]||'—'}</span>
                            : f==='time'
                              ? <span style={{ fontFamily:'monospace', fontSize:11, color:'#0099DA' }}>{row[f]||'—'}</span>
                              : (f==='date_ad'||f==='letter_date_ad')
                                ? <span style={{ fontFamily:'monospace', fontSize:11 }}>{formatCellValue(f,row[f],dateMode,lang)}</span>
                                : (f==='date_bs'||f==='letter_date_bs')
                                  ? <span style={{ fontSize:11, fontFamily:'"Noto Sans Devanagari",sans-serif', color:'#059669' }}>{row[f]||'—'}</span>
                                  : <span>{formatCellValue(f,row[f],dateMode,lang)}</span>
                          }
                        </td>
                      ))}
                      <td>
                        <RowActions
                          onView={()=>openView(row)}
                          onEdit={()=>openEdit(row)}
                          onShare={()=>{setActiveRow(row);setShareOpen(true)}}
                          onDelete={()=>setConfirmId(row.id)}
                        />
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
        }
      </div>

      {/* Add / Edit Modal */}
      {[{open:addOpen,close:()=>setAddOpen(false),title:`Add — ${table.nameNe||table.name}`,isEdit:false},
        {open:editOpen,close:()=>setEditOpen(false),title:`Edit — ${table.nameNe||table.name}`,isEdit:true}
      ].map(({open,close,title,isEdit})=>(
        <Modal key={isEdit?'edit':'add'} open={open} onClose={close} title={<span className="nep">{title}</span>} size="lg"
          footer={<><button className="btn btn-ghost btn-sm" onClick={close}>Cancel</button><button className="btn btn-primary btn-sm" onClick={()=>save(isEdit)}>{isEdit?'Update':'Add'}</button></>}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:11 }}>
            {fields.map(f => renderFormField(f))}
          </div>
        </Modal>
      ))}

      {/* View Modal */}
      {activeRow && (
        <Modal open={viewOpen} onClose={()=>setViewOpen(false)} title="Record Details" size="lg"
          footer={
            <div style={{ display:'flex', gap:7 }}>
              <button className="btn btn-ghost btn-sm" onClick={()=>{setViewOpen(false);openEdit(activeRow)}}>Edit</button>
              <button className="btn btn-ghost btn-sm" onClick={()=>window.print()}>Print</button>
              <button className="btn btn-outline btn-sm" onClick={()=>{setActiveRow(activeRow);setViewOpen(false);setShareOpen(true)}}>Share</button>
              <button className="btn btn-ghost btn-sm" onClick={()=>setViewOpen(false)}>Close</button>
            </div>
          }>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:9 }}>
            {fields.map(f => (
              <div key={f} style={['subject','applicant','officer_name','remarks'].includes(f)?{gridColumn:'1/-1'}:{}} >
                <div style={{ background:'#F8FAFC', borderRadius:8, padding:'8px 12px' }}>
                  <p style={{ fontSize:10, fontWeight:700, color:'#94A3B8', textTransform:'uppercase', marginBottom:2, fontFamily:'"Noto Sans Devanagari",sans-serif' }}>{FL[f]||f}</p>
                  <p style={{ fontWeight:600, fontSize:13, fontFamily:['applicant','subject','officer_name','remarks'].includes(f)?'"Noto Sans Devanagari",sans-serif':'inherit' }}>
                    {f==='time'
                      ? <span style={{ fontFamily:'monospace', color:'#0099DA' }}>{activeRow[f]||'—'}</span>
                      : (f==='date_ad'||f==='letter_date_ad')
                        ? `AD: ${activeRow[f]||'—'}  |  BS: ${activeRow[f.replace('_ad','_bs')]||'—'}`
                        : activeRow[f]||'—'}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {activeRow.enteredAt && (
            <p style={{ marginTop:10, fontSize:10, color:'#94A3B8', textAlign:'right' }}>
              Entered: {new Date(activeRow.enteredAt).toLocaleString('en-IN')} by {activeRow.addedBy}
            </p>
          )}
        </Modal>
      )}

      <ConfirmModal open={!!confirmId} onClose={()=>setConfirmId(null)}
        onConfirm={()=>{deleteRow(tableId,confirmId);toast.success('Deleted')}}/>
      <ShareModal open={shareOpen} onClose={()=>{setShareOpen(false);setActiveRow(null)}}
        title={table.name}
        text={activeRow ? Object.entries(activeRow).filter(([k])=>fields.includes(k)).map(([k,v])=>`${FL[k]||k}: ${v}`).join(' | ') : `${table.name} — ${filtered.length} records`}
        data={activeRow?[activeRow]:filtered}/>
    </div>
  )
}
