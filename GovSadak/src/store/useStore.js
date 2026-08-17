import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { adToBs } from '../utils/helpers'

// ── Government-appropriate icons only ───────────────────────────────────────
export const GOV_ICONS = [
  'FileText','Folder','FolderOpen','BookOpen','Book','Clipboard','ClipboardList',
  'ClipboardCheck','Archive','Database','Layers','Layout','LayoutList','LayoutDashboard',
  'Table','Table2','Sheet','File','Files','FilePlus','FileCheck','FileSearch',
  'Mail','MailOpen','Inbox','Send','SendHorizontal','MessageSquare','MessageCircle',
  'Stamp','Pen','PenLine','Edit','Edit2','Edit3','AlignLeft','AlignJustify',
  'Building','Building2','Landmark','Flag','Shield','ShieldCheck',
  'Users','User','UserCheck','UserPlus','UsersRound',
  'BarChart','BarChart2','BarChart3','PieChart','TrendingUp','TrendingDown','Activity',
  'Calendar','CalendarDays','CalendarCheck','CalendarRange','Clock','Timer',
  'Search','Filter','SlidersHorizontal','Settings','Settings2','Cog',
  'CheckCircle','CheckSquare','Circle','Square','AlertCircle','Info','Bell',
  'List','ListChecks','ListOrdered','Grid','LayoutGrid',
  'Download','Upload','Printer','Share2','Link','ExternalLink',
  'Lock','Unlock','Key','Eye','EyeOff','Globe','Map','MapPin',
  'Home','ChevronRight','ChevronDown','ArrowRight','Star','Bookmark','Tag',
]

// ── Seed rows ────────────────────────────────────────────────────────────────
const d=(ago=0)=>{ const x=new Date(); x.setDate(x.getDate()-ago); return x.toISOString().split('T')[0] }
const t=(h,m,ap)=>`${h}:${m} ${ap}`

const makeDartaRows=()=>[
  {id:1,sn:1,date_ad:d(0),date_bs:'2081/04/21',time:t('10','30','AM'),pmes_no:'82P-1',project_reg_no:'318',building_reg_no:'M-101',branch_chalani_no:'D-001',applicant:'Sakhuwa-MEH-SSMSGL JV, Lalitpur',subject:'Power of attorney',remarks:'निर्णय गर (Decision required)',addedBy:'admin'},
  {id:2,sn:2,date_ad:d(2),date_bs:'2081/04/23',time:t('2','15','PM'),pmes_no:'82P-2',project_reg_no:'322',building_reg_no:'M-102',branch_chalani_no:'D-002',applicant:'CARD CONSULT PVT. LTD',subject:'Submission of Final Report (Package 33701123/081/82DR-02)',remarks:'आवश्यक कार्यको लागि पठाइएको सम्बन्धमा',addedBy:'admin'},
  {id:3,sn:3,date_ad:d(5),date_bs:'2081/04/08',time:t('11','00','AM'),pmes_no:'82P-3',project_reg_no:'330',building_reg_no:'M-103',branch_chalani_no:'D-003',applicant:'UNEC-ITECHO-CGL-JV',subject:'Submission of Final Report (Package 33701123/081/82DR-07)',remarks:'Pending review',addedBy:'ram.bahadur'},
  {id:4,sn:4,date_ad:d(10),date_bs:'2081/05/01',time:t('9','45','AM'),pmes_no:'82P-4',project_reg_no:'335',building_reg_no:'M-104',branch_chalani_no:'D-004',applicant:'श्री श्रीमान उपसचिव, यातायात मन्त्रालय',subject:'Submission of Final Report (Contract ID 33701123/081/82 DRP-03)',remarks:'Approved',addedBy:'admin'},
  {id:5,sn:5,date_ad:d(15),date_bs:'2081/05/05',time:t('3','30','PM'),pmes_no:'82P-5',project_reg_no:'340',building_reg_no:'M-105',branch_chalani_no:'D-005',applicant:'Nepal Infrastructure Development Co.',subject:'Request for project approval',remarks:'Returned for correction',addedBy:'ram.bahadur'},
]

