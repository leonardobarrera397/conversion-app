import { useState } from "react";

// ══════════════════════════════════════════════════════════════════
// MATH UTILITIES
// ══════════════════════════════════════════════════════════════════
const HC = "0123456789ABCDEF";
const ri = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

function fracToBase(f, base, maxD = 8) {
  if (f < 1e-10) return "0";
  let res = "", v = f;
  for (let i = 0; i < maxD && v > 1e-10; i++) {
    v *= base; const d = Math.floor(v + 1e-10);
    if (d < 0 || d >= base) break;
    res += base === 16 ? HC[d] : d.toString(); v -= d;
  }
  return res.replace(/0+$/, "") || "0";
}

// Generates an exact fraction terminating in 'base'
function genFrac(base, maxDigits = 2) {
  const maxD = base === 2 ? 1 : base === 8 ? 7 : 15;
  const nD = ri(1, maxDigits);
  let val = 0, str = "";
  for (let i = 0; i < nD; i++) {
    const d = ri(i === 0 ? 1 : 0, maxD);
    str += base === 16 ? HC[d] : d.toString();
    val += d / Math.pow(base, i + 1);
  }
  return { val, str: "0." + str };
}

function norm(s) {
  s = String(s).trim().toUpperCase().replace(/\s/g, "").replace(/,/g, ".");
  if (s.includes(".")) {
    const [iPart = "0", fPart = ""] = s.split(".");
    const i = iPart.replace(/^0+/, "") || "0";
    const f = fPart.replace(/0+$/, "");
    return f ? `${i}.${f}` : i;
  }
  return s.replace(/^0+/, "") || "0";
}

const checkAnswer = (u, c) => norm(u) === norm(c);

// ══════════════════════════════════════════════════════════════════
// EXERCISE GENERATORS
// ══════════════════════════════════════════════════════════════════
let _uid = 1;
const uid = () => _uid++;
const ex = (question, answer, hint, type) => ({
  id: uid(), question, answer: norm(answer), hint, type,
});

function genDec2Bin() {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const n = ri(20, 250);
    out.push(ex(`Convierte ${n} a binario`, n.toString(2),
      `${n}÷2=${Math.floor(n/2)} r${n%2}. Divide entre 2 hasta cociente=0. Lee restos de abajo↑ hacia arriba.`, "integer"));
  }
  for (let i = 0; i < 2; i++) {
    const { val, str } = genFrac(2, ri(2, 4));
    const dec = parseFloat(val.toFixed(8));
    out.push(ex(`Convierte ${dec} a binario`, str,
      `${dec}×2=${parseFloat((dec*2).toFixed(6))}. La parte entera es el primer bit. Repite con la fracción restante.`, "fraction"));
  }
  for (let i = 0; i < 3; i++) {
    const intV = ri(5, 100);
    const { val: fV, str: fStr } = genFrac(2, ri(1, 3));
    const total = parseFloat((intV + fV).toFixed(8));
    out.push(ex(`Convierte ${total} a binario`, intV.toString(2) + "." + fStr.slice(2),
      `Parte entera ${intV}→${intV.toString(2)}(2) por divisiones. Fracción ${fV} por multiplicaciones de 2.`, "mixed"));
  }
  return out;
}

function genBin2Dec() {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const n = ri(10, 255);
    const b = n.toString(2);
    out.push(ex(`Convierte ${b}(2) a decimal`, n.toString(),
      `Suma las potencias de 2 donde hay un 1. El bit más a la izquierda vale 2^${b.length-1}.`, "integer"));
  }
  for (let i = 0; i < 2; i++) {
    const bits = ri(2, 4); const num = ri(1, (1<<bits)-1);
    const val = num/(1<<bits); const bStr = fracToBase(val, 2);
    out.push(ex(`Convierte 0.${bStr}(2) a decimal`, val.toString(),
      `1er bit=½, 2do=¼, 3ro=⅛... Suma solo las posiciones con bit=1.`, "fraction"));
  }
  for (let i = 0; i < 3; i++) {
    const intV = ri(3, 63); const bits = ri(1, 3);
    const num = ri(1, (1<<bits)-1); const fV = num/(1<<bits);
    const bInt = intV.toString(2); const bFrac = fracToBase(fV, 2);
    out.push(ex(`Convierte ${bInt}.${bFrac}(2) a decimal`, parseFloat((intV+fV).toFixed(8)).toString(),
      `Parte entera: potencias positivas de 2. Fracción: potencias negativas de 2.`, "mixed"));
  }
  return out;
}

