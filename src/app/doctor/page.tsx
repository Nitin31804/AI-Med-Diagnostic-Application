/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/store"
import api from "@/lib/axios"
import { Heart, LogOut, Brain, FileText, Pill, TestTube, Search, Clock, User, AlertTriangle, CheckCircle, Save, Plus, Bell, CheckCheck } from "lucide-react"

type Tab = "ai" | "notes" | "prescriptions" | "labs"

export default function DoctorWorkspace() {
  const router = useRouter()
  const { user, logout, isLoading, hydrate } = useAuthStore()
  const [queue, setQueue] = useState<Record<string, any>[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>("ai")
  const [search, setSearch] = useState("")

  // AI state
  const [aiResult, setAiResult] = useState<Record<string, any> | null>(null)
  const [aiLoading, setAiLoading] = useState(false)

  // Notes state
  const [notes, setNotes] = useState("")
  const [notesSaved, setNotesSaved] = useState(false)

  // Prescription state
  const [rxForm, setRxForm] = useState({ medicationName:"", dosage:"", frequency:"", duration:"" })
  const [rxSaved, setRxSaved] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => { hydrate() }, [hydrate])

  useEffect(() => {
    if (!isLoading && !user) { router.replace("/login"); return }
    if (!isLoading && user?.role === "PATIENT") { router.replace("/patient"); return }
    if (!isLoading && user) {
      api.get("/api/clinical/doctor/queue").then(r => {
        setQueue(r.data)
        if (r.data.length > 0) setSelectedId(r.data[0].id)
        setLoading(false)
      }).catch(() => setLoading(false))

      // Polling notifications
      const fetchNotifs = () => api.get('/api/notifications').then(res => setNotifications(res.data)).catch(console.error)
      fetchNotifs()
      const interval = setInterval(fetchNotifs, 60000)
      return () => clearInterval(interval)
    }
  }, [user, isLoading, router])

  const markNotificationRead = async (id: string) => {
    try {
      await api.put(`/api/notifications/${id}/read`)
      setNotifications(prev => prev.filter(n => n.id !== id))
    } catch (e) { console.error(e) }
  }

  const patient = queue.find(p => p.id === selectedId)
  const filtered = queue.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))

  const getSeverityClass = (s: number) => s >= 7 ? "severity-high" : s >= 4 ? "severity-medium" : "severity-low"

  const runAIAnalysis = async () => {
    if (!patient) return
    setAiLoading(true); setAiResult(null)
    try {
      const res = await api.post("/api/ai/analyze", {
        chiefComplaint: patient.triage.chiefComplaint,
        severity: patient.triage.severity,
        duration: patient.triage.duration,
        associatedSymptoms: patient.triage.symptoms,
      })
      setAiResult({ ...res.data.data, source: res.data.source, fallbackReason: res.data.fallbackReason })
    } catch { setAiResult(null) }
    setAiLoading(false)
  }

  const saveNotes = () => { setNotesSaved(true); setTimeout(() => setNotesSaved(false), 2000) }
  const saveRx = () => { setRxSaved(true); setRxForm({ medicationName:"", dosage:"", frequency:"", duration:"" }); setTimeout(() => setRxSaved(false), 2000) }

  const labStatusMap: Record<string, string> = { NORMAL:"badge-normal", ABNORMAL:"badge-abnormal", REVIEW_NEEDED:"badge-review", PENDING:"badge-pending", CRITICAL:"badge-critical" }

  if (isLoading || loading) return (
    <div className="spinner-overlay">
      <div className="spinner" />
      <p className="spinner-text">Loading patient queue...</p>
    </div>
  )

  return (
    <div className="workspace-shell">
      {/* Queue Sidebar */}
      <div className="queue-sidebar">
        <div className="queue-sidebar-header">
          <div style={{display:"flex", alignItems:"center", gap:"10px", marginBottom:"4px"}}>
            <div className="sidebar-logo-icon" style={{width:"34px",height:"34px"}}><Heart size={18}/></div>
            <div>
              <div style={{color:"white", fontSize:"14px", fontWeight:700}}>AetherMed Pro</div>
              <div style={{color:"rgba(255,255,255,0.4)", fontSize:"11px"}}>Dr. {user?.lastName}</div>
            </div>
          </div>
          <div className="queue-count" style={{marginTop:"12px"}}>
            <span style={{color:"white", fontWeight:600}}>{queue.length}</span> patients in queue
          </div>
        </div>

        <div className="queue-search">
          <div style={{position:"relative"}}>
            <Search size={14} style={{position:"absolute", left:"10px", top:"50%", transform:"translateY(-50%)", color:"rgba(255,255,255,0.25)"}}/>
            <input className="queue-search-input" style={{paddingLeft:"30px"}} placeholder="Search patients..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="queue-list">
          {filtered.length === 0 && (
            <div style={{padding:"32px 16px", textAlign:"center", color:"rgba(255,255,255,0.3)", fontSize:"13px"}}>No patients found</div>
          )}
          {filtered.map(p => (
            <div key={p.id} className={`queue-patient-card ${selectedId === p.id ? "active" : ""}`}
              onClick={() => { setSelectedId(p.id); setAiResult(null); setActiveTab("ai") }}>
              <div className="queue-patient-header">
                <div className="queue-patient-avatar">{p.name?.[0]}{p.name?.split(" ")[1]?.[0]}</div>
                <div style={{flex:1}}>
                  <div className="queue-patient-name">{p.name}</div>
                  <div className="queue-patient-meta">{p.age ? `${p.age} yrs` : "Age unknown"} · {p.gender} · {p.bloodType}</div>
                </div>
                <div className="queue-patient-time"><Clock size={11} style={{display:"inline"}}/> {p.time}</div>
              </div>
              <div style={{display:"flex", alignItems:"center", gap:"6px", marginTop:"6px"}}>
                <span className={`badge ${labStatusMap[p.status] || "badge-pending"}`}>{p.status?.replace("_"," ")}</span>
                <span className={`severity-pill ${getSeverityClass(p.triage?.severity)}`}>
                  Sev {p.triage?.severity}/10
                </span>
              </div>
              <div className="queue-patient-complaint">{p.triage?.chiefComplaint}</div>
            </div>
          ))}
        </div>

        <div style={{padding:"12px 16px", borderTop:"1px solid var(--navy-border)"}}>
          <div style={{display:"flex", alignItems:"center", gap:"8px"}}>
            <div className="sidebar-user-avatar">{user?.firstName?.[0]}{user?.lastName?.[0]}</div>
            <div style={{flex:1}}>
              <div style={{color:"white", fontSize:"12px", fontWeight:600}}>Dr. {user?.firstName} {user?.lastName}</div>
              <div style={{color:"rgba(255,255,255,0.4)", fontSize:"11px"}}>Attending Physician</div>
            </div>
            
            <div style={{position:"relative"}}>
              <button className="sidebar-logout-btn" onClick={() => setShowNotifications(!showNotifications)} style={{marginRight:"4px"}}>
                <Bell size={15}/>
                {notifications.length > 0 && (
                  <span style={{position:"absolute", top:"-4px", right:"-4px", background:"#ef4444", color:"white", fontSize:"9px", fontWeight:700, width:"14px", height:"14px", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center"}}>{notifications.length}</span>
                )}
              </button>
              
              {showNotifications && (
                <div style={{position:"absolute", bottom:"120%", left:0, width:"320px", background:"var(--surface)", border:"1px solid var(--navy-border)", borderRadius:"12px", padding:"12px", zIndex:100, boxShadow:"0 10px 30px rgba(0,0,0,0.5)"}}>
                  <div style={{fontSize:"14px", fontWeight:700, marginBottom:"10px", paddingBottom:"8px", borderBottom:"1px solid var(--gray-200)", color:"white"}}>Notifications</div>
                  {notifications.length === 0 ? (
                    <div style={{fontSize:"13px", color:"var(--text-muted)", textAlign:"center", padding:"16px 0"}}>You&apos;re all caught up!</div>
                  ) : (
                    <div style={{display:"flex", flexDirection:"column", gap:"8px", maxHeight:"300px", overflowY:"auto"}}>
                      {notifications.map(n => (
                        <div key={n.id} style={{background:"rgba(255,255,255,0.05)", borderRadius:"8px", padding:"10px", display:"flex", justifyContent:"space-between", gap:"10px", alignItems:"flex-start"}}>
                          <div>
                            <div style={{fontSize:"13px", fontWeight:600, color: n.type === 'URGENT' ? '#fca5a5' : 'white'}}>{n.title}</div>
                            <div style={{fontSize:"12px", color:"var(--text-muted)", marginTop:"4px", lineHeight:1.4}}>{n.message}</div>
                          </div>
                          <button onClick={() => markNotificationRead(n.id)} style={{background:"none", border:"none", cursor:"pointer", color:"var(--accent)", padding:"4px", borderRadius:"4px"}} title="Mark as read"><CheckCheck size={14}/></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button className="sidebar-logout-btn" onClick={logout}><LogOut size={15}/></button>
          </div>
        </div>
      </div>

      {/* Clinical Panel */}
      <div className="clinical-panel">
        {!patient ? (
          <div className="empty-state" style={{height:"100%"}}>
            <div className="empty-state-icon"><User size={28}/></div>
            <h3>No Patient Selected</h3>
            <p>Select a patient from the queue to begin the clinical review.</p>
          </div>
        ) : (
          <>
            <div className="clinical-header">
              <div>
                <div className="clinical-patient-name">{patient.name}</div>
                <div className="clinical-patient-meta">
                  {patient.age ? `${patient.age} years old · ` : ""}{patient.gender} · Blood Type: {patient.bloodType} · {patient.reason}
                </div>
              </div>
              <div style={{display:"flex", gap:"8px", flexWrap:"wrap", margin:"0 16px"}}>
                {[["HR","72 bpm"],["BP","120/80"],["SpO2","98%"],["Temp","98.6°F"]].map(([k,v]) => (
                  <div key={k} style={{background:"var(--gray-100)", borderRadius:"8px", padding:"6px 12px", textAlign:"center"}}>
                    <div style={{fontSize:"10px", color:"var(--text-muted)", fontWeight:600}}>{k}</div>
                    <div style={{fontSize:"13px", fontWeight:700, color:"var(--text-primary)"}}>{v}</div>
                  </div>
                ))}
              </div>
              <div className="clinical-header-actions">
                <span className={`badge ${labStatusMap[patient.status] || "badge-pending"}`} style={{fontSize:"12px"}}>
                  {patient.status?.replace("_"," ")}
                </span>
              </div>
            </div>

            {/* Tabs */}
            <div className="clinical-tabs">
              {([
                ["ai","AI Diagnosis", <Brain key="ai" size={15}/>],
                ["notes","Clinical Notes", <FileText key="notes" size={15}/>],
                ["prescriptions","Prescriptions", <Pill key="prescriptions" size={15}/>],
                ["labs","Lab Reports", <TestTube key="labs" size={15}/>],
              ] as [Tab, string, React.ReactNode][]).map(([id, label, icon]) => (
                <div key={id} className={`clinical-tab ${activeTab===id?"active":""}`} onClick={() => setActiveTab(id)}>
                  {icon} {label}
                </div>
              ))}
            </div>

            <div className="clinical-body">

              {/* AI TAB */}
              {activeTab === "ai" && (
                <div style={{display:"flex", flexDirection:"column", gap:"16px"}}>
                  <div className="card" style={{padding:"20px"}}>
                    <div style={{display:"flex", alignItems:"flex-start", gap:"12px", marginBottom:"16px"}}>
                      <div style={{flex:1}}>
                        <div style={{fontSize:"14px", fontWeight:700, color:"var(--text-primary)", marginBottom:"4px"}}>
                          Chief Complaint
                        </div>
                        <div style={{fontSize:"14px", color:"var(--text-secondary)", lineHeight:1.6}}>
                          {patient.triage.chiefComplaint}
                        </div>
                        <div style={{display:"flex", gap:"8px", marginTop:"10px", flexWrap:"wrap"}}>
                          {patient.triage.symptoms?.map((s: string, i: number) => (
                            <span key={i} style={{background:"var(--primary-light)", color:"var(--primary)", fontSize:"12px", fontWeight:600, padding:"3px 10px", borderRadius:"99px"}}>{s}</span>
                          ))}
                        </div>
                      </div>
                      <div style={{display:"flex", flexDirection:"column", gap:"6px", textAlign:"center"}}>
                        <div style={{fontSize:"11px", color:"var(--text-muted)", fontWeight:600}}>SEVERITY</div>
                        <div style={{fontSize:"28px", fontWeight:900, color: patient.triage.severity >= 7 ? "var(--danger)" : patient.triage.severity >= 4 ? "var(--warning)" : "var(--success)"}}>{patient.triage.severity}</div>
                        <div style={{fontSize:"11px", color:"var(--text-muted)"}}>out of 10</div>
                      </div>
                    </div>
                    <button onClick={runAIAnalysis} disabled={aiLoading}
                      style={{padding:"11px 24px", background:"linear-gradient(135deg, var(--primary), var(--accent))", color:"white", fontWeight:700, fontSize:"14px", borderRadius:"10px", display:"flex", alignItems:"center", gap:"8px", border:"none", cursor:"pointer", opacity: aiLoading ? 0.7 : 1, transition:"all 0.2s"}}>
                      <Brain size={16}/>
                      {aiLoading ? "Analyzing symptoms..." : "Run AI Triage Analysis"}
                    </button>
                  </div>

                  {aiLoading && (
                    <div className="ai-panel">
                      <div style={{display:"flex", alignItems:"center", gap:"12px"}}>
                        <div className="spinner" style={{borderTopColor:"var(--accent)"}}/>
                        <div>
                          <div style={{color:"white", fontWeight:600}}>AI Triage Analyzing Symptoms</div>
                          <div style={{color:"rgba(255,255,255,0.5)", fontSize:"12px", marginTop:"2px"}}>Processing clinical data via AI triage engine...</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {aiResult && (
                    <div className="ai-panel animate-fade-in">
                      <div className="ai-panel-header">
                        <div className="ai-panel-icon"><Brain size={20}/></div>
                        <div>
                          <div className="ai-panel-title">AI Clinical Triage Analysis</div>
                          <div className="ai-panel-subtitle">
                            {aiResult.source === "fallback"
                              ? "Rule-based fallback (AI unavailable)"
                              : aiResult.source === "gemini"
                                ? "Powered by Google Gemini"
                                : "Powered by local Ollama triage model"}
                          </div>
                        </div>
                      </div>

                      {aiResult.source === "fallback" && (
                        <div style={{background:"rgba(245, 158, 11, 0.14)", border:"1px solid rgba(245, 158, 11, 0.4)", padding:"10px 12px", borderRadius:"8px", marginBottom:"12px", fontSize:"12px", color:"#fbbf24"}}>
                          <strong>Fallback Mode:</strong> {aiResult.fallbackReason || "Local AI service was unavailable; showing conservative rule-based guidance."}
                        </div>
                      )}

                      <span className={`ai-urgency-badge ai-urgency-${aiResult.urgency}`}>
                        <AlertTriangle size={12}/> {aiResult.urgency} Priority
                      </span>

                      <div className="ai-recommendation">
                        <p><strong style={{color:"white"}}>Recommendation:</strong> {aiResult.recommendation}</p>
                        <p style={{marginTop:"8px"}}>{aiResult.explanation}</p>
                      </div>

                      {aiResult.conditions?.length > 0 && (
                        <div style={{marginBottom:"16px"}}>
                          <div style={{color:"rgba(255,255,255,0.5)", fontSize:"11px", fontWeight:700, letterSpacing:"1px", textTransform:"uppercase", marginBottom:"10px"}}>Differential Diagnosis</div>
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
                                {c.description && <div style={{fontSize:"11px", color:"rgba(255,255,255,0.4)", marginTop:"4px"}}>{c.description}</div>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {aiResult.nextSteps?.length > 0 && (
                        <div>
                          <div style={{color:"rgba(255,255,255,0.5)", fontSize:"11px", fontWeight:700, letterSpacing:"1px", textTransform:"uppercase", marginBottom:"8px"}}>Recommended Next Steps</div>
                          <div className="ai-steps">
                            {aiResult.nextSteps.map((s: string, i: number) => (
                              <div className="ai-step" key={i}>
                                <div className="ai-step-num">{i+1}</div>
                                <span>{s}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* NOTES TAB */}
              {activeTab === "notes" && (
                <div>
                  <div style={{marginBottom:"16px"}}>
                    <div style={{fontSize:"15px", fontWeight:700, color:"var(--text-primary)", marginBottom:"4px"}}>Clinical Notes</div>
                    <div style={{fontSize:"13px", color:"var(--text-muted)"}}>Document your clinical observations for {patient.name}</div>
                  </div>
                  {notesSaved && <div className="success-banner" style={{marginBottom:"12px"}}><CheckCircle size={16}/> Notes saved successfully</div>}
                  <textarea className="clinical-textarea" placeholder="Enter clinical notes... (SOAP format recommended)&#10;&#10;Subjective:&#10;Objective:&#10;Assessment:&#10;Plan:" value={notes || patient.notes}
                    onChange={e => setNotes(e.target.value)} rows={10} />
                  <div style={{marginTop:"16px", display:"flex", gap:"10px"}}>
                    <button className="btn-save" onClick={saveNotes}><Save size={16}/> Save Notes</button>
                  </div>
                </div>
              )}

              {/* PRESCRIPTIONS TAB */}
              {activeTab === "prescriptions" && (
                <div>
                  <div style={{marginBottom:"16px"}}>
                    <div style={{fontSize:"15px", fontWeight:700, color:"var(--text-primary)", marginBottom:"4px"}}>Prescription Pad</div>
                    <div style={{fontSize:"13px", color:"var(--text-muted)"}}>Prescribe medications for {patient.name}</div>
                  </div>
                  {rxSaved && <div className="success-banner" style={{marginBottom:"12px"}}><CheckCircle size={16}/> Prescription saved successfully</div>}
                  <div className="card" style={{padding:"20px", marginBottom:"20px"}}>
                    <div style={{fontSize:"14px", fontWeight:700, marginBottom:"16px"}}>New Prescription</div>
                    <div className="rx-form">
                      {[["Medication Name","medicationName","Sumatriptan"],["Dosage","dosage","50mg"],["Frequency","frequency","Once daily"],["Duration","duration","3 months"]].map(([l,k,p]) => (
                        <div className="rx-form-group" key={k}>
                          <label className="rx-label">{l}</label>
                          <input className="rx-input" placeholder={p} value={(rxForm as Record<string, string>)[k]} onChange={e => setRxForm({...rxForm, [k]: e.target.value})} />
                        </div>
                      ))}
                    </div>
                    <button className="btn-save" style={{marginTop:"16px"}} onClick={saveRx}><Plus size={16}/> Add Prescription</button>
                  </div>
                  <div style={{fontSize:"14px", fontWeight:700, marginBottom:"12px", color:"var(--text-primary)"}}>Current Medications</div>
                  <div className="rx-list">
                    {patient.prescriptions?.length === 0 && (
                      <div className="empty-state"><div className="empty-state-icon"><Pill size={24}/></div><h3>No prescriptions yet</h3></div>
                    )}
                    {patient.prescriptions?.map((p: Record<string, any>, i: number) => (
                      <div className="rx-item" key={i}>
                        <div className="rx-icon-wrap"><Pill size={18}/></div>
                        <div>
                          <div className="rx-med-name">{p.name}</div>
                          <div className="rx-med-details">{p.dosage} · {p.frequency}</div>
                        </div>
                        <span className="badge badge-normal" style={{marginLeft:"auto"}}>Active</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* LABS TAB */}
              {activeTab === "labs" && (
                <div>
                  <div style={{marginBottom:"16px"}}>
                    <div style={{fontSize:"15px", fontWeight:700, color:"var(--text-primary)", marginBottom:"4px"}}>Lab Reports</div>
                    <div style={{fontSize:"13px", color:"var(--text-muted)"}}>Diagnostic results for {patient.name}</div>
                  </div>
                  {patient.labs?.length === 0 ? (
                    <div className="empty-state"><div className="empty-state-icon"><TestTube size={24}/></div><h3>No Lab Reports</h3><p>No laboratory reports on file for this patient.</p></div>
                  ) : (
                    <div style={{display:"flex", flexDirection:"column", gap:"12px"}}>
                      {patient.labs?.map((l: Record<string, any>, i: number) => (
                        <div className="card" key={i} style={{padding:"16px 20px"}}>
                          <div style={{display:"flex", alignItems:"center", gap:"14px"}}>
                            <div className="lab-icon-wrap"><FileText size={18}/></div>
                            <div style={{flex:1}}>
                              <div style={{fontSize:"14px", fontWeight:600, color:"var(--text-primary)"}}>{l.name}</div>
                              <div style={{fontSize:"12px", color:"var(--text-muted)", marginTop:"2px"}}>Performed: {l.date}</div>
                            </div>
                            <span className={`badge ${labStatusMap[l.status] || "badge-pending"}`}>{l.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          </>
        )}
      </div>
    </div>
  )
}