const makeChithiRows=()=>[
  {id:1,sn:1,date_ad:d(0),date_bs:'2080/01/05',time:t('10','00','AM'),chalani_no:'LR-001',letter_no:'L-1001',letter_date_ad:d(1),letter_date_bs:'2080/01/04',addedBy:'admin'},
  {id:2,sn:2,date_ad:d(2),date_bs:'2080/01/07',time:t('2','00','PM'),chalani_no:'LR-002',letter_no:'L-1002',letter_date_ad:d(3),letter_date_bs:'2080/01/06',addedBy:'ram.bahadur'},
  {id:3,sn:3,date_ad:d(5),date_bs:'2080/01/10',time:t('11','30','AM'),chalani_no:'LR-003',letter_no:'L-1003',letter_date_ad:d(6),letter_date_bs:'2080/01/09',addedBy:'admin'},
  {id:4,sn:4,date_ad:d(8),date_bs:'2080/01/12',time:t('4','00','PM'),chalani_no:'LR-004',letter_no:'L-1004',letter_date_ad:d(9),letter_date_bs:'2080/01/11',addedBy:'admin'},
  {id:5,sn:5,date_ad:d(12),date_bs:'2080/01/15',time:t('9','00','AM'),chalani_no:'LR-005',letter_no:'L-1005',letter_date_ad:d(13),letter_date_bs:'2080/01/14',addedBy:'ram.bahadur'},
]

const makeChalaniRows=()=>[
  {id:1,sn:1,date_ad:d(0),date_bs:'2081/04/21',time:t('10','00','AM'),subject:'Request for project approval',officer_name:'Ram Prasad Sharma',signature:'RPS',remarks:'निर्णय गर (Decision required)',addedBy:'admin'},
  {id:2,sn:2,date_ad:d(3),date_bs:'2081/04/18',time:t('2','30','PM'),subject:'Submission of financial report',officer_name:'Sita Devi Koirala',signature:'SDK',remarks:'आवश्यक कार्यको लागि पठाइएको सम्बन्धमा',addedBy:'ram.bahadur'},
  {id:3,sn:3,date_ad:d(6),date_bs:'2081/04/15',time:t('11','15','AM'),subject:'Power of attorney',officer_name:'Bishnu Raj Thapa',signature:'BRT',remarks:'Pending review',addedBy:'admin'},
  {id:4,sn:4,date_ad:d(10),date_bs:'2081/04/11',time:t('3','00','PM'),subject:'Infrastructure progress update',officer_name:'Anil Kumar Shrestha',signature:'AKS',remarks:'Approved',addedBy:'admin'},
  {id:5,sn:5,date_ad:d(14),date_bs:'2081/04/07',time:t('9','30','AM'),subject:'Invitation to stakeholder meeting',officer_name:'Maya Gurung',signature:'MG',remarks:'Returned for correction',addedBy:'ram.bahadur'},
]

// ── Table & Section definitions ──────────────────────────────────────────────
export const SEED_TABLES = [
  {
    id:'t_darta', name:'Darta', nameNe:'दर्ता', icon:'ClipboardList',
    visible:true, section:'s_darta',
    fields:['sn','date_ad','date_bs','time','pmes_no','project_reg_no','building_reg_no','branch_chalani_no','applicant','subject','remarks'],
    fieldLabels:{sn:'S.N.',date_ad:'मिति (AD)',date_bs:'मिति (BS)',time:'Time',pmes_no:'PMES दर्ता नं',project_reg_no:'योजनाको दर्ता नं',building_reg_no:'महल दर्ता नं',branch_chalani_no:'शाखा पत्रको चलानी नं',applicant:'निवेदक/संस्थाको नाम',subject:'विषय',remarks:'तोक/कैफियत'},
  },
  {
    id:'t_chithi', name:'Chithi Parji', nameNe:'चिठी पर्जी', icon:'MailOpen',
    visible:true, section:'s_chithi',
    fields:['sn','date_ad','date_bs','time','chalani_no','letter_no','letter_date_ad','letter_date_bs'],
    fieldLabels:{sn:'S.N.',date_ad:'मिति (AD)',date_bs:'मिति (BS)',time:'Time',chalani_no:'चलानी नम्बर',letter_no:'पत्र संख्या',letter_date_ad:'पत्रको मिति (AD)',letter_date_bs:'पत्रको मिति (BS)'},
  },
  {
    id:'t_chalani', name:'Chalani Kitab', nameNe:'चलानी किताब', icon:'BookOpen',
    visible:true, section:'s_chalani',
    fields:['sn','date_ad','date_bs','time','subject','officer_name','signature','remarks'],
    fieldLabels:{sn:'S.N.',date_ad:'मिति (AD)',date_bs:'मिति (BS)',time:'Time',subject:'विषय',officer_name:'पत्र चलान गर्ने अधिकृतको नाम',signature:'हस्ताक्षर',remarks:'कैफियत'},
  },
]