function genDec2Oct() {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const n = ri(10, 511);
    out.push(ex(`Convierte ${n} a octal`, n.toString(8),
      `${n}÷8=${Math.floor(n/8)} r${n%8}. Divide entre 8. Lee restos de abajo↑ hacia arriba.`, "integer"));
  }
  for (let i = 0; i < 2; i++) {
    const { val, str } = genFrac(8);
    const dec = parseFloat(val.toFixed(8));
    out.push(ex(`Convierte ${dec} a octal`, str,
      `${dec}×8=${parseFloat((dec*8).toFixed(6))}. La parte entera es el primer dígito octal.`, "fraction"));
  }
  for (let i = 0; i < 2; i++) {
    const intV = ri(8, 255); const { val: fV, str: fStr } = genFrac(8, 1);
    const total = parseFloat((intV+fV).toFixed(8));
    out.push(ex(`Convierte ${total} a octal`, intV.toString(8)+"."+fStr.slice(2),
      `Entero ${intV}→${intV.toString(8)}(8). Fracción ${fV}: multiplica repetidamente por 8.`, "mixed"));
  }
  return out;
}

function genOct2Dec() {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const n = ri(10, 511); const o = n.toString(8);
    out.push(ex(`Convierte ${o}(8) a decimal`, n.toString(),
      `Expande: ${o.split("").map((d,i)=>`${d}×8^${o.length-1-i}`).join("+")} = ${n}`, "integer"));
  }
  for (let i = 0; i < 2; i++) {
    const { val, str } = genFrac(8); const dec = parseFloat(val.toFixed(8));
    out.push(ex(`Convierte ${str}(8) a decimal`, dec.toString(),
      `Primer dígito=d÷8, segundo=d÷64... Suma los aportes de cada posición.`, "fraction"));
  }
  for (let i = 0; i < 2; i++) {
    const intV = ri(8, 255); const { val: fV, str: fStr } = genFrac(8, 1);
    const oct = intV.toString(8); const total = parseFloat((intV+fV).toFixed(8));
    out.push(ex(`Convierte ${oct}${fStr.slice(1)}(8) a decimal`, total.toString(),
      `${oct}(8)=${intV}(10). Luego suma fracción: d÷8 para cada dígito fraccionario.`, "mixed"));
  }
  return out;
}

function genDec2Hex() {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const n = ri(16, 4095); const h = n.toString(16).toUpperCase(); const r = n%16;
    out.push(ex(`Convierte ${n} a hexadecimal`, h,
      `${n}÷16=${Math.floor(n/16)} r${r}${r>=10?` (=${HC[r]})`:""}. Recuerda: A=10, B=11, C=12, D=13, E=14, F=15.`, "integer"));
  }
  for (let i = 0; i < 2; i++) {
    const { val, str } = genFrac(16, 1); const dec = parseFloat(val.toFixed(8));
    const hd = str.slice(2);
    out.push(ex(`Convierte ${dec} a hexadecimal`, str,
      `${dec}×16=${parseFloat((dec*16).toFixed(4))}. La parte entera ${Math.floor(dec*16)} en hex = ${hd}.`, "fraction"));
  }
  for (let i = 0; i < 3; i++) {
    const intV = ri(10, 255); const { val: fV, str: fStr } = genFrac(16, 1);
    const total = parseFloat((intV+fV).toFixed(8)); const intH = intV.toString(16).toUpperCase();
    out.push(ex(`Convierte ${total} a hexadecimal`, intH+"."+fStr.slice(2),
      `Entero ${intV}→${intH}(16). Fracción ${fV}: multiplica por 16.`, "mixed"));
  }
  return out;
}

