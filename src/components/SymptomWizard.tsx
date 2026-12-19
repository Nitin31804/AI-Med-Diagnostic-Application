/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useState } from "react"
import api from "@/lib/axios"
import { Brain, AlertTriangle, CheckCircle, ChevronRight, ArrowLeft } from "lucide-react"

interface Props { onClose: () => void }

const SYMPTOMS = ["Headache","Nausea","Fatigue","Fever","Chest Pain","Shortness of Breath","Dizziness","Back Pain","Joint Pain","Cough","Sore Throat","Abdominal Pain","Vision Changes","Palpitations","Sweating"]
const DURATIONS = ["Less than 24 hours","1-3 days","3-7 days","1-2 weeks","More than 2 weeks"]

export default function SymptomWizard({ onClose }: Props) {
  const [step, setStep] = useState(1)
  const [chiefComplaint, setChiefComplaint] = useState("")
  const [severity, setSeverity] = useState(5)
  const [duration, setDuration] = useState("")
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [preExistingConditions, setPreExistingConditions] = useState("")
  const [aiResult, setAiResult] = useState<Record<string, any> | null>(null)
  const [loading, setLoading] = useState(false)

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
  }

  const analyze = async () => {
    setStep(4); setLoading(true)
    try {
      const res = await api.post("/api/ai/analyze", {
        chiefComplaint, severity, duration, associatedSymptoms: selectedSymptoms, preExistingConditions
      })
      setAiResult({ ...res.data.data, source: res.data.source, fallbackReason: res.data.fallbackReason })
    } catch {
      setAiResult({ urgency:"MODERATE", recommendation:"Please consult a physician.", explanation:"Could not reach AI service. Please try again.", conditions:[], nextSteps:[], redFlags:[] })
    }
    setLoading(false)
  }

  const urgencyColors: Record<string, string> = {
    CRITICAL: "var(--danger)",
    HIGH: "#f97316",
    MODERATE: "#eab308",
    LOW: "var(--emerald-500)"
  }

  return (
    <div className="wizard-container animate-fade-in">
      <div style={{display:"flex", alignItems:"center", gap:"12px", marginBottom:"28px"}}>
        <button onClick={onClose} style={{background:"var(--gray-100)", border:"none", borderRadius:"8px", padding:"8px 12px", cursor:"pointer", display:"flex", alignItems:"center", gap:"6px", fontSize:"13px", fontWeight:500, color:"var(--text-secondary)"}}>
          <ArrowLeft size={15}/> Back
        </button>
        <div>
          <h2 style={{fontSize:"22px", fontWeight:800, color:"var(--text-primary)", letterSpacing:"-0.4px"}}>AI Symptom Checker</h2>
          <p style={{fontSize:"13px", color:"var(--text-muted)", marginTop:"2px"}}>Powered by Google Gemini AI</p>
        </div>
      </div>

      {/* Step progress */}
      <div className="wizard-steps">
        {["Complaint","Severity","Symptoms","Results"].map((label, i) => (
          <div key={i} className={`wizard-step-dot ${step > i+1 ? "completed" : step === i+1 ? "active" : ""}`}>
            <div className="wizard-step-circle">
              {step > i+1 ? <CheckCircle size={16}/> : i+1}
            </div>
            <span className="wizard-step-label">{label}</span>
          </div>
        ))}
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div className="wizard-card">
          <div className="wizard-card-title">What&apos;s your main concern?</div>
          <div className="wizard-card-subtitle">Describe your primary symptom or complaint in your own words.</div>
          <textarea className="clinical-textarea" rows={4} placeholder="e.g., I have been experiencing a severe throbbing headache on the right side of my head for the past 2 days..."
            value={chiefComplaint} onChange={e => setChiefComplaint(e.target.value)} />
          <div className="wizard-actions">
            <button className="btn-wizard-next" onClick={() => setStep(2)} disabled={chiefComplaint.trim().length < 10}>
              Continue <ChevronRight size={17}/>
            </button>
          </div>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div className="wizard-card">
          <div className="wizard-card-title">Rate your discomfort</div>
          <div className="wizard-card-subtitle">On a scale of 1 (mild) to 10 (severe), how would you rate your symptoms?</div>
          <div style={{textAlign:"center", margin:"20px 0"}}>
            <div style={{fontSize:"72px", fontWeight:900, color: severity >= 7 ? "var(--danger)" : severity >= 4 ? "var(--warning)" : "var(--success)", lineHeight:1, letterSpacing:"-4px"}}>{severity}</div>
            <div style={{fontSize:"14px", color:"var(--text-muted)", marginTop:"8px"}}>
              {severity <= 3 ? "Mild" : severity <= 6 ? "Moderate" : severity <= 8 ? "Severe" : "Critical"}
            </div>
          </div>
          <input type="range" min={1} max={10} value={severity} onChange={e => setSeverity(+e.target.value)} className="severity-slider"/>
          <div style={{display:"flex", justifyContent:"space-between", fontSize:"11px", color:"var(--text-muted)", marginTop:"6px"}}>
            <span>1 — Mild</span><span>10 — Critical</span>
          </div>
          <div style={{marginTop:"20px"}}>
            <div style={{fontSize:"13px", fontWeight:600, color:"var(--text-secondary)", marginBottom:"10px"}}>Duration of symptoms</div>
            <div style={{display:"flex", flexDirection:"column", gap:"6px"}}>
              {DURATIONS.map(d => (
                <button key={d} onClick={() => setDuration(d)}
                  style={{padding:"10px 14px", borderRadius:"8px", border:`1.5px solid ${duration===d ? "var(--primary)" : "var(--gray-200)"}`,
                    background: duration===d ? "var(--primary-light)" : "white", color: duration===d ? "var(--primary)" : "var(--text-primary)",
                    fontWeight: duration===d ? 600 : 400, fontSize:"14px", cursor:"pointer", textAlign:"left", transition:"all 0.2s"}}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="wizard-actions">
            <button className="btn-wizard-back" onClick={() => setStep(1)}>← Back</button>
            <button className="btn-wizard-next" onClick={() => setStep(3)} disabled={!duration}>
              Continue <ChevronRight size={17}/>
            </button>
          </div>
        </div>
      )}

      {/* Step 3 */}
      {step === 3 && (
        <div className="wizard-card">
          <div className="wizard-card-title">Associated symptoms</div>
          <div className="wizard-card-subtitle">Select all other symptoms you are currently experiencing.</div>
          <div className="symptom-tags">
            {SYMPTOMS.map(s => (
              <button key={s} className={`symptom-tag ${selectedSymptoms.includes(s) ? "selected" : ""}`} onClick={() => toggleSymptom(s)}>
                {selectedSymptoms.includes(s) && <CheckCircle size={13} style={{marginRight:"4px"}}/>}{s}
              </button>
            ))}
          </div>
          <div style={{marginTop: "20px"}}>
            <label style={{fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)"}}>Any Pre-existing Conditions? (Optional)</label>
            <input 
              type="text" 
              className="clinical-textarea" 
              style={{marginTop: "8px"}}
              placeholder="e.g. Asthma, Diabetes, Heart Disease..." 
              value={preExistingConditions} 
              onChange={e => setPreExistingConditions(e.target.value)} 
            />
            <p style={{fontSize: "12px", color: "var(--text-muted)", marginTop: "4px"}}>
              AI uses this to adjust risk severity safely.
            </p>
          </div>
          <div className="wizard-actions">
            <button className="btn-wizard-back" onClick={() => setStep(2)}>← Back</button>
            <button className="btn-wizard-next" onClick={analyze}>
              <Brain size={17}/> Analyze with Gemini AI
            </button>
          </div>
        </div>
      )}

      {/* Step 4 — Results */}
      {step === 4 && (
        <div>
          {loading ? (
            <div className="ai-panel" style={{padding:"40px", position:"relative", overflow:"hidden"}}>
              <div style={{display:"flex", flexDirection:"column", alignItems:"center", gap:"16px", textAlign:"center"}}>
                
                <div className="scanner-box" style={{height:"120px", width:"200px", border:"1px solid rgba(16, 185, 129, 0.3)", background:"rgba(11, 17, 32, 0.7)"}}>
                  <div className="scanner-line" style={{background:"var(--primary)", boxShadow:"0 0 10px var(--primary), 0 0 20px var(--primary)"}} />
                  <Brain size={48} color="rgba(16, 185, 129, 0.3)" />
                </div>
                
                <div style={{marginTop:"16px"}}>
                  <div style={{color:"white", fontWeight:800, fontSize:"18px", letterSpacing:"-0.5px"}}>Neural Analysis Active</div>
                  <div style={{color:"var(--primary)", fontSize:"12px", marginTop:"6px", fontWeight:700, textTransform:"uppercase", letterSpacing:"1px"}}>Consulting Gemini 1.5 Flash...</div>
                </div>
              </div>
            </div>
          ) : aiResult && (
            <div className="ai-panel animate-fade-in">
              <div className="ai-panel-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div className="ai-panel-title">AI Triage Report</div>
                  <div className="ai-panel-subtitle">
                    {aiResult.source === "fallback"
                      ? "Rule-based fallback (AI service unavailable)"
                      : aiResult.source === "gemini"
                        ? "Generated by Google Gemini"
                        : "Generated by local Ollama triage model"}
                  </div>
                </div>
                <div style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${urgencyColors[aiResult.urgency] || "white"}`, padding: "8px 16px", borderRadius: "8px", color: urgencyColors[aiResult.urgency] || "white", fontWeight: "bold" }}>
                  {aiResult.urgency} Priority
                </div>
              </div>

              {aiResult.source === "fallback" && (
                <div style={{ background: "rgba(245, 158, 11, 0.14)", border: "1px solid rgba(245, 158, 11, 0.4)", padding: "10px 12px", borderRadius: "8px", marginTop: "12px", fontSize: "12px", color: "#fbbf24" }}>
                  <strong>Fallback Mode:</strong> {aiResult.fallbackReason || "Local AI service was unavailable; showing conservative rule-based guidance."}
                </div>
              )}

              {aiResult.safetyDisclaimer && (
                <div style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.3)", padding: "12px", borderRadius: "8px", display: "flex", alignItems: "center", gap: "10px", margin: "16px 0" }}>
                  <AlertTriangle size={18} color="var(--danger)" />
                  <p style={{ color: "var(--danger)", margin: 0, fontSize: "13px", fontWeight: 600 }}>
                    {aiResult.safetyDisclaimer}
                  </p>
                </div>
              )}

              <div className="ai-recommendation">
                <p><strong style={{color:"white"}}>Recommendation:</strong> {aiResult.recommendation}</p>
                <p style={{marginTop:"8px"}}>{aiResult.explanation}</p>
              </div>

              {aiResult.conditions?.length > 0 && (
                <div style={{marginBottom:"16px"}}>
                  <div style={{color:"rgba(255,255,255,0.5)", fontSize:"11px", fontWeight:700, letterSpacing:"1px", textTransform:"uppercase", marginBottom:"10px"}}>Possible Conditions</div>
                  <div className="ai-conditions">
                    {aiResult.conditions.map((c: Record<string, any>, i: number) => (
                      <div className="ai-condition-item" key={i}>
                        <div className="ai-condition-header">
                          <span className="ai-condition-name">{c.name}</span>
                          <span className="ai-condition-prob">{c.probability}%</span>
                        </div>
                        <div className="ai-condition-bar">
                          <div className="ai-condition-fill" style={{width:`${c.probability}%`}}/>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {aiResult.nextSteps?.length > 0 && (
                <div style={{marginBottom:"16px"}}>
                  <div style={{color:"rgba(255,255,255,0.5)", fontSize:"11px", fontWeight:700, letterSpacing:"1px", textTransform:"uppercase", marginBottom:"8px"}}>Next Steps</div>
                  <div className="ai-steps">
                    {aiResult.nextSteps.map((s: string, i: number) => (
                      <div className="ai-step" key={i}><div className="ai-step-num">{i+1}</div><span>{s}</span></div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{display:"flex", gap:"10px", marginTop:"20px", flexWrap:"wrap"}}>
                <button onClick={() => { setStep(1); setAiResult(null); setChiefComplaint(""); setSelectedSymptoms([]); setSeverity(5); setDuration(""); setPreExistingConditions("") }}
                  style={{padding:"10px 20px", background:"rgba(255,255,255,0.1)", color:"white", borderRadius:"8px", fontSize:"13px", fontWeight:600, border:"1px solid rgba(255,255,255,0.15)", cursor:"pointer"}}>
                  Start Over
                </button>
                <button onClick={onClose}
                  style={{padding:"10px 20px", background:"linear-gradient(135deg, var(--primary), var(--accent))", color:"white", borderRadius:"8px", fontSize:"13px", fontWeight:600, border:"none", cursor:"pointer"}}>
                  Return to Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