export const SEED_SECTIONS = [
  {id:'s_darta',  label:'Darta',        labelNe:'दर्ता',        icon:'ClipboardList', visible:true, order:1},
  {id:'s_chithi', label:'Chithi Parji', labelNe:'चिठी पर्जी',  icon:'MailOpen',      visible:true, order:2},
  {id:'s_chalani',label:'Chalani Kitab',labelNe:'चलानी किताब', icon:'BookOpen',      visible:true, order:3},
]

const SEED_USERS=[
  {id:1,name:'Super Admin',username:'superadmin',email:'admin@gov.np',password:'Admin@123',role:'superadmin',status:'active',avatar:null,department:'IT',phone:'9800000001',createdAt:'2024-01-01',confirmedAt:'2024-01-01'},
  {id:2,name:'Ram Bahadur',username:'ram.bahadur',email:'ram@gov.np',password:'User@123',role:'user',status:'active',avatar:null,department:'Records',phone:'9800000002',createdAt:'2024-02-01',confirmedAt:'2024-02-02'},
  {id:3,name:'Sita Devi',username:'sita.devi',email:'sita@gov.np',password:'User@123',role:'user',status:'pending',avatar:null,department:'Planning',phone:'9800000003',createdAt:'2024-03-01',confirmedAt:null},
  {id:4,name:'Hari Prasad',username:'hari.prasad',email:'hari@gov.np',password:'Admin@123',role:'admin',status:'active',avatar:null,department:'Registry',phone:'9800000004',createdAt:'2024-01-15',confirmedAt:'2024-01-16'},
]

const genMonthly=()=>Array.from({length:12},(_,i)=>({
  month:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i],
  monthNe:['बैशाख','जेठ','असार','श्रावण','भाद्र','आश्विन','कार्तिक','मंसिर','पुष','माघ','फागुन','चैत'][i],
  year:2024,
  darta: Math.floor(12+Math.random()*30),
  chithi:Math.floor(8+Math.random()*20),
  chalani:Math.floor(10+Math.random()*25),
}))
const genYearly=()=>Array.from({length:6},(_,i)=>({
  year:2019+i, yearNe:String(2076+i),
  darta:Math.floor(120+Math.random()*200),
  chithi:Math.floor(80+Math.random()*150),
  chalani:Math.floor(100+Math.random()*180),
}))