function genHex2Dec() {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const n = ri(16, 4095); const h = n.toString(16).toUpperCase();
    out.push(ex(`Convierte ${h}(16) a decimal`, n.toString(),
      `Expande: ${h.split("").map((d,i)=>`${isNaN(+d)?d+"(="+parseInt(d,16)+")":d}×16^${h.length-1-i}`).join("+")}`, "integer"));
  }
  for (let i = 0; i < 2; i++) {
    const { val, str } = genFrac(16, 1); const dec = parseFloat(val.toFixed(8));
    const hd = str.slice(2); const dv = parseInt(hd, 16);
    out.push(ex(`Convierte ${str}(16) a decimal`, dec.toString(),
      `${hd}(16)=${dv}(10). Por tanto: ${dv}÷16=${dec}`, "fraction"));
  }
  for (let i = 0; i < 2; i++) {
    const intV = ri(10, 255); const { val: fV, str: fStr } = genFrac(16, 1);
    const h = intV.toString(16).toUpperCase(); const total = parseFloat((intV+fV).toFixed(8));
    out.push(ex(`Convierte ${h}${fStr.slice(1)}(16) a decimal`, total.toString(),
      `${h}(16)=${intV}(10). Fracción: ${fStr.slice(2)}(16)=${parseInt(fStr.slice(2),16)}÷16.`, "mixed"));
  }
  return out;
}

function genBinOct() {
  const out = [];
  for (let i = 0; i < 4; i++) {
    const n = ri(8, 511); const bin = n.toString(2); const oct = n.toString(8);
    const pad = bin.length%3 ? "0".repeat(3-bin.length%3)+bin : bin;
    out.push(ex(`Convierte ${bin}(2) a octal`, oct,
      `Agrupa 3 bits desde la derecha: ${pad.match(/.{3}/g).join(" | ")}. Convierte cada grupo a su dígito octal.`, "integer"));
  }
  for (let i = 0; i < 4; i++) {
    const n = ri(8, 511); const oct = n.toString(8); const bin = n.toString(2);
    const exp = oct.split("").map(d=>`${d}→${(+d).toString(2).padStart(3,"0")}`).join(", ");
    out.push(ex(`Convierte ${oct}(8) a binario`, bin,
      `Expande cada dígito en 3 bits: ${exp}. Concatena y quita ceros a la izquierda.`, "integer"));
  }
  return out;
}

function genBinHex() {
  const out = [];
  for (let i = 0; i < 4; i++) {
    const n = ri(16, 4095); const bin = n.toString(2); const hex = n.toString(16).toUpperCase();
    const pad = bin.length%4 ? "0".repeat(4-bin.length%4)+bin : bin;
    out.push(ex(`Convierte ${bin}(2) a hexadecimal`, hex,
      `Agrupa 4 bits (nibbles) desde la derecha: ${pad.match(/.{4}/g).join(" | ")}. Convierte cada nibble.`, "integer"));
  }
  for (let i = 0; i < 4; i++) {
    const n = ri(16, 4095); const hex = n.toString(16).toUpperCase(); const bin = n.toString(2);
    const exp = hex.split("").map(d=>`${d}→${parseInt(d,16).toString(2).padStart(4,"0")}`).join(", ");
    out.push(ex(`Convierte ${hex}(16) a binario`, bin,
      `Expande cada dígito hex en 4 bits: ${exp}. Concatena y quita ceros a la izquierda.`, "integer"));
  }
  return out;
}

function genOctHex() {
  const out = [];
  for (let i = 0; i < 4; i++) {
    const n = ri(8, 1023); const oct = n.toString(8);
    const hex = n.toString(16).toUpperCase(); const bin = n.toString(2);
    out.push(ex(`Convierte ${oct}(8) a hexadecimal`, hex,
      `Paso 1: ${oct}(8)→${bin}(2) expandiendo en 3 bits. Paso 2: agrupar en nibbles de 4 bits → ${hex}(16).`, "integer"));
  }
  for (let i = 0; i < 4; i++) {
    const n = ri(16, 4095); const hex = n.toString(16).toUpperCase();
    const oct = n.toString(8); const bin = n.toString(2);
    out.push(ex(`Convierte ${hex}(16) a octal`, oct,
      `Paso 1: ${hex}(16)→${bin}(2) expandiendo en 4 bits. Paso 2: agrupar en tríos de 3 bits → ${oct}(8).`, "integer"));
  }
  return out;
}

