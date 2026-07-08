import { useState, useMemo } from "react";
import { SATORI_LOGO } from "./logo.js";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


const SATORI_THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap');

/* Design framework · Satori / TestDynamics brand token layer */
.satori-quote-tool {
  --font-sans: "Geist", system-ui, -apple-system, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;

  --color-background-primary:   #ffffff;
  --color-background-secondary: #f3f0ea;
  --color-background-tertiary:  #faf9f5;
  --color-background-accent:    #6a48f5;
  --color-background-info:      rgba(106, 72, 245, 0.08);
  --color-background-success:   rgba(31, 138, 91, 0.10);

  --color-border-primary:   #6a48f5;
  --color-border-secondary: rgba(14, 10, 28, 0.18);
  --color-border-tertiary:  rgba(14, 10, 28, 0.10);
  --color-border-info:      rgba(106, 72, 245, 0.30);

  --color-text-primary:   #0e0a1c;
  --color-text-secondary: rgba(14, 10, 28, 0.56);
  --color-text-tertiary:  rgba(14, 10, 28, 0.38);
  --color-text-info:      #6a48f5;
  --color-text-on-accent: #ffffff;
  --color-text-success:   #1f8a5b;
  --color-text-warning:   #b4690e;
  --color-text-danger:    #c0344a;

  --border-radius-md: 8px;
  --border-radius-lg: 12px;
  --shadow-card: 0 1px 2px rgba(14, 10, 28, 0.04), 0 10px 30px -18px rgba(14, 10, 28, 0.14);
}
.satori-quote-tool *, .satori-quote-tool *::before, .satori-quote-tool *::after { box-sizing: border-box; }
.satori-quote-tool input:focus, .satori-quote-tool select:focus { border-color: var(--color-border-primary) !important; }
.satori-quote-tool ::-webkit-scrollbar { width: 11px; height: 11px; }
.satori-quote-tool ::-webkit-scrollbar-thumb { background: rgba(14,10,28,0.18); border-radius: 99px; border: 3px solid #faf9f5; }
.satori-quote-tool ::-webkit-scrollbar-thumb:hover { background: rgba(14,10,28,0.30); }
`;


// ── DATA ──────────────────────────────────────────────────────────────────────

const CREDIT_CURVE = [
  [100000,1.90],[200000,1.63],[300000,1.47],[400000,1.36],[500000,1.27],
  [600000,1.20],[700000,1.14],[800000,1.09],[900000,1.04],[1000000,1.00],
  [1100000,0.96],[1200000,0.93],[1300000,0.90],[1400000,0.87],[1500000,0.84],
  [1600000,0.82],[1700000,0.79],[1800000,0.77],[1900000,0.75],[2000000,0.73],
  [2100000,0.71],[2200000,0.69],[2300000,0.67],[2400000,0.66],[2500000,0.64],
  [2600000,0.63],[2700000,0.61],[2800000,0.60],[2900000,0.58],[3000000,0.57],
  [3100000,0.56],[3200000,0.55],[3300000,0.53],[3400000,0.52],[3500000,0.51],
  [3600000,0.50],
];
function getCrPrice(n) {
  if (!n || n <= 0) return 1.90;
  if (n >= 3600000) return 0.50;
  for (let i = 0; i < CREDIT_CURVE.length - 1; i++) {
    const [q1,p1] = CREDIT_CURVE[i], [q2,p2] = CREDIT_CURVE[i+1];
    if (n >= q1 && n < q2) return p1 + (p2-p1)*(n-q1)/(q2-q1);
  }
  return 0.50;
}

// baseAmt = credits × creditPrice = Reference ceiling = 1.26 × II.
// The ceiling is NOT a sold plan. Spreadsheet "% of Infinite Insights" table:
//   Reference = 1.26 × II (ceiling only)   II = 1.0   AA3 = 0.85   AA2 = 0.70   AA1/EE = 0.60
const PLANS = [
  { id:"II",  name:"Infinite Insights™",    desc:"Unlimited use cases",  maxUC:999, mult:1/1.26         },
  { id:"AA3", name:"Adaptive Access III",   desc:"Up to 8 use cases",    maxUC:8,   mult:0.85/1.26      },
  { id:"AA2", name:"Adaptive Access II",    desc:"Up to 5 use cases",    maxUC:5,   mult:0.70/1.26      },
  { id:"AA1", name:"Adaptive Access I",     desc:"Up to 2 use cases",    maxUC:2,   mult:0.60/1.26      },
  { id:"EE",  name:"Evaluation Experience", desc:"Eval — up to 2 UCs",   maxUC:2,   mult:0.60/1.26      },
];

const MOD_PCT = { XR:0.45, CT:0.12, MR:0.07, ULS:0.28, Mammo:0.05, Other:0.03, Any:0.02 };

const USE_CASES = [
  {id:"AB-001",dom:"Abdomen",label:"Prostate lesions segmentation & biopsy planning",  mod:"MR",    cls:"Segmentation",    cr:5},
  {id:"AB-002",dom:"Abdomen",label:"Liver lesions characterization",                   mod:"MR",    cls:"Characterization", cr:5},
  {id:"AB-003",dom:"Abdomen",label:"Liver lesions characterization (CT)",              mod:"CT",    cls:"Characterization", cr:5},
  {id:"AB-004",dom:"Abdomen",label:"Ovarian cancer segmentation",                      mod:"ULS",   cls:"Segmentation",    cr:5},
  {id:"AB-006",dom:"Abdomen",label:"GI tract analysis",                                mod:"MR",    cls:"Characterization", cr:5},
  {id:"BR-001",dom:"Breast", label:"Breast lesion detection & characterization",        mod:"Mammo", cls:"Characterization", cr:5},
  {id:"BR-002",dom:"Breast", label:"Breast lesion detection, char. & progression",     mod:"Mammo", cls:"Progression",      cr:7},
  {id:"BR-003",dom:"Breast", label:"Breast density analysis & prediction",             mod:"Mammo", cls:"Prediction",       cr:5},
  {id:"BR-004",dom:"Breast", label:"Breast lesion characterization & prediction (ULS)",mod:"ULS",   cls:"Prediction",       cr:5},
  {id:"BR-005",dom:"Breast", label:"Breast calcification detection & characterization",mod:"Mammo", cls:"Characterization", cr:5},
  {id:"CA-001",dom:"Cardio", label:"Coronary artery calcification (CAC) segmentation", mod:"CT",    cls:"Segmentation",    cr:5},
  {id:"CA-002",dom:"Cardio", label:"Pulmonary embolism (PE) identification (NCCT)",    mod:"CT",    cls:"Detection",        cr:1},
  {id:"CA-003",dom:"Cardio", label:"Aortic analysis & abnormality detection",          mod:"CT",    cls:"Measurement",      cr:5},
  {id:"CA-004",dom:"Cardio", label:"Cardiac measurement & segmentation (MR)",          mod:"MR",    cls:"Segmentation",    cr:5},
  {id:"CA-005",dom:"Cardio", label:"Cardiac measurement & segmentation (ULS)",         mod:"ULS",   cls:"Segmentation",    cr:5},
  {id:"CH-001",dom:"Chest",  label:"Lung lesion detection & characterization",         mod:"CT",    cls:"Characterization", cr:5},
  {id:"CH-002",dom:"Chest",  label:"Lung lesion detection, char. & progression",       mod:"CT",    cls:"Progression",      cr:7},
  {id:"CH-003",dom:"Chest",  label:"Chest pathologies detection",                      mod:"XR",    cls:"Detection",        cr:1},
  {id:"CH-004",dom:"Chest",  label:"Lung density / ILD / COPD / tissue analysis",     mod:"CT",    cls:"Measurement",      cr:5},
  {id:"CH-005",dom:"Chest",  label:"Tuberculosis (TB) detection",                     mod:"XR",    cls:"Detection",        cr:1},
  {id:"CH-008",dom:"Chest",  label:"Thyroid lesion detection & characterization",      mod:"ULS",   cls:"Characterization", cr:5},
  {id:"NE-001",dom:"Neuro",  label:"ICH / carotid aneurism detection",                 mod:"CT",    cls:"Detection",        cr:1},
  {id:"NE-002",dom:"Neuro",  label:"Brain LVO detection",                              mod:"CT",    cls:"Detection",        cr:1},
  {id:"NE-003",dom:"Neuro",  label:"Brain structure & abnormalities segmentation",    mod:"MR",    cls:"Segmentation",    cr:5},
  {id:"NE-004",dom:"Neuro",  label:"Brain perfusion analysis",                         mod:"MR",    cls:"Measurement",      cr:5},
  {id:"NE-005",dom:"Neuro",  label:"Brain lesion detection & characterization",        mod:"MR",    cls:"Characterization", cr:5},
  {id:"MS-001",dom:"MSK",    label:"Fracture detection",                               mod:"XR",    cls:"Detection",        cr:1},
  {id:"MS-002",dom:"MSK",    label:"Vertebral compression fracture detection",         mod:"CT",    cls:"Detection",        cr:1},
  {id:"MS-003",dom:"MSK",    label:"Cervical spine fracture detection",                mod:"CT",    cls:"Detection",        cr:1},
  {id:"MS-004",dom:"MSK",    label:"Bone mineral density analysis (DXA)",              mod:"Other", cls:"Measurement",      cr:5},
  {id:"MS-005",dom:"MSK",    label:"Bone mineral density analysis (CT)",               mod:"CT",    cls:"Measurement",      cr:5},
  {id:"MS-006",dom:"MSK",    label:"Rib & spine labeling / measurement",               mod:"XR",    cls:"Measurement",      cr:5},
  {id:"MS-007",dom:"MSK",    label:"Rib & spine analysis (MR)",                        mod:"MR",    cls:"Measurement",      cr:5},
  {id:"GE-001",dom:"General",label:"Additional AI models within license period",       mod:"Any",   cls:"Expansion",        cr:1},
  {id:"GE-002",dom:"General",label:"Precision drift (QC)",                             mod:"Any",   cls:"Validation",       cr:1},
];

const DOMAINS = ["All", ...new Set(USE_CASES.map(u => u.dom))];

const CLS_CLR = {
  Detection:"#1f8a5b", Segmentation:"#2a6fdb", Characterization:"#6a48f5",
  Measurement:"#b4690e", Progression:"#c0344a", Prediction:"#b83280",
  Expansion:"#6b6677", Validation:"#6b6677",
};

const $c = n => new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n);
const $n = n => new Intl.NumberFormat("en-US",{maximumFractionDigits:0}).format(n);
const pv = s => parseFloat(String(s||"").replace(/,/g,"")) || 0;

// ── STYLES ────────────────────────────────────────────────────────────────────

const s = {
  wrap:{display:"flex",flexDirection:"column",height:"100vh",fontFamily:"var(--font-sans)",fontSize:13,background:"var(--color-background-tertiary)",color:"var(--color-text-primary)"},
  tabs:{display:"flex",borderBottom:"0.5px solid var(--color-border-tertiary)",background:"var(--color-background-primary)",padding:"0 12px",gap:2},
  tab:a=>({padding:"10px 14px",background:"none",border:"none",borderBottom:a?"2px solid var(--color-text-primary)":"2px solid transparent",cursor:"pointer",fontSize:12,fontWeight:a?500:400,color:a?"var(--color-text-primary)":"var(--color-text-secondary)",transition:"color 0.1s",whiteSpace:"nowrap"}),
  main:{flex:1,overflow:"auto",padding:"14px"},
  card:{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:"var(--border-radius-lg)",padding:"16px",marginBottom:10,boxShadow:"var(--shadow-card)"},
  row:{display:"flex",gap:10,marginBottom:10},
  lbl:{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",marginBottom:3,display:"block",textTransform:"uppercase",letterSpacing:0.5},
  inp:{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-secondary)",borderRadius:"var(--border-radius-md)",padding:"6px 9px",color:"var(--color-text-primary)",fontSize:13,width:"100%",outline:"none",boxSizing:"border-box"},
  tbl:{width:"100%",borderCollapse:"collapse"},
  th:{padding:"5px 10px",textAlign:"left",fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",borderBottom:"0.5px solid var(--color-border-tertiary)",textTransform:"uppercase",letterSpacing:0.5,whiteSpace:"nowrap"},
  thR:{padding:"5px 10px",textAlign:"right",fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",borderBottom:"0.5px solid var(--color-border-tertiary)",whiteSpace:"nowrap"},
  td:{padding:"6px 10px",borderBottom:"0.5px solid var(--color-border-tertiary)",color:"var(--color-text-primary)",verticalAlign:"middle"},
  tdR:{padding:"6px 10px",borderBottom:"0.5px solid var(--color-border-tertiary)",textAlign:"right",fontFamily:"var(--font-mono)",fontSize:12,color:"var(--color-text-primary)",verticalAlign:"middle"},
  tag:c=>({display:"inline-block",padding:"1px 5px",borderRadius:3,fontSize:10,fontWeight:500,background:c+"1a",color:c,border:`0.5px solid ${c}50`}),
  btn:{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-secondary)",borderRadius:"var(--border-radius-md)",padding:"6px 13px",cursor:"pointer",fontSize:12,color:"var(--color-text-primary)",whiteSpace:"nowrap"},
  btnP:{background:"var(--color-background-accent)",border:"1px solid var(--color-background-accent)",borderRadius:"var(--border-radius-md)",padding:"7px 15px",cursor:"pointer",fontSize:12,color:"var(--color-text-on-accent)",fontWeight:600,letterSpacing:0.1,boxShadow:"0 1px 2px rgba(106,72,245,0.25)",whiteSpace:"nowrap"},
  bar:{borderTop:"0.5px solid var(--color-border-tertiary)",background:"var(--color-background-primary)",padding:"9px 14px",display:"flex",alignItems:"center",gap:20,flexWrap:"wrap"},
  mLbl:{fontSize:10,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5,fontWeight:500,display:"block",whiteSpace:"nowrap"},
  mVal:{fontSize:15,fontWeight:500,fontFamily:"var(--font-mono)",color:"var(--color-text-primary)",whiteSpace:"nowrap"},
  miniInp:{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-secondary)",borderRadius:4,padding:"3px 7px",fontSize:12,fontFamily:"var(--font-mono)",textAlign:"right",outline:"none",color:"var(--color-text-primary)",width:90},
  planBtn:a=>({padding:"9px 12px",borderRadius:"var(--border-radius-md)",border:a?"1.5px solid var(--color-border-primary)":"0.5px solid var(--color-border-tertiary)",background:a?"var(--color-background-secondary)":"var(--color-background-primary)",cursor:"pointer",textAlign:"left",width:"100%",marginBottom:5,transition:"border 0.1s"}),
  sep:{width:1,height:28,background:"var(--color-border-tertiary)"},
  brand:{display:"flex",alignItems:"center",gap:14,padding:"11px 16px",background:"var(--color-background-primary)",borderBottom:"0.5px solid var(--color-border-tertiary)"},
  brandDiv:{width:1,height:18,background:"var(--color-border-secondary)"},
  brandTitle:{fontSize:13,fontWeight:600,letterSpacing:-0.01,color:"var(--color-text-primary)"},
};

// ── APP ───────────────────────────────────────────────────────────────────────

export default function QuoteTool() {
  const [tab, setTab] = useState(0);
  const [cName, setCName] = useState("");
  const [cVol, setCVol] = useState("");
  const [cGrowth, setCGrowth] = useState("3");
  const [modOv, setModOv] = useState({});
  const [sel, setSel] = useState({});
  const [srch, setSrch] = useState("");
  const [domF, setDomF] = useState("All");
  const [plan, setPlan] = useState("II");
  const [planOv, setPlanOv] = useState({});
  const [feeOn, setFeeOn] = useState({pfee:true, impl:true, afee:true});
  const [discs, setDiscs] = useState([
    {id:1,lbl:"Q1 2026 discount",rate:"15",on:true},
    {id:2,lbl:"First year discount",rate:"10",on:true},
  ]);
  const [dlbl, setDlbl] = useState("");
  const [drate, setDrate] = useState("");
  const [copied, setCopied] = useState(false);

  // ── Derived ───────────────────────────────────────────────────────────────
  const effVol = Math.round(pv(cVol) * (1 + pv(cGrowth)/100));

  const modVols = useMemo(() => {
    const r = {};
    for (const m in MOD_PCT)
      r[m] = modOv[m] !== undefined ? pv(modOv[m]) : Math.round(effVol * MOD_PCT[m]);
    return r;
  }, [effVol, modOv]);

  const ucRows = useMemo(() => Object.keys(sel).map(id => {
    const uc = USE_CASES.find(u => u.id === id);
    const auto = Math.round((modVols[uc.mod] || 0) * 0.81);
    const vol = sel[id].v !== "" ? pv(sel[id].v) : auto;
    return { ...uc, auto, vol, totCr: vol * uc.cr };
  }), [sel, modVols]);

  const totCr = ucRows.reduce((s,r) => s + r.totCr, 0);
  const crPr = getCrPrice(totCr);
  const nApps = Object.keys(sel).length;
  const curPlan = PLANS.find(p => p.id === plan);
  const planAutoAmt = p => Math.round(totCr * crPr * p.mult / 1000) * 1000;
  const planAmt = planOv[plan] ? pv(planOv[plan]) : planAutoAmt(curPlan);

  const pfeeAuto = effVol > 50000 ? 0 : 35000;
  const implAuto = effVol > 50000 ? 0 : 10000;
  const afeeAuto = nApps === 0 ? 0 : nApps * ((effVol/nApps) > 15000 ? 0 : 3000);
  const pfee = feeOn.pfee ? pfeeAuto : 0;
  const impl = feeOn.impl ? implAuto : 0;
  const afee = feeOn.afee ? afeeAuto : 0;
  const compTotal = pfee + impl + afee;

  const dLines = useMemo(() => discs.filter(d=>d.on).map(d => ({
    ...d, amt: Math.round(planAmt * pv(d.rate) / 100)
  })), [discs, planAmt]);

  const afterDisc = planAmt - dLines.reduce((s,d) => s + d.amt, 0);
  const grand = afterDisc + compTotal;

  const filtUCs = useMemo(() => USE_CASES.filter(u => {
    if (domF !== "All" && u.dom !== domF) return false;
    if (srch && !u.label.toLowerCase().includes(srch.toLowerCase()) && !u.id.toLowerCase().includes(srch.toLowerCase())) return false;
    return true;
  }), [domF, srch]);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const toggle = id => setSel(p => {
    if (p[id]) { const n={...p}; delete n[id]; return n; }
    return {...p, [id]:{v:""}};
  });
  const setV = (id, v) => setSel(p => ({...p, [id]:{v}}));
  const addDisc = () => {
    if (!dlbl || !drate) return;
    setDiscs(p => [...p, {id:Date.now(),lbl:dlbl,rate:drate,on:true}]);
    setDlbl(""); setDrate("");
  };
  const copyQuote = () => {
    const txt = buildQuote();
    navigator.clipboard?.writeText(txt).then(() => { setCopied(true); setTimeout(()=>setCopied(false),2000); });
  };

  const buildQuote = () => [
    `Customer: ${cName || "—"}`,
    `Annual volume: ${$n(effVol)} studies`,
    "",
    "USE CASES",
    ...ucRows.map(r => `  ${r.id.padEnd(7)} ${r.label.padEnd(52)} ${$n(r.vol).padStart(8)} × ${r.cr} cr = ${$n(r.totCr).padStart(9)} credits`),
    "",
    `Total Satori Credits: ${$n(totCr)}`,
    `Credit price:         $${crPr.toFixed(4)}/credit`,
    "",
    "PRICING",
    `  ${curPlan.name.padEnd(28)} ${$c(planAmt)}`,
    ...dLines.map(d => `  ${(d.lbl+" ("+d.rate+"%)").padEnd(28)} -${$c(d.amt)}`),
    `  ${"After discounts".padEnd(28)} ${$c(afterDisc)}`,
    ...(compTotal > 0 ? [`  ${"Components".padEnd(28)} ${$c(compTotal)}`] : []),
    "",
    `  TOTAL (annual)${" ".repeat(14)} ${$c(grand)}`,
    "",
    "LINE ITEMS FOR QUOTE",
    "  CAT#     Input/Output Class        Use Case                                           Cr/study   Annual vol   Satori Credits",
    ...ucRows.map(r => `  ${r.id.padEnd(8)} ${(r.mod+" / "+r.cls).padEnd(26)} ${r.label.padEnd(50)} ${String(r.cr).padStart(4)}    ${$n(r.vol).padStart(9)}    ${$n(r.totCr).padStart(13)}`),
  ].join("\n");

  const exportPDF = () => {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const M = 40, HEAD_H = 62, FOOT_H = 46;
    const custName = cName || "Customer";
    const brandClr = [214, 51, 108], inkClr = [14, 10, 28], dimClr = [110, 105, 125], lineClr = [225, 222, 232];

    const drawHeader = () => {
      doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(...inkClr);
      doc.text(`Satori Platform at ${custName}`, M, 30);
      doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...dimClr);
      doc.text("Deployment Proposal", M, 44);
      doc.setFillColor(...brandClr);
      doc.roundedRect(pageW - M - 88, 20, 12, 12, 2, 2, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(...inkClr);
      doc.text("TestDynamics", pageW - M - 70, 30);
      doc.setDrawColor(...lineClr);
      doc.line(M, HEAD_H - 8, pageW - M, HEAD_H - 8);
    };

    const drawFooter = (pageNum, pageCount) => {
      doc.setDrawColor(...lineClr);
      doc.line(M, pageH - FOOT_H + 10, pageW - M, pageH - FOOT_H + 10);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(...dimClr);
      doc.text("© TestDynamics · Confidential & proprietary — not for reproduction or distribution without written permission.", M, pageH - FOOT_H + 24);
      doc.text(`Page ${pageNum} of ${pageCount}`, pageW - M, pageH - FOOT_H + 24, { align: "right" });
    };

    drawHeader();

    let y = HEAD_H + 16;
    doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(...inkClr);
    const introLines = doc.splitTextToSize(
      `This proposal is issued by TestDynamics Holdings Inc. ("TestDynamics") for ${custName} ("Customer") for use of the Satori Platform, and outlines the pricing and terms below.`,
      pageW - 2 * M
    );
    doc.text(introLines, M, y);
    y += introLines.length * 12 + 14;

    doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text("[1] Terms", M, y);
    y += 16;

    const feeStatus = (on, auto) => !on ? "Excluded" : auto === 0 ? "Waived" : null;
    const rows = [
      ["Platform fee", "Annual software license for platform use. Waived for annual volumes above 50,000 studies.", feeStatus(feeOn.pfee, pfeeAuto) || $c(pfee)],
      ["Implementation", "Platform installation & configuration by TestDynamics Customer Success (TDCS), up to 20 hours. Waived for annual volumes above 50,000 studies.", feeStatus(feeOn.impl, implAuto) || $c(impl)],
      [`Application onboarding ×${nApps}`, "$3,000 per application, waived if annual volume exceeds 15,000 studies per application.", feeStatus(feeOn.afee, afeeAuto) || $c(afee)],
      ["User training", "Remote platform and application training for physicians.", "Included"],
      ["Annual usage", `${curPlan.name} — ${curPlan.desc}. Committed volume: ${$n(effVol)} studies annually.`, totCr > 0 ? $c(planAmt) : "—"],
      ["Customer support", "TDCS support, per Master Service Agreement, including periodic software updates.", "Included"],
      ["Professional services", "Customization, additional training, support, and travel.", "Per TD's price list"],
    ];

    const summaryRows = [
      [{ content: "Subtotal (annual)", colSpan: 2, styles: { halign: "right", fontStyle: "bold" } }, { content: $c(planAmt), styles: { fontStyle: "bold" } }],
      ...dLines.map(d => [{ content: `${d.lbl} (${d.rate}%)`, colSpan: 2, styles: { halign: "right" } }, { content: `-${$c(d.amt)}` }]),
      [{ content: "After discounts", colSpan: 2, styles: { halign: "right" } }, { content: $c(afterDisc) }],
      ...(compTotal > 0 ? [[{ content: "Components", colSpan: 2, styles: { halign: "right" } }, { content: $c(compTotal) }]] : []),
      [{ content: "Total (annual)", colSpan: 2, styles: { halign: "right", fontStyle: "bold", fontSize: 10 } }, { content: $c(grand), styles: { fontStyle: "bold", fontSize: 10 } }],
    ];

    autoTable(doc, {
      startY: y,
      margin: { left: M, right: M, top: HEAD_H + 10, bottom: FOOT_H + 10 },
      head: [["Component", "Description", "Pricing (annual)"]],
      body: [...rows, ...summaryRows],
      theme: "grid",
      styles: { font: "helvetica", fontSize: 8.5, textColor: inkClr, lineColor: lineClr, lineWidth: 0.5, cellPadding: 5 },
      headStyles: { fillColor: [243, 240, 234], textColor: inkClr, fontStyle: "bold" },
      columnStyles: { 0: { cellWidth: 100 }, 1: { cellWidth: "auto" }, 2: { cellWidth: 90, halign: "right" } },
      didDrawPage: drawHeader,
    });

    y = doc.lastAutoTable.finalY + 24;

    const ensureSpace = h => {
      if (y + h > pageH - FOOT_H) {
        doc.addPage();
        drawHeader();
        y = HEAD_H + 24;
      }
    };

    ensureSpace(14);
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(...inkClr);
    doc.text("Notes", M, y);
    y += 14;

    const validUntil = new Date(Date.now() + 30 * 24 * 3600 * 1000).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    const accessNote = plan === "II"
      ? `Under the Infinite Insights™ plan, the Customer is granted access to all AI-enabled clinical use cases available on the Platform for the duration of the license term, including current and future FDA-cleared AI models, without any per-use case or per-module fees.`
      : `Under the ${curPlan.name} plan, the Customer is granted access to up to ${curPlan.maxUC} AI-enabled clinical use case(s) on the Platform for the duration of the license term.`;

    const notes = [
      `This proposal is valid until ${validUntil}.`,
      `Pricing is based on a committed annual imaging volume of ${$n(effVol)} studies. If actual volume exceeds the committed volume in a contract year, such excess shall be invoiced at the applicable prorated rate; volume growth of 5% or less per year shall not be considered excess volume.`,
      `All invoices are due within 45 days of the invoice date.`,
      accessNote,
      `Technical support is provided during regular business hours: Monday–Friday, 9am–8pm EST. Support outside business hours is billed hourly at $100–$250 based on the resource required.`,
      `Customer agrees to provide timely, reasonable support for requirements identified by TestDynamics during deployment, updates, and upgrades, including IT and clinical personnel availability.`,
      `Products and services provided under this proposal are intended solely to assist healthcare professionals in their decision-making. The Satori Platform is not a medical device and does not provide medical diagnoses or treatment recommendations.`,
      `Customer may revoke acceptance of the software within ninety (90) days of the proposal acceptance date by providing written notice to orders@testdynamics.net.`,
      `This proposal, including all associated documents, is confidential and intended solely for the recipient. It may not be disclosed, copied, distributed, or used for any purpose other than evaluating the proposal without prior written consent from TestDynamics.`,
    ];

    doc.setFont("helvetica", "normal"); doc.setFontSize(8);
    notes.forEach((n, i) => {
      const lines = doc.splitTextToSize(`${i + 1}. ${n}`, pageW - 2 * M);
      ensureSpace(lines.length * 10 + 4);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...inkClr);
      doc.text(lines, M, y);
      y += lines.length * 10 + 4;
    });

    ensureSpace(90);
    y += 16;
    const colW = (pageW - 2 * M - 30) / 2;
    const sigTop = y;
    [["TestDynamics Holdings Inc.", 0], [custName, 1]].forEach(([label, i]) => {
      const x = M + i * (colW + 30);
      doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...inkClr);
      doc.text(label, x, sigTop);
      doc.setDrawColor(...inkClr);
      doc.line(x, sigTop + 34, x + colW, sigTop + 34);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(...dimClr);
      doc.text("Signature", x, sigTop + 44);
      doc.line(x, sigTop + 66, x + colW, sigTop + 66);
      doc.text("Date", x, sigTop + 76);
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let p = 1; p <= pageCount; p++) { doc.setPage(p); drawFooter(p, pageCount); }

    doc.save(`Satori-Quote-${custName.replace(/[^a-z0-9]+/gi, "-")}-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  const TABS = ["1 · Customer", "2 · Modality", "3 · Use Cases", "4 · Quote"];

  return (
    <div className="satori-quote-tool" style={s.wrap}>
      <style>{SATORI_THEME_CSS}</style>

      {/* ── Brand bar ─────────────────────────────────── */}
      <div style={s.brand}>
        <img src={SATORI_LOGO} alt="Satori" style={{height:22,display:"block"}} />
        <span style={s.brandDiv} />
        <span style={s.brandTitle}>Quote Builder</span>
        <span style={{marginLeft:"auto",fontSize:11,fontFamily:"var(--font-mono)",color:"var(--color-text-tertiary)",letterSpacing:0.3}}>Amalgamated Intelligence™</span>
      </div>

      {/* ── Header tabs ─────────────────────────────────── */}
      <div style={s.tabs}>
        {TABS.map((t,i) => (
          <button key={i} style={s.tab(tab===i)} onClick={()=>setTab(i)}>{t}</button>
        ))}
        {cName && <span style={{marginLeft:"auto",alignSelf:"center",fontSize:12,color:"var(--color-text-secondary)"}}>{cName}</span>}
      </div>

      {/* ── Main ────────────────────────────────────────── */}
      <div style={s.main}>

        {/* TAB 0 — Customer ─────────────────────────────── */}
        {tab===0 && (
          <div>
            <div style={s.card}>
              <div style={s.row}>
                <div style={{flex:2}}>
                  <label style={s.lbl}>Customer name</label>
                  <input style={s.inp} value={cName} onChange={e=>setCName(e.target.value)} placeholder="e.g. NYP Medical Center" />
                </div>
                <div style={{flex:1}}>
                  <label style={s.lbl}>Site type</label>
                  <select style={s.inp}>
                    {["Hospital System","Imaging Group","Academic Medical Center"].map(o=><option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>
              <div style={s.row}>
                <div style={{flex:2}}>
                  <label style={s.lbl}>Annual study volume</label>
                  <input style={s.inp} value={cVol} onChange={e=>setCVol(e.target.value)} placeholder="e.g. 500000" />
                  <div style={{fontSize:11,color:"var(--color-text-secondary)",marginTop:3}}>Total imaging studies/year. ULS & Mammo may be counted additively.</div>
                </div>
                <div style={{flex:1}}>
                  <label style={s.lbl}>Growth rate (%/yr)</label>
                  <input style={s.inp} value={cGrowth} onChange={e=>setCGrowth(e.target.value)} placeholder="3" />
                </div>
              </div>
              {effVol > 0 && (
                <div style={{background:"var(--color-background-info)",border:"0.5px solid var(--color-border-info)",borderRadius:"var(--border-radius-md)",padding:"8px 12px",display:"flex",gap:8,alignItems:"baseline"}}>
                  <span style={{fontSize:12,color:"var(--color-text-secondary)"}}>Effective volume (with {cGrowth}% growth):</span>
                  <span style={{fontSize:16,fontWeight:500,fontFamily:"var(--font-mono)",color:"var(--color-text-info)"}}>{$n(effVol)}</span>
                  <span style={{fontSize:11,color:"var(--color-text-secondary)"}}>studies/year</span>
                </div>
              )}
            </div>
            <div style={{textAlign:"right"}}>
              <button style={s.btnP} onClick={()=>setTab(1)}>Next: Modality →</button>
            </div>
          </div>
        )}

        {/* TAB 1 — Modality ─────────────────────────────── */}
        {tab===1 && (
          <div>
            <div style={s.card}>
              <p style={{margin:"0 0 10px",fontSize:12,color:"var(--color-text-secondary)"}}>Auto-calculated from total volume using US benchmark distribution. Enter override values as needed.</p>
              <table style={s.tbl}>
                <thead><tr>
                  <th style={s.th}>Modality</th>
                  <th style={s.thR}>Benchmark %</th>
                  <th style={s.thR}>Auto volume</th>
                  <th style={s.thR}>Override</th>
                  <th style={s.thR}>Effective volume</th>
                </tr></thead>
                <tbody>
                  {Object.entries(MOD_PCT).map(([m,pct]) => (
                    <tr key={m}>
                      <td style={{...s.td,fontWeight:500}}>{m}</td>
                      <td style={{...s.tdR,color:"var(--color-text-secondary)"}}>{Math.round(pct*100)}%</td>
                      <td style={{...s.tdR,color:"var(--color-text-secondary)"}}>{$n(Math.round(effVol*pct))}</td>
                      <td style={{...s.td,textAlign:"right"}}>
                        <input style={s.miniInp} placeholder="override" value={modOv[m]||""} onChange={e=>setModOv(p=>({...p,[m]:e.target.value}))} />
                      </td>
                      <td style={{...s.tdR,fontWeight:500,color:"var(--color-text-info)"}}>{$n(modVols[m])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{display:"flex",justifyContent:"space-between"}}>
              <button style={s.btn} onClick={()=>setTab(0)}>← Back</button>
              <button style={s.btnP} onClick={()=>setTab(2)}>Next: Use Cases →</button>
            </div>
          </div>
        )}

        {/* TAB 2 — Use Cases ─────────────────────────────── */}
        {tab===2 && (
          <div>
            <div style={{display:"flex",gap:8,marginBottom:8,flexWrap:"wrap",alignItems:"center"}}>
              <input style={{...s.inp,maxWidth:200,marginBottom:0}} placeholder="Search…" value={srch} onChange={e=>setSrch(e.target.value)} />
              <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                {DOMAINS.map(d => (
                  <button key={d} style={{...s.btn,padding:"4px 9px",fontSize:11,fontWeight:domF===d?500:400,background:domF===d?"var(--color-background-secondary)":"transparent",border:domF===d?"0.5px solid var(--color-border-primary)":"0.5px solid var(--color-border-tertiary)"}} onClick={()=>setDomF(d)}>{d}</button>
                ))}
              </div>
              <span style={{marginLeft:"auto",fontSize:12,color:"var(--color-text-secondary)",whiteSpace:"nowrap"}}>{nApps} selected · {$n(totCr)} credits</span>
            </div>
            <div style={{...s.card,padding:0,overflow:"hidden"}}>
              <div style={{overflowX:"auto"}}>
                <table style={s.tbl}>
                  <thead><tr>
                    <th style={{...s.th,width:28,paddingRight:0}} />
                    <th style={s.th}>CAT#</th>
                    <th style={s.th}>Use case</th>
                    <th style={s.th}>Mod</th>
                    <th style={s.th}>Output</th>
                    <th style={s.thR}>Cr</th>
                    <th style={s.thR}>Auto vol</th>
                    <th style={s.thR}>Override vol</th>
                    <th style={s.thR}>Total credits</th>
                  </tr></thead>
                  <tbody>
                    {filtUCs.map(uc => {
                      const isSel = !!sel[uc.id];
                      const row = ucRows.find(r=>r.id===uc.id);
                      const auto = Math.round((modVols[uc.mod]||0)*0.81);
                      return (
                        <tr key={uc.id}
                          style={{background:isSel?"var(--color-background-info)":"transparent",cursor:"pointer"}}
                          onClick={()=>toggle(uc.id)}
                          onMouseEnter={e=>{if(!isSel)e.currentTarget.style.background="var(--color-background-secondary)"}}
                          onMouseLeave={e=>{if(!isSel)e.currentTarget.style.background="transparent"}}
                        >
                          <td style={{...s.td,paddingRight:0}}>
                            <input type="checkbox" checked={isSel} readOnly style={{cursor:"pointer",accentColor:"var(--color-text-info)"}} />
                          </td>
                          <td style={{...s.td,fontFamily:"var(--font-mono)",fontSize:11,color:"var(--color-text-secondary)",whiteSpace:"nowrap"}}>{uc.id}</td>
                          <td style={{...s.td,fontSize:12,maxWidth:220}}>{uc.label}</td>
                          <td style={s.td}><span style={s.tag("#64748b")}>{uc.mod}</span></td>
                          <td style={s.td}><span style={s.tag(CLS_CLR[uc.cls]||"#64748b")}>{uc.cls}</span></td>
                          <td style={{...s.tdR,fontWeight:500}}>{uc.cr}</td>
                          <td style={{...s.tdR,color:"var(--color-text-secondary)"}}>{isSel ? $n(auto) : "—"}</td>
                          <td style={{...s.td,textAlign:"right"}} onClick={e=>e.stopPropagation()}>
                            {isSel && <input style={s.miniInp} placeholder={$n(auto)} value={sel[uc.id]?.v||""} onChange={e=>setV(uc.id,e.target.value)} />}
                          </td>
                          <td style={{...s.tdR,fontWeight:500,color:"var(--color-text-info)"}}>
                            {isSel ? $n(row?.totCr||0) : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:8}}>
              <button style={s.btn} onClick={()=>setTab(1)}>← Back</button>
              <button style={s.btnP} onClick={()=>setTab(3)}>Next: Quote →</button>
            </div>
          </div>
        )}

        {/* TAB 3 — Quote ──────────────────────────────────── */}
        {tab===3 && (
          <div style={{display:"grid",gridTemplateColumns:"minmax(0,1fr) minmax(0,1fr)",gap:10}}>

            {/* Plan selector */}
            <div style={s.card}>
              <div style={{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5,marginBottom:8}}>Plan tier</div>
              {PLANS.map(p => {
                const auto = planAutoAmt(p);
                const hasOv = !!planOv[p.id];
                const over = nApps > p.maxUC && p.maxUC < 999;
                return (
                  <div key={p.id} role="button" tabIndex={0} style={s.planBtn(plan===p.id)} onClick={()=>setPlan(p.id)}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                      <div>
                        <div style={{fontSize:12,fontWeight:plan===p.id?500:400,color:"var(--color-text-primary)",whiteSpace:"nowrap",marginBottom:2}}>{p.name}</div>
                        <div style={{fontSize:11,color:"var(--color-text-secondary)"}}>
                          {p.desc}
                          {over && <span style={{color:"var(--color-text-danger)",marginLeft:6}}>⚠ {nApps} selected</span>}
                        </div>
                      </div>
                      <div style={{textAlign:"right"}} onClick={e=>e.stopPropagation()}>
                        <input
                          style={{...s.miniInp,width:100,fontWeight:plan===p.id?500:400,color:hasOv?"var(--color-text-info)":(plan===p.id?"var(--color-text-primary)":"var(--color-text-secondary)")}}
                          value={hasOv ? planOv[p.id] : (totCr>0 ? $n(auto) : "")}
                          onChange={e=>setPlanOv(prev=>({...prev,[p.id]:e.target.value}))}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Discounts */}
            <div style={s.card}>
              <div style={{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5,marginBottom:8}}>Discounts</div>
              {discs.map(d => {
                const amt = Math.round(planAmt * pv(d.rate) / 100);
                return (
                  <div key={d.id} style={{display:"flex",alignItems:"center",gap:6,marginBottom:5,padding:"6px 8px",background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:"var(--border-radius-md)"}}>
                    <input type="checkbox" checked={d.on} onChange={()=>setDiscs(p=>p.map(x=>x.id===d.id?{...x,on:!x.on}:x))} style={{accentColor:"var(--color-text-info)"}} />
                    <span style={{flex:1,fontSize:12,color:d.on?"var(--color-text-primary)":"var(--color-text-secondary)"}}>{d.lbl}</span>
                    <input style={{...s.miniInp,width:40}} value={d.rate} onChange={e=>setDiscs(p=>p.map(x=>x.id===d.id?{...x,rate:e.target.value}:x))} />
                    <span style={{fontSize:11,color:"var(--color-text-secondary)"}}>%</span>
                    <span style={{fontFamily:"var(--font-mono)",fontSize:11,color:"var(--color-text-danger)",width:62,textAlign:"right",whiteSpace:"nowrap"}}>−{$c(d.on?amt:0)}</span>
                    <button onClick={()=>setDiscs(p=>p.filter(x=>x.id!==d.id))} style={{background:"none",border:"none",cursor:"pointer",color:"var(--color-text-tertiary)",fontSize:15,lineHeight:1}}>×</button>
                  </div>
                );
              })}
              <div style={{display:"flex",gap:6,marginTop:6}}>
                <input style={{...s.inp,flex:2,fontSize:12}} placeholder="Label" value={dlbl} onChange={e=>setDlbl(e.target.value)} />
                <input style={{...s.inp,width:52,fontSize:12}} placeholder="%" value={drate} onChange={e=>setDrate(e.target.value)} />
                <button style={s.btn} onClick={addDisc}>+ Add</button>
              </div>
            </div>

            {/* Component fees — full width */}
            <div style={{...s.card,gridColumn:"1/-1"}}>
              <div style={{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5,marginBottom:8}}>Component fees</div>
              <table style={s.tbl}>
                <thead><tr>
                  <th style={s.th}>Component</th>
                  <th style={s.th}>Description</th>
                  <th style={s.th}>Status</th>
                  <th style={s.thR}>Amount</th>
                </tr></thead>
                <tbody>
                  {[
                    {n:"Platform fee",          d:"Annual software license",             key:"pfee", waived:pfeeAuto===0,  amt:pfee},
                    {n:"Implementation",         d:"TDCS deployment, up to 20 hrs",      key:"impl", waived:implAuto===0,  amt:impl},
                    {n:`App onboarding ×${nApps}`,d:"$3K/app, waived if >15K studies/app",key:"afee", waived:afeeAuto===0,  amt:afee},
                    {n:"User training",           d:"Remote/onsite for physicians",       key:null,   waived:false,         amt:0},
                    {n:"AI orchestration",        d:"Study routing & insights delivery",  key:null,   waived:false,         amt:0},
                    {n:"Smart companion (Snapp)", d:"Desktop app, up to 3 users",         key:null,   waived:false,         amt:0},
                    {n:"Customer support",        d:"Per MSA, incl. software updates",   key:null,   waived:false,         amt:0},
                  ].map(r => {
                    const status = r.key ? (!feeOn[r.key] ? "Excluded" : r.waived ? "Waived" : "Applies") : "Included";
                    const statusClr = r.key
                      ? (!feeOn[r.key] ? "var(--color-text-tertiary)" : r.waived ? "var(--color-text-success)" : "var(--color-text-warning)")
                      : "var(--color-text-success)";
                    return (
                      <tr key={r.n}>
                        <td style={{...s.td,fontWeight:500,fontSize:12,whiteSpace:"nowrap"}}>{r.n}</td>
                        <td style={{...s.td,fontSize:11,color:"var(--color-text-secondary)"}}>{r.d}</td>
                        <td style={s.td}>
                          {r.key ? (
                            <label style={{display:"flex",alignItems:"center",gap:5,cursor:"pointer"}}>
                              <input type="checkbox" checked={feeOn[r.key]} onChange={()=>setFeeOn(p=>({...p,[r.key]:!p[r.key]}))} style={{cursor:"pointer",accentColor:"var(--color-text-info)"}} />
                              <span style={{fontSize:11,color:statusClr}}>{status}</span>
                            </label>
                          ) : (
                            <span style={{fontSize:11,color:statusClr}}>{status}</span>
                          )}
                        </td>
                        <td style={{...s.tdR,fontWeight:r.amt>0?500:400,color:r.amt>0?"var(--color-text-warning)":"var(--color-text-tertiary)"}}>
                          {r.amt>0 ? $c(r.amt) : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Price summary — full width */}
            <div style={{...s.card,gridColumn:"1/-1",background:"var(--color-background-secondary)"}}>
              <div style={{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5,marginBottom:10}}>Price summary</div>
              {[
                {lbl:"Total credits",           val:$n(totCr),         hi:false,neg:false,dim:false},
                {lbl:"Credit price",            val:`$${crPr.toFixed(4)}/credit`, hi:false,neg:false,dim:true},
                {lbl:curPlan.name,              val:$c(planAmt),       hi:false,neg:false,dim:false,bold:true},
                ...dLines.map(d=>({lbl:`  ${d.lbl} (${d.rate}%)`,val:`−${$c(d.amt)}`,hi:false,neg:true,dim:false})),
                {lbl:"After discounts",         val:$c(afterDisc),     hi:false,neg:false,dim:false},
                ...(compTotal>0?[{lbl:"Components",val:$c(compTotal),hi:false,neg:false,dim:false}]:[]),
              ].map((r,i) => (
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",padding:"5px 0",borderBottom:"0.5px solid var(--color-border-tertiary)"}}>
                  <span style={{fontSize:12,color:r.dim?"var(--color-text-secondary)":"var(--color-text-primary)"}}>{r.lbl}</span>
                  <span style={{fontFamily:"var(--font-mono)",fontSize:12,fontWeight:r.bold?500:400,color:r.neg?"var(--color-text-danger)":r.dim?"var(--color-text-secondary)":"var(--color-text-primary)"}}>{r.val}</span>
                </div>
              ))}
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",paddingTop:10}}>
                <span style={{fontSize:14,fontWeight:500}}>Total (annual)</span>
                <span style={{fontSize:20,fontWeight:500,fontFamily:"var(--font-mono)",color:"var(--color-text-success)"}}>{$c(grand)}</span>
              </div>
            </div>

            {/* Quote output — full width */}
            <div style={{...s.card,gridColumn:"1/-1"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <div style={{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5}}>Quote text</div>
                <div style={{display:"flex",gap:6}}>
                  <button style={{...s.btn,background:copied?"var(--color-background-success)":"var(--color-background-secondary)",color:copied?"var(--color-text-success)":"var(--color-text-primary)",transition:"all 0.2s"}} onClick={copyQuote}>
                    {copied ? "✓ Copied!" : "Copy to clipboard"}
                  </button>
                  <button style={s.btnP} onClick={exportPDF}>Export PDF</button>
                </div>
              </div>
              <pre style={{background:"var(--color-background-tertiary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:"var(--border-radius-md)",padding:"10px 12px",fontSize:11,fontFamily:"var(--font-mono)",whiteSpace:"pre-wrap",margin:0,lineHeight:1.7,color:"var(--color-text-primary)",overflowX:"auto"}}>
                {buildQuote()}
              </pre>
            </div>

          </div>
        )}
      </div>

      {/* ── Summary bar ─────────────────────────────────── */}
      {totCr > 0 && (
        <div style={s.bar}>
          {[
            {lbl:"Credits",       val:$n(totCr)},
            {lbl:"$/credit",      val:`$${crPr.toFixed(3)}`},
            {lbl:curPlan.name,    val:$c(planAmt)},
            {lbl:"After discounts",val:$c(afterDisc)},
            {lbl:"Grand total",   val:$c(grand), hi:true},
          ].flatMap((m,i) => [
            i > 0 ? <div key={"sep"+i} style={s.sep} /> : null,
            <div key={m.lbl} style={{display:"flex",flexDirection:"column",gap:1}}>
              <span style={s.mLbl}>{m.lbl}</span>
              <span style={{...s.mVal,color:m.hi?"var(--color-text-success)":"var(--color-text-primary)"}}>{m.val}</span>
            </div>
          ]).filter(Boolean)}
          <span style={{marginLeft:"auto",fontSize:11,color:"var(--color-text-tertiary)"}}>{nApps} use case{nApps!==1?"s":""}</span>
        </div>
      )}

    </div>
  );
}