export const useStore = create(persist((set,get)=>({
  // ── Auth ──
  currentUser:null, users:SEED_USERS, pendingRegistrations:[],
  login:(cred,pw)=>{
    const u=get().users.find(u=>(u.email===cred||u.username===cred)&&u.password===pw)
    if(!u) return{ok:false,msg:'Invalid credentials'}
    if(u.status==='pending') return{ok:false,msg:'Account pending admin approval'}
    if(u.status==='suspended') return{ok:false,msg:'Account suspended'}
    set({currentUser:u}); return{ok:true,user:u}
  },
  logout:()=>set({currentUser:null}),
  register:(data)=>{
    const users=get().users
    if(users.find(u=>u.email===data.email)) return{ok:false,msg:'Email already registered'}
    if(users.find(u=>u.username===data.username)) return{ok:false,msg:'Username taken'}
    const nu={...data,id:Date.now(),role:'user',status:'pending',avatar:null,createdAt:new Date().toISOString(),confirmedAt:null}
    set(s=>({users:[...s.users,nu],pendingRegistrations:[...s.pendingRegistrations,nu.id]}))
    return{ok:true}
  },
  confirmUser:(id)=>set(s=>({users:s.users.map(u=>u.id===id?{...u,status:'active',confirmedAt:new Date().toISOString()}:u),pendingRegistrations:s.pendingRegistrations.filter(x=>x!==id)})),
  addAdmin:(data)=>{const nu={...data,id:Date.now(),role:'admin',status:'active',createdAt:new Date().toISOString(),confirmedAt:new Date().toISOString()};set(s=>({users:[...s.users,nu]}));return{ok:true}},
  updateUser:(id,data)=>set(s=>({users:s.users.map(u=>u.id===id?{...u,...data}:u)})),
  deleteUser:(id)=>set(s=>({users:s.users.filter(u=>u.id!==id)})),
  updateCurrentUser:(data)=>set(s=>({currentUser:{...s.currentUser,...data},users:s.users.map(u=>u.id===s.currentUser?.id?{...u,...data}:u)})),

  // ── Config ──
  appName:'GovSadak',appNameNe:'सरकारी सडक',logoUrl:null,flagUrl:null,
  maintenanceMode:false,show404:false,lang:'ne',dateMode:'BS',darkMode:false,
  updateConfig:(data)=>set(data),
  toggleDark:()=>set(s=>({darkMode:!s.darkMode})),
  setLang:(l)=>set({lang:l}),
  setDateMode:(m)=>set({dateMode:m}),

  // ── Sections ──
  sections:SEED_SECTIONS,
  addSection:(sec)=>set(s=>({sections:[...s.sections,{...sec,id:`s_${Date.now()}`,order:s.sections.length+1}]})),
  updateSection:(id,data)=>set(s=>({sections:s.sections.map(x=>x.id===id?{...x,...data}:x)})),
  deleteSection:(id)=>set(s=>({sections:s.sections.filter(x=>x.id!==id)})),
  toggleSection:(id)=>set(s=>({sections:s.sections.map(x=>x.id===id?{...x,visible:!x.visible}:x)})),
  reorderSections:(ordered)=>set({sections:ordered}),

  // ── Tables ──
  tables:SEED_TABLES,
  tableData:{t_darta:makeDartaRows(),t_chithi:makeChithiRows(),t_chalani:makeChalaniRows()},
  addTable:(table)=>{const id=`t_${Date.now()}`;set(s=>({tables:[...s.tables,{...table,id}],tableData:{...s.tableData,[id]:[]}}))},
  updateTable:(id,data)=>set(s=>({tables:s.tables.map(t=>t.id===id?{...t,...data}:t)})),
  deleteTable:(id)=>set(s=>{const{[id]:_,...rest}=s.tableData;return{tables:s.tables.filter(t=>t.id!==id),tableData:rest}}),
  addRow:(tableId,row)=>set(s=>{
    const existing=s.tableData[tableId]||[]
    const nr={...row,id:Date.now(),sn:existing.length+1,enteredAt:new Date().toISOString()}
    return{tableData:{...s.tableData,[tableId]:[...existing,nr]}}
  }),
  updateRow:(tableId,rowId,data)=>set(s=>({tableData:{...s.tableData,[tableId]:s.tableData[tableId].map(r=>r.id===rowId?{...r,...data}:r)}})),
  deleteRow:(tableId,rowId)=>set(s=>({tableData:{...s.tableData,[tableId]:s.tableData[tableId].filter(r=>r.id!==rowId)}})),

  // ── Analytics ──
  monthlyData:genMonthly(), yearlyData:genYearly(),
}),{
  name:'govsadak-v1',
  partialize:s=>({
    currentUser:s.currentUser,users:s.users,pendingRegistrations:s.pendingRegistrations,
    appName:s.appName,appNameNe:s.appNameNe,logoUrl:s.logoUrl,flagUrl:s.flagUrl,
    maintenanceMode:s.maintenanceMode,show404:s.show404,lang:s.lang,dateMode:s.dateMode,darkMode:s.darkMode,
    tables:s.tables,sections:s.sections,tableData:s.tableData,
  })
}))
