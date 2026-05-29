import { useState } from "react";
import { SATORI_LOGO } from "./logo.js";

const PASS_HASH = import.meta.env.VITE_ACCESS_PASSWORD_HASH;
const SESSION_KEY = "satori_qt_auth";

async function sha256hex(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export default function PasswordGate({ children }) {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(SESSION_KEY) === PASS_HASH);
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);

  // No env var set — skip gate (dev convenience)
  if (!PASS_HASH) return children;
  if (authed) return children;

  const submit = async e => {
    e.preventDefault();
    setChecking(true);
    const hash = await sha256hex(pw);
    if (hash === PASS_HASH) {
      sessionStorage.setItem(SESSION_KEY, PASS_HASH);
      setAuthed(true);
    } else {
      setError(true);
      setPw("");
      setChecking(false);
    }
  };

  return (
    <div style={{
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      height:"100vh", background:"#faf9f5", fontFamily:'"Geist", system-ui, sans-serif',
    }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap');`}</style>
      <div style={{
        background:"#fff", border:"0.5px solid rgba(14,10,28,0.10)", borderRadius:12,
        padding:"32px 36px", width:320, boxShadow:"0 1px 2px rgba(14,10,28,0.04), 0 10px 30px -18px rgba(14,10,28,0.14)",
      }}>
        <div style={{display:"flex", flexDirection:"column", alignItems:"center", marginBottom:24}}>
          <img src={SATORI_LOGO} alt="Satori" style={{height:24, marginBottom:16}} />
          <div style={{fontSize:13, fontWeight:600, color:"#0e0a1c"}}>Quote Builder</div>
          <div style={{fontSize:12, color:"rgba(14,10,28,0.56)", marginTop:4}}>Enter password to continue</div>
        </div>
        <form onSubmit={submit}>
          <input
            type="password"
            autoFocus
            value={pw}
            onChange={e => { setPw(e.target.value); setError(false); }}
            placeholder="Password"
            style={{
              width:"100%", padding:"8px 10px", fontSize:13, borderRadius:8, outline:"none",
              border: error ? "1px solid #c0344a" : "0.5px solid rgba(14,10,28,0.18)",
              background:"#f3f0ea", color:"#0e0a1c", boxSizing:"border-box", marginBottom:8,
            }}
          />
          {error && <div style={{fontSize:11, color:"#c0344a", marginBottom:8}}>Incorrect password</div>}
          <button
            type="submit"
            disabled={!pw || checking}
            style={{
              width:"100%", padding:"8px", fontSize:13, fontWeight:600, borderRadius:8, cursor:"pointer",
              background: pw && !checking ? "#6a48f5" : "rgba(106,72,245,0.4)",
              color:"#fff", border:"none", transition:"background 0.15s",
            }}
          >
            {checking ? "Checking…" : "Unlock"}
          </button>
        </form>
      </div>
    </div>
  );
}