function generateAllSections() {
  return [
    { id:"d2b", title:"Decimal → Binario",      base:"Base 10 → Base 2",  icon:"→", color:"#0D7377", accent:"#14FFEC", gen:genDec2Bin },
    { id:"b2d", title:"Binario → Decimal",       base:"Base 2 → Base 10",  icon:"←", color:"#1A6FE0", accent:"#93C5FD", gen:genBin2Dec },
    { id:"d2o", title:"Decimal → Octal",         base:"Base 10 → Base 8",  icon:"→", color:"#059669", accent:"#6EE7B7", gen:genDec2Oct },
    { id:"o2d", title:"Octal → Decimal",         base:"Base 8 → Base 10",  icon:"←", color:"#0891B2", accent:"#67E8F9", gen:genOct2Dec },
    { id:"d2h", title:"Decimal → Hexadecimal",   base:"Base 10 → Base 16", icon:"→", color:"#7C3AED", accent:"#C4B5FD", gen:genDec2Hex },
    { id:"h2d", title:"Hexadecimal → Decimal",   base:"Base 16 → Base 10", icon:"←", color:"#B45309", accent:"#FCD34D", gen:genHex2Dec },
    { id:"boo", title:"Binario ↔ Octal",         base:"Agrupación 3 bits", icon:"⇄", color:"#BE185D", accent:"#F9A8D4", gen:genBinOct },
    { id:"boh", title:"Binario ↔ Hexadecimal",   base:"Agrupación 4 bits", icon:"⇄", color:"#DC2626", accent:"#FCA5A5", gen:genBinHex },
    { id:"ooh", title:"Octal ↔ Hexadecimal",     base:"Vía Binario",       icon:"⇄", color:"#4F46E5", accent:"#A5B4FC", gen:genOctHex },
  ].map(s => ({ ...s, exercises: s.gen() }));
}

const TYPE_LABEL = { integer:"Entero", fraction:"Fracción", mixed:"Mixto" };

