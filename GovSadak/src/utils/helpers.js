// ── Nepali numerals ────────────────────────────────────────────────────────
const NE=['०','१','२','३','४','५','६','७','८','९']
const EN=['0','1','2','3','4','5','6','7','8','9']
export const toNepali=str=>String(str).replace(/[0-9]/g,c=>NE[+c])
export const toArabic=str=>String(str).replace(/[०-९]/g,c=>EN[NE.indexOf(c)])

// ── BS/AD tables ───────────────────────────────────────────────────────────
const BS_DATA={
  2077:[31,32,31,32,31,30,30,30,29,29,30,30],
  2078:[31,31,31,32,31,31,30,29,30,29,30,30],
  2079:[31,31,31,32,31,31,30,29,30,29,30,30],
  2080:[31,32,31,32,31,30,30,29,30,29,30,30],
  2081:[31,31,32,32,31,30,30,29,30,29,30,30],
  2082:[31,32,31,32,31,30,30,30,29,29,30,30],
  2083:[30,32,31,32,31,30,30,30,29,30,29,31],
}
const BASE_BS={y:2077,m:1,d:1}
const BASE_AD=new Date(2020,3,13) // 2020-04-13

export function adToBs(adStr){
  if(!adStr) return ''
  try{
    const ad=new Date(adStr); if(isNaN(ad)) return ''
    const diff=Math.floor((ad-BASE_AD)/86400000)
    if(diff<0) return adStr
    let y=BASE_BS.y,m=BASE_BS.m,rem=diff
    while(true){
      const days=(BS_DATA[y]||BS_DATA[2081])[m-1]
      if(rem<days)break
      rem-=days;m++;if(m>12){m=1;y++}
    }
    const d=BASE_BS.d+rem
    return `${y}/${String(m).padStart(2,'0')}/${String(d).padStart(2,'0')}`
  }catch{return ''}
}

export function adToBsNe(adStr){
  const bs=adToBs(adStr); if(!bs) return ''
  const[y,m,d]=bs.split('/')
  return `${toNepali(y)}/${toNepali(m)}/${toNepali(d)}`
}

export function bsToAd(bsStr){
  if(!bsStr) return ''
  try{
    const clean=toArabic(String(bsStr)).replace(/[-.]/g,'/')
    const parts=clean.split('/')
    if(parts.length<3) return ''
    const [y,m,d]=parts.map(Number)
    if(!y||!m||!d) return ''
    let days=0,cy=BASE_BS.y,cm=BASE_BS.m
    while(cy<y||(cy===y&&cm<m)){
      days+=(BS_DATA[cy]||BS_DATA[2081])[cm-1];cm++;if(cm>12){cm=1;cy++}
    }
    days+=d-BASE_BS.d
    const r=new Date(BASE_AD); r.setDate(r.getDate()+days)
    if(isNaN(r)) return ''
    return r.toISOString().split('T')[0]
  }catch{return ''}
}

export function getCurrentBs(){return adToBs(new Date().toISOString().split('T')[0])}
export function getCurrentBsNe(){return adToBsNe(new Date().toISOString().split('T')[0])}

export function formatDate(dateStr,mode,lang='en'){
  if(!dateStr) return '—'
  if(mode==='BS'){
    return lang==='ne' ? adToBsNe(dateStr) : adToBs(dateStr)
  }
  if(lang==='ne'){
    const [y,m,d]=(dateStr||'').split('-')
    return y&&m&&d ? `${toNepali(y)}-${toNepali(m)}-${toNepali(d)}` : dateStr
  }
  return dateStr
}

// ── BS Month names ─────────────────────────────────────────────────────────
export const BS_MONTHS_NE=['बैशाख','जेठ','असार','श्रावण','भाद्र','आश्विन','कार्तिक','मंसिर','पुष','माघ','फागुन','चैत']
export const BS_MONTHS_EN=['Baisakh','Jestha','Ashadh','Shrawan','Bhadra','Ashwin','Kartik','Mangsir','Poush','Magh','Falgun','Chaitra']