// ══════════════════════════════════════════════════════════════════
// COMPONENTS
// ══════════════════════════════════════════════════════════════════
function ExerciseCard({ exercise, sColor, sAccent, answered, onSubmit, num }) {
  const [input, setInput] = useState("");
  const [shake, setShake] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const isAnswered = !!answered;
  const wasCorrect = answered?.correct;

  function handleSubmit() {
    if (!input.trim()) return;
    const correct = checkAnswer(input, exercise.answer);
    if (!correct) { setShake(true); setTimeout(() => setShake(false), 500); }
    onSubmit(exercise.id, input, correct);
  }

  return (
    <div style={{
      background: "#0c1220",
      border: `1px solid ${isAnswered ? (wasCorrect?"#22c55e44":"#ef444444") : sColor+"33"}`,
      borderLeft: `3px solid ${isAnswered ? (wasCorrect?"#22c55e":"#ef4444") : sColor}`,
      borderRadius: 10, padding: "20px 24px",
      animation: shake ? "shake .4s ease" : "fadeUp .25s ease",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{ position:"absolute", top:0, right:0, width:80, height:80, background:`radial-gradient(circle at top right,${sColor}15,transparent 70%)`, pointerEvents:"none" }} />

      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:14 }}>
        <span style={{ fontFamily:"monospace", fontSize:10, fontWeight:700, color:sAccent, background:sColor+"22", border:`1px solid ${sColor}44`, borderRadius:4, padding:"2px 7px" }}>
          #{num}
        </span>
        <span style={{ fontFamily:"monospace", fontSize:9, color:"#475569", background:"#1e293b", borderRadius:4, padding:"2px 6px" }}>
          {TYPE_LABEL[exercise.type]}
        </span>
        {isAnswered && <span style={{ marginLeft:"auto", fontSize:20, animation:"pop .3s cubic-bezier(.34,1.56,.64,1)" }}>{wasCorrect?"✓":"✗"}</span>}
      </div>

      {/* Question */}
      <div style={{ fontFamily:"'JetBrains Mono','Courier New',monospace", fontSize:20, fontWeight:700, color:"#f1f5f9", marginBottom:14, lineHeight:1.3 }}>
        {exercise.question}
      </div>

      {/* Collapsible hint */}
      <div style={{ marginBottom:14 }}>
        <button onClick={() => setHintOpen(v=>!v)} style={{
          background:"transparent", border:`1px solid ${sColor}44`,
          color:hintOpen ? sAccent : "#64748b", fontFamily:"monospace",
          fontSize:10, fontWeight:700, padding:"3px 10px", borderRadius:4,
          cursor:"pointer", letterSpacing:".06em", transition:"color .2s",
        }}>
          {hintOpen ? "▾ OCULTAR PISTA" : "▸ MOSTRAR PISTA"}
        </button>
        {hintOpen && (
          <div style={{ marginTop:8, fontFamily:"monospace", fontSize:11, color:"#94a3b8", background:"#1e293b", borderLeft:`2px solid ${sColor}66`, padding:"8px 12px", borderRadius:"0 6px 6px 0", animation:"fadeUp .15s ease", lineHeight:1.6 }}>
            💡 {exercise.hint}
          </div>
        )}
      </div>

      {/* Input or result */}
      {!isAnswered ? (
        <div style={{ display:"flex", gap:8 }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value.toUpperCase())}
            onKeyDown={e => e.key==="Enter" && handleSubmit()}
            placeholder="Tu respuesta..."
            autoComplete="off"
            style={{ flex:1, background:"#111827", border:`1.5px solid ${sColor}55`, borderRadius:7, color:sAccent, fontFamily:"'JetBrains Mono',monospace", fontSize:17, fontWeight:700, padding:"9px 14px", outline:"none", caretColor:sAccent, letterSpacing:".04em" }}
          />
          <button onClick={handleSubmit} style={{ background:sColor, border:"none", color:"#fff", borderRadius:7, padding:"9px 20px", fontFamily:"monospace", fontWeight:700, fontSize:13, cursor:"pointer", letterSpacing:".04em" }}>
            Verificar →
          </button>
        </div>
      ) : (
        <div style={{ padding:"12px 16px", borderRadius:7, background:wasCorrect?"#052e1688":"#1a050588", border:`1px solid ${wasCorrect?"#22c55e33":"#ef444433"}` }}>
          <div style={{ fontFamily:"monospace", fontSize:12, color:wasCorrect?"#86efac":"#fca5a5", marginBottom:wasCorrect?0:8 }}>
            Tu respuesta: <strong>{answered.userAns.toUpperCase()}</strong>{wasCorrect ? "  ✓  ¡Correcto!" : "  ✗  Incorrecto"}
          </div>
          {!wasCorrect && (
            <div style={{ fontFamily:"monospace", fontSize:12, color:"#94a3b8" }}>
              Respuesta correcta: <strong style={{ color:"#22c55e" }}>{exercise.answer}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SectionTab({ section, isActive, answered, onClick }) {
  const correct = section.exercises.filter(e => answered[e.id]?.correct).length;
  const total = section.exercises.length;
  const pct = correct / total;
  return (
    <button onClick={onClick} style={{
      background: isActive ? section.color+"1A" : "transparent",
      border:"none", borderBottom:`2px solid ${isActive?section.color:"transparent"}`,
      color: isActive ? section.accent : "#475569",
      padding:"11px 16px", cursor:"pointer",
      fontFamily:"monospace", fontSize:11, fontWeight:700,
      letterSpacing:".04em", whiteSpace:"nowrap",
      transition:"all .2s", flexShrink:0,
      display:"flex", alignItems:"center", gap:7,
    }}>
      <span style={{ display:"inline-block", width:6, height:6, borderRadius:"50%", background:pct===1?"#22c55e":pct>0?section.color:"#1e293b", transition:"background .3s" }} />
      {section.title}
      <span style={{ fontFamily:"monospace", fontSize:9, color:correct>0?(pct===1?"#22c55e":section.accent):"#334155", background:"#1e293b", padding:"1px 5px", borderRadius:3 }}>
        {correct}/{total}
      </span>
    </button>
  );
}

// ══════════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════════
export default function App() {
  const [sections, setSections] = useState(() => generateAllSections());
  const [examNum, setExamNum] = useState(1);
  const [activeSec, setActiveSec] = useState(() => generateAllSections()[0].id);
  const [answered, setAnswered] = useState({});
  const [showSummary, setShowSummary] = useState(false);
  const [generating, setGenerating] = useState(false);

  const curSec = sections.find(s => s.id === activeSec) || sections[0];
  const totalEx = sections.reduce((a,s) => a + s.exercises.length, 0);
  const totalCorrect = Object.values(answered).filter(a => a.correct).length;
  const totalAttempted = Object.keys(answered).length;
  const overallPct = Math.round((totalCorrect / totalEx) * 100);
  const allDone = totalAttempted >= totalEx;

  function handleSubmit(exId, userAns, correct) {
    setAnswered(prev => ({ ...prev, [exId]: { userAns, correct } }));
  }

  function handleReset() {
    setAnswered({});
    setShowSummary(false);
  }

  function handleNewExam() {
    setGenerating(true);
    setTimeout(() => {
      _uid = 1;
      const next = generateAllSections();
      setSections(next);
      setActiveSec(next[0].id);
      setAnswered({});
      setShowSummary(false);
      setExamNum(n => n + 1);
      setGenerating(false);
    }, 380);
  }

  const idxCur = sections.findIndex(s => s.id === activeSec);
  const secCorrect = curSec.exercises.filter(e => answered[e.id]?.correct).length;

  // Global exercise numbering
  let counter = 0;
  const numMap = {};
  for (const s of sections) for (const e of s.exercises) numMap[e.id] = ++counter;

  return (
    <div style={{ minHeight:"100vh", background:"#060a14", color:"#f1f5f9", fontFamily:"monospace", display:"flex", flexDirection:"column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700;800&family=Space+Grotesk:wght@700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-track{background:#0a0f1e}
        ::-webkit-scrollbar-thumb{background:#1e293b;border-radius:99px}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
        @keyframes pop{0%{transform:scale(0)}60%{transform:scale(1.4)}100%{transform:scale(1)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes pulse{0%,100%{opacity:.7}50%{opacity:1}}
        button:hover{opacity:.85}
        input:focus{outline:none!important}
      `}</style>

      {/* TOP BAR */}
      <div style={{ background:"#080d1a", borderBottom:"1px solid #0f172a", height:54, padding:"0 20px", display:"flex", alignItems:"center", gap:10, position:"sticky", top:0, zIndex:100, boxShadow:"0 1px 20px rgba(0,0,0,.5)" }}>
        <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:15, color:"#f1f5f9", letterSpacing:"-.02em", display:"flex", alignItems:"center", gap:6 }}>
          <span style={{ color:"#E94560", fontSize:18 }}>◈</span>
          Conversión Numérica
        </div>
        <div style={{ fontFamily:"monospace", fontSize:10, color:"#334155", background:"#0f172a", border:"1px solid #1e293b", padding:"3px 8px", borderRadius:4 }}>
          EXAMEN #{examNum}
        </div>

        <div style={{ flex:1 }} />

        {/* Progress */}
        <div style={{ display:"flex", alignItems:"center", gap:10, background:"#0c1220", border:"1px solid #1e293b", borderRadius:7, padding:"5px 12px" }}>
          <span style={{ fontSize:10, color:"#475569" }}>TOTAL</span>
          <span style={{ fontWeight:700, fontSize:13 }}>{totalCorrect}<span style={{ color:"#334155" }}>/{totalEx}</span></span>
          <div style={{ width:80, height:3, background:"#1e293b", borderRadius:99 }}>
            <div style={{ width:`${overallPct}%`, height:"100%", background:"linear-gradient(90deg,#0D7377,#7C3AED)", borderRadius:99, transition:"width .5s" }} />
          </div>
          <span style={{ fontSize:11, color:overallPct===100?"#22c55e":"#64748b", fontWeight:700 }}>{overallPct}%</span>
        </div>

        {/* RESET BUTTON */}
        <button
          onClick={handleReset}
          title="Borra tus respuestas y vuelve a intentar los mismos ejercicios"
          style={{ background:"transparent", border:"1px solid #1e293b", color:"#64748b", borderRadius:6, padding:"6px 12px", cursor:"pointer", fontSize:11, letterSpacing:".03em", display:"flex", alignItems:"center", gap:5 }}>
          ↺ Reiniciar
        </button>

        {/* NEW EXAM BUTTON */}
        <button
          onClick={handleNewExam}
          disabled={generating}
          title="Genera un examen completamente nuevo con ejercicios aleatorios"
          style={{ background:generating?"#1e293b":"linear-gradient(135deg,#E94560,#B91C4A)", border:"none", color:"#fff", borderRadius:6, padding:"6px 14px", cursor:generating?"not-allowed":"pointer", fontSize:11, fontWeight:700, letterSpacing:".03em", display:"flex", alignItems:"center", gap:6, transition:"all .2s", boxShadow:generating?"none":"0 2px 12px rgba(233,69,96,.35)" }}>
          {generating
            ? <><span style={{ animation:"spin 1s linear infinite", display:"inline-block" }}>⟳</span> Generando...</>
            : <><span style={{ fontSize:14 }}>⚄</span> Nuevo Examen</>}
        </button>

        {allDone && !showSummary && (
          <button onClick={() => setShowSummary(true)} style={{ background:"#22c55e", border:"none", color:"#fff", borderRadius:6, padding:"6px 14px", cursor:"pointer", fontSize:11, fontWeight:700, animation:"pulse 2s infinite" }}>
            Ver Resultados →
          </button>
        )}
      </div>

      {/* SECTION TABS */}
      <div style={{ background:"#080d1a", borderBottom:"1px solid #0f172a", display:"flex", overflowX:"auto", paddingLeft:8 }}>
        {sections.map(s => (
          <SectionTab key={s.id} section={s} isActive={s.id===activeSec} answered={answered} onClick={()=>setActiveSec(s.id)} />
        ))}
      </div>

      {/* MAIN */}
      <div style={{ flex:1, overflowY:"auto", padding:"28px 28px 80px" }}>
        {/* Section header */}
        <div key={curSec.id} style={{ display:"flex", alignItems:"center", gap:14, marginBottom:24, paddingBottom:18, borderBottom:`1px solid ${curSec.color}22`, animation:"fadeUp .2s ease" }}>
          <div style={{ width:44, height:44, borderRadius:10, background:curSec.color+"22", border:`1px solid ${curSec.color}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, color:curSec.accent, fontWeight:900 }}>
            {curSec.icon}
          </div>
          <div>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:800, color:"#f1f5f9", letterSpacing:"-.02em" }}>{curSec.title}</div>
            <div style={{ fontSize:10, color:"#475569", marginTop:2, letterSpacing:".06em" }}>{curSec.base.toUpperCase()}  ·  {secCorrect}/{curSec.exercises.length} correctos</div>
          </div>
          <div style={{ marginLeft:"auto", display:"flex", gap:5, flexWrap:"wrap", maxWidth:200 }}>
            {curSec.exercises.map(e => (
              <div key={e.id} style={{ width:9, height:9, borderRadius:"50%", background:answered[e.id]?(answered[e.id].correct?"#22c55e":"#ef4444"):"#1e293b", border:`1px solid ${answered[e.id]?"transparent":"#334155"}`, transition:"background .3s" }} />
            ))}
          </div>
        </div>

        {/* Exercise cards */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          {curSec.exercises.map(e => (
            <ExerciseCard
              key={e.id} exercise={e}
              sColor={curSec.color} sAccent={curSec.accent}
              answered={answered[e.id]}
              onSubmit={handleSubmit}
              num={numMap[e.id]}
            />
          ))}
        </div>

        {/* Nav buttons */}
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:28, paddingTop:20, borderTop:"1px solid #0f172a" }}>
          {idxCur > 0
            ? <button onClick={()=>setActiveSec(sections[idxCur-1].id)} style={{ background:"#0c1220", border:"1px solid #1e293b", color:"#64748b", borderRadius:7, padding:"9px 18px", cursor:"pointer", fontSize:11, fontFamily:"monospace" }}>← Sección anterior</button>
            : <div />}
          {idxCur < sections.length - 1 && (
            <button onClick={()=>setActiveSec(sections[idxCur+1].id)} style={{ background:curSec.color, border:"none", color:"#fff", borderRadius:7, padding:"9px 18px", cursor:"pointer", fontSize:11, fontFamily:"monospace", fontWeight:700 }}>
              Siguiente sección →
            </button>
          )}
        </div>
      </div>

      {/* SUMMARY MODAL */}
      {showSummary && (
        <div style={{ position:"fixed", inset:0, background:"#00000099", backdropFilter:"blur(10px)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:200, padding:24 }}>
          <div style={{ background:"#080d1a", border:"1px solid #1e293b", borderRadius:14, padding:"36px 38px", width:"100%", maxWidth:520, maxHeight:"85vh", overflowY:"auto", animation:"fadeUp .3s ease" }}>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:26, fontWeight:800, letterSpacing:"-.02em", marginBottom:4 }}>
              Resultados — Examen #{examNum}
            </div>
            <div style={{ fontSize:11, color:"#475569", marginBottom:24 }}>{totalCorrect}/{totalEx} correctos</div>

            <div style={{ textAlign:"center", marginBottom:28 }}>
              <div style={{ fontSize:56, marginBottom:4 }}>
                {overallPct>=90?"🏆":overallPct>=70?"🎯":overallPct>=50?"📚":"💪"}
              </div>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:52, fontWeight:800, letterSpacing:"-.04em", color:overallPct>=80?"#22c55e":overallPct>=60?"#fbbf24":"#ef4444" }}>
                {overallPct}%
              </div>
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:6, marginBottom:24 }}>
              {sections.map(s => {
                const cor = s.exercises.filter(e=>answered[e.id]?.correct).length;
                const tot = s.exercises.length;
                const pct = Math.round((cor/tot)*100);
                return (
                  <div key={s.id} style={{ display:"flex", alignItems:"center", gap:10, background:"#0c1220", border:"1px solid #0f172a", borderRadius:7, padding:"8px 12px" }}>
                    <span style={{ fontSize:10, color:s.accent, minWidth:160, fontFamily:"monospace" }}>{s.title}</span>
                    <div style={{ flex:1, height:3, background:"#1e293b", borderRadius:99 }}>
                      <div style={{ width:`${pct}%`, height:"100%", background:s.color, borderRadius:99 }} />
                    </div>
                    <span style={{ fontSize:11, fontWeight:700, color:cor===tot?"#22c55e":"#64748b", minWidth:36, textAlign:"right" }}>{cor}/{tot}</span>
                  </div>
                );
              })}
            </div>

            <div style={{ fontSize:12, color:"#94a3b8", background:"#0c1220", border:"1px solid #1e293b", borderRadius:7, padding:"12px 14px", marginBottom:24, lineHeight:1.7 }}>
              {overallPct>=90?"¡Dominio total! Todos los sistemas de numeración bajo control. Listo para programación y sistemas digitales."
                :overallPct>=70?"¡Muy bien! Repasa las secciones donde fallaste, especialmente fracciones y conversiones encadenadas."
                :overallPct>=50?"Buen progreso. Revisa el PDF para reforzar las tablas de potencias y agrupación de bits."
                :"Sigue practicando. Genera un nuevo examen y usa el PDF como apoyo sección por sección."}
            </div>

            <div style={{ display:"flex", gap:10 }}>
              <button onClick={()=>setShowSummary(false)} style={{ flex:1, background:"#0c1220", border:"1px solid #1e293b", color:"#94a3b8", borderRadius:7, padding:"11px", cursor:"pointer", fontSize:11, fontFamily:"monospace" }}>
                Revisar respuestas
              </button>
              <button onClick={handleNewExam} style={{ flex:1, background:"#E94560", border:"none", color:"#fff", borderRadius:7, padding:"11px", cursor:"pointer", fontSize:11, fontFamily:"monospace", fontWeight:700 }}>
                ⚄ Nuevo Examen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