// ── Time ───────────────────────────────────────────────────────────────────
export function fmt12(date=new Date()){
  let h=date.getHours(),m=date.getMinutes(),s=date.getSeconds()
  const ap=h>=12?'PM':'AM';h=h%12||12
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')} ${ap}`
}
export function fmt12Now(){return fmt12(new Date())}
export const NE_DAYS=['आइतबार','सोमबार','मंगलबार','बुधबार','बिहिबार','शुक्रबार','शनिबार']
export const EN_DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
export const getNepaliDay=(d=new Date())=>NE_DAYS[d.getDay()]
export const getEnDay=(d=new Date())=>EN_DAYS[d.getDay()]

// ── Weather ────────────────────────────────────────────────────────────────
const WX_ICONS={0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌦️',61:'🌧️',71:'❄️',80:'🌦️',95:'⛈️'}
export const getWeatherIcon=code=>WX_ICONS[code]||'🌡️'
export async function fetchWeather(){
  try{
    const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=27.7172&longitude=85.3240&current_weather=true&timezone=Asia%2FKathmandu')
    const d=await r.json(); const cw=d.current_weather||{}
    return{temp:Math.round(cw.temperature??25),wind:Math.round(cw.windspeed??0),code:cw.weathercode??0,icon:WX_ICONS[cw.weathercode]||'🌡️'}
  }catch{return{temp:'--',wind:'--',code:0,icon:'🌡️'}}
}

// ── Translation ────────────────────────────────────────────────────────────
export async function translateText(text,from='en',to='ne'){
  if(!text?.trim()) return text
  try{
    const r=await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0,500))}&langpair=${from}|${to}`)
    const d=await r.json(); return d.responseData?.translatedText||text
  }catch{return text}
}

// ── Share / Download ───────────────────────────────────────────────────────
export const shareVia={
  facebook:(url,t)=>window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(t)}`,'_blank','width=600,height=400'),
  twitter:(url,t)=>window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(t)}`,'_blank','width=600,height=400'),
  whatsapp:(t)=>window.open(`https://wa.me/?text=${encodeURIComponent(t)}`,'_blank'),
  email:(s,b)=>window.open(`mailto:?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`),
  print:()=>window.print(),
  copy:(t)=>navigator.clipboard?.writeText(t),
}
export function downloadCSV(data,filename='export.csv'){
  if(!data?.length) return
  const keys=Object.keys(data[0])
  const csv=[keys.join(','),...data.map(r=>keys.map(k=>JSON.stringify(r[k]??'')).join(','))].join('\n')
  const a=document.createElement('a');a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);a.download=filename;a.click()
}
export function fileToBase64(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})}

// ── Filtering ──────────────────────────────────────────────────────────────
export function filterRows(rows,{search,dateFrom,dateTo,bsFrom,bsTo,period,weekday}){
  let data=[...rows]
  if(search?.trim()){
    const s=search.toLowerCase()
    data=data.filter(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(s)))
  }
  const adFrom=dateFrom||(bsFrom?bsToAd(bsFrom):'')
  const adTo=dateTo||(bsTo?bsToAd(bsTo):'')
  if(adFrom) data=data.filter(r=>r.date_ad&&r.date_ad>=adFrom)
  if(adTo)   data=data.filter(r=>r.date_ad&&r.date_ad<=adTo)
  if(period&&period!=='all'){
    const today=new Date(),start=new Date()
    if(period==='1d') start.setDate(today.getDate()-1)
    else if(period==='1w') start.setDate(today.getDate()-7)
    else if(period==='1m') start.setMonth(today.getMonth()-1)
    else if(period==='1y') start.setFullYear(today.getFullYear()-1)
    else if(period==='5y') start.setFullYear(today.getFullYear()-5)
    const sf=start.toISOString().split('T')[0],tf=today.toISOString().split('T')[0]
    data=data.filter(r=>r.date_ad&&r.date_ad>=sf&&r.date_ad<=tf)
  }
  return data
}

// ── Formatting ─────────────────────────────────────────────────────────────
export const STATUS_COLORS={
  pending:'badge-yellow',completed:'badge-green',approved:'badge-green',
  processing:'badge-blue',sent:'badge-green',draft:'badge-gray',
  returned:'badge-red','returned for correction':'badge-red',
  active:'badge-green',suspended:'badge-red',
  admin:'badge-dark',superadmin:'badge-dark',user:'badge-blue',
  'decision required':'badge-red','forwarded':'badge-blue','pending review':'badge-yellow',
}
export const getStatusClass=s=>STATUS_COLORS[(s||'').toLowerCase()]||'badge-gray'
