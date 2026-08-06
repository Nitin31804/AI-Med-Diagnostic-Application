/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/store"
import api from "@/lib/axios"
import { Heart, Activity, Droplets, Thermometer, Calendar, FileText, Pill, Brain, LogOut, Home, TestTube, Plus, Bell, CheckCheck } from "lucide-react"
import SymptomWizard from "@/components/SymptomWizard"

export default function PatientDashboard() {
  const router = useRouter()
  const { user, logout, isLoading, hydrate } = useAuthStore()
  const [data, setData] = useState<Record<string, any> | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeNav, setActiveNav] = useState("dashboard")
  const [showWizard, setShowWizard] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [scanModal, setScanModal] = useState(false)
  const [scanResult, setScanResult] = useState<Record<string, any> | null>(null)
  
  // New Interactivity State
  const [showBookModal, setShowBookModal] = useState(false)
  const [showVitalsModal, setShowVitalsModal] = useState(false)
  const [doctors, setDoctors] = useState<Record<string, any>[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  const [showNotifications, setShowNotifications] = useState(false)
  
  const [apptForm, setApptForm] = useState({ doctorId: "", date: "", time: "", reason: "" })
  const [vitalsForm, setVitalsForm] = useState({ hr: "", bp: "", spo2: "", temp: "" })

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/api/clinical/patient/dashboard')
      setData(res.data)
      setLoading(false)
    } catch (e) {
      console.error(e)
      setLoading(false)
    }
  }

  useEffect(() => { hydrate() }, [hydrate])

  useEffect(() => {
    if (!isLoading && !user) { router.replace("/login"); return }
    if (!isLoading && user && (user.role === "DOCTOR" || user.role === "ADMIN")) { router.replace("/doctor"); return }
    if (!isLoading && user) {
      fetchDashboard()
      api.get('/api/clinical/doctors').then(res => setDoctors(res.data)).catch(console.error)
      
      // Polling notifications
      const fetchNotifs = () => api.get('/api/notifications').then(res => setNotifications(res.data)).catch(console.error)
      fetchNotifs()
      const interval = setInterval(fetchNotifs, 60000) // every 1 min
      return () => clearInterval(interval)
    }
  }, [user, isLoading, router])

  if (isLoading || loading) return (
    <div className="spinner-overlay">
      <div className="spinner" />
      <p className="spinner-text">Loading your health dashboard...</p>
    </div>
  )

  const navItems = [
    { id:"dashboard", label:"Dashboard", icon: <Home size={18}/> },
    { id:"symptom", label:"Symptom Checker", icon: <Brain size={18}/>, badge: "AI" },
  ]

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/api/clinical/patient/appointments', apptForm)
      setShowBookModal(false)
      setApptForm({ doctorId: "", date: "", time: "", reason: "" })
      fetchDashboard()
    } catch (e) { console.error(e) }
  }

  const handleLogVitals = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/api/clinical/patient/vitals', vitalsForm)
      setShowVitalsModal(false)
      setVitalsForm({ hr: "", bp: "", spo2: "", temp: "" })
      fetchDashboard()
    } catch (e) { console.error(e) }
  }

  const handleRequestRefill = async (prescriptionId: string) => {
    try {
      await api.post(`/api/clinical/patient/prescriptions/${prescriptionId}/refill`)
      fetchDashboard()
    } catch (e) { console.error(e) }
  }

  const markNotificationRead = async (id: string) => {
    try {
      await api.put(`/api/notifications/${id}/read`)
      setNotifications(prev => prev.filter(n => n.id !== id))
    } catch (e) { console.error(e) }
  }

  const vitalsConfig = [
    { label:"Heart Rate", value: data?.vitals[0]?.value, unit:"bpm", icon: <Heart size={22}/>, cls:"rose" },
    { label:"Blood Pressure", value: data?.vitals[1]?.value, unit:"mmHg", icon: <Activity size={22}/>, cls:"blue" },
    { label:"SpO2", value: data?.vitals[2]?.value, unit:"%", icon: <Droplets size={22}/>, cls:"teal" },
    { label:"Temperature", value: data?.vitals[3]?.value, unit:"°F", icon: <Thermometer size={22}/>, cls:"amber" },
  ]

  const labStatusMap: Record<string, string> = { NORMAL:"badge-normal", ABNORMAL:"badge-abnormal", REVIEW_NEEDED:"badge-review", PENDING:"badge-pending", CRITICAL:"badge-critical" }

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon"><Heart size={20}/></div>
            <div className="sidebar-logo-text">
              <h2>AetherMed Pro</h2>
              <p>Patient Portal</p>
            </div>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-label">Navigation</div>
          <nav className="sidebar-nav">
            {navItems.map(item => (
              <div key={item.id} className={`sidebar-nav-item ${activeNav === item.id ? "active" : ""}`}
                onClick={() => { setActiveNav(item.id); setShowWizard(item.id === "symptom") }}>
                {item.icon}
                <span>{item.label}</span>
                {item.badge && <span className="sidebar-badge">{item.badge}</span>}
              </div>
            ))}
          </nav>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{user?.firstName?.[0]}{user?.lastName?.[0]}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.firstName} {user?.lastName}</div>
            <div className="sidebar-user-role">Patient</div>
          </div>
          <button className="sidebar-logout-btn" onClick={logout} title="Logout"><LogOut size={16}/></button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        <header className="page-header">
          <div className="page-header-left">
            <h1>Health Dashboard</h1>
            <p>Welcome back, {user?.firstName}. Here&apos;s your health overview.</p>
          </div>
          <div className="page-header-right" style={{display:"flex", gap:"10px"}}>
            <input type="file" id="report-upload" style={{display:"none"}} onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              setScanModal(true)
              setIsScanning(true)
              setScanResult(null)
              try {
                const res = await api.post("/api/clinical/patient/scan-report", { fileName: file.name })
                setScanResult(res.data.analysis)
                fetchDashboard()
              } catch (e) { console.error(e) }
              setIsScanning(false)
            }} accept=".pdf,image/*" />
            <div style={{position:"relative"}}>
              <button className="header-btn" onClick={() => setShowNotifications(!showNotifications)}
                style={{background:"rgba(255,255,255,0.05)", border:"1px solid var(--gray-200)", color:"white", width:"36px", height:"36px", borderRadius:"8px", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", transition:"var(--transition)", position:"relative"}}>
                <Bell size={16}/>
                {notifications.length > 0 && (
                  <span style={{position:"absolute", top:"-4px", right:"-4px", background:"#ef4444", color:"white", fontSize:"10px", fontWeight:700, width:"16px", height:"16px", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center"}}>{notifications.length}</span>
                )}
              </button>
              
              {showNotifications && (
                <div style={{position:"absolute", top:"110%", right:0, width:"320px", background:"var(--surface)", border:"1px solid var(--navy-border)", borderRadius:"12px", padding:"12px", zIndex:100, boxShadow:"0 10px 30px rgba(0,0,0,0.5)"}}>
                  <div style={{fontSize:"14px", fontWeight:700, marginBottom:"10px", paddingBottom:"8px", borderBottom:"1px solid var(--gray-200)"}}>Notifications</div>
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
            
            <button className="header-btn" onClick={() => setShowBookModal(true)} 
              style={{background:"var(--accent)", color:"white", border:"none", padding:"9px 18px", borderRadius:"8px", fontSize:"12px", fontWeight:700, letterSpacing:"0.5px", textTransform:"uppercase", display:"flex", alignItems:"center", gap:"8px", cursor:"pointer", boxShadow:"0 0 15px rgba(59, 130, 246, 0.3)"}}>
              <Calendar size={15}/> Book Appointment
            </button>
            <button className="header-btn" onClick={() => setShowWizard(true)}
              style={{background:"linear-gradient(135deg, var(--primary), var(--accent))", color:"white", border:"none", padding:"9px 18px", borderRadius:"8px", fontSize:"12px", fontWeight:700, letterSpacing:"0.5px", textTransform:"uppercase", display:"flex", alignItems:"center", gap:"8px", cursor:"pointer", boxShadow:"0 0 15px var(--primary-glow)"}}>
              <Brain size={15}/> AI Symptom Check
            </button>
          </div>
        </header>

        {/* Scan Modal */}
        {scanModal && (
          <div className="modal-overlay" style={{position:"fixed", top:0, left:0, right:0, bottom:0, background:"rgba(0,0,0,0.8)", zIndex:999, display:"flex", alignItems:"center", justifyContent:"center"}}>
            <div className="modal-content animate-fade-in" style={{background:"var(--surface)", width:"500px", borderRadius:"16px", padding:"30px", border:"1px solid var(--navy-border)"}}>
              {isScanning ? (
                <div style={{textAlign:"center"}}>
                  <div className="spinner" style={{width:"50px", height:"50px", borderTopColor:"var(--emerald-500)", margin:"0 auto 20px"}}/>
                  <h3 style={{color:"white", marginBottom:"8px"}}>AI Vision Scanner Active</h3>
                  <p style={{color:"var(--text-muted)", fontSize:"13px"}}>Gemini is analyzing the uploaded medical report...</p>
                </div>
              ) : scanResult ? (
                <div>
                  <div style={{display:"flex", alignItems:"center", gap:"10px", marginBottom:"20px"}}>
                    <div style={{background:"rgba(16, 185, 129, 0.1)", color:"var(--emerald-500)", padding:"10px", borderRadius:"12px"}}><Brain size={24}/></div>
                    <div>
                      <h3 style={{color:"white", margin:0}}>Scan Complete</h3>
                      <p style={{color:"var(--text-muted)", fontSize:"12px", margin:0}}>{scanResult.summary}</p>
                    </div>
                  </div>
                  
                  <div style={{background:"rgba(239, 68, 68, 0.05)", border:"1px solid rgba(239, 68, 68, 0.2)", borderRadius:"8px", padding:"16px", marginBottom:"16px"}}>
                    <h4 style={{color:"var(--danger)", fontSize:"12px", textTransform:"uppercase", letterSpacing:"1px", margin:"0 0 10px 0"}}>Issues Detected</h4>
                    <ul style={{color:"var(--text-primary)", fontSize:"13px", margin:0, paddingLeft:"20px", display:"flex", flexDirection:"column", gap:"8px"}}>
                      {scanResult.issuesFound.map((issue: string, i: number) => <li key={i}>{issue}</li>)}
                    </ul>
                  </div>

                  <div style={{background:"rgba(255,255,255,0.05)", borderRadius:"8px", padding:"16px", marginBottom:"24px"}}>
                    <h4 style={{color:"var(--text-muted)", fontSize:"12px", textTransform:"uppercase", letterSpacing:"1px", margin:"0 0 8px 0"}}>AI Recommendation</h4>
                    <p style={{color:"white", fontSize:"13px", margin:0}}>{scanResult.recommendation}</p>
                  </div>

                  <button onClick={() => setScanModal(false)} style={{width:"100%", padding:"12px", background:"var(--emerald-500)", color:"white", border:"none", borderRadius:"8px", fontWeight:600, cursor:"pointer"}}>
                    Save to Dashboard
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {showWizard ? (
          <div className="page-body">
            <SymptomWizard onClose={() => { setShowWizard(false); setActiveNav("dashboard") }} />
          </div>
        ) : (
          <div className="page-body">
            
            {activeNav === "dashboard" && (
              <>
                <div className="card" style={{background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(4, 120, 87, 0.2))", border: "1px solid rgba(16, 185, 129, 0.3)", marginBottom: "24px"}}>
              <div className="card-body" style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                <div>
                  <h2 style={{color: "var(--emerald-500)", margin: "0 0 8px 0", fontSize: "18px"}}>Got physical lab results?</h2>
                  <p style={{color: "var(--text-muted)", margin: 0, fontSize: "14px"}}>Upload a photo or PDF of your medical report and let Gemini AI instantly analyze the results for you.</p>
                </div>
                <button className="header-btn" onClick={() => document.getElementById("report-upload")?.click()} 
                  style={{background:"var(--emerald-500)", color:"white", border:"none", padding:"12px 24px", borderRadius:"8px", fontSize:"14px", fontWeight:600, display:"flex", alignItems:"center", gap:"8px", cursor:"pointer", whiteSpace: "nowrap"}}>
                  <FileText size={18}/> Upload & Scan Document
                </button>
              </div>
            </div>

            {/* Vitals */}
            <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px"}}>
              <h2 style={{color: "white", margin: 0, fontSize: "20px"}}>Current Vitals</h2>
              <button className="header-btn header-btn-primary" onClick={() => setShowVitalsModal(true)} style={{fontSize:"12px", padding:"6px 16px"}}>
                Log Vitals
              </button>
            </div>
            
            <div className="stats-grid">
              {vitalsConfig.map((v, i) => (
                <div className="stat-card" key={i} style={{flexDirection:"column", alignItems:"center", textAlign:"center", padding:"32px", position:"relative", overflow:"hidden", border:"1px solid rgba(255,255,255,0.05)"}}>
                  <div className="scanner-line" style={{background:"var(--primary)", boxShadow:"0 0 10px var(--primary)", opacity: 0.5}} />
                  <div className="accuracy-ring" style={{width:"80px", height:"80px", border:`4px solid rgba(255,255,255,0.05)`, borderTopColor: "var(--primary)", color:"white", marginBottom:"16px", boxShadow:`0 0 30px rgba(16, 185, 129, 0.15)`, animation:"pulse-ring 3s infinite alternate"}}>
                    {v.icon}
                  </div>
                  <div className="stat-info" style={{alignItems:"center"}}>
                    <div className="stat-label" style={{color:"var(--text-muted)"}}>{v.label}</div>
                    <div className="stat-value" style={{color:"white", fontSize:"36px", margin:"8px 0 4px", textShadow:"0 0 20px rgba(255,255,255,0.3)"}}>{v.value ?? "—"}</div>
                    <div className="stat-unit">{v.unit}</div>
                  </div>
                </div>
              ))}
            </div>
              </>
            )}

            <div className="dashboard-grid" style={activeNav !== "dashboard" ? { gridTemplateColumns: "1fr" } : {}}>
              {/* Appointments + Prescriptions */}
              {(activeNav === "dashboard" || activeNav === "appointments" || activeNav === "prescriptions") && (
              <div style={{display:"flex", flexDirection:"column", gap:"24px"}}>
                {(activeNav === "dashboard" || activeNav === "appointments") && (
                <div className="card animate-fade-in">
                  <div className="card-header">
                    <div>
                      <div className="card-title">Upcoming Appointments</div>
                      <div className="card-subtitle">{data?.appointments?.length || 0} scheduled</div>
                    </div>
                    <button className="header-btn header-btn-ghost" onClick={() => setShowBookModal(true)} style={{fontSize:"12px", padding:"6px 12px"}}>
                      <Plus size={13}/> Book
                    </button>
                  </div>
                  <div className="card-body">
                    {data?.appointments?.length === 0 && (
                      <div className="empty-state">
                        <div className="empty-state-icon"><Calendar size={28}/></div>
                        <h3>No Upcoming Appointments</h3>
                        <p>You have no scheduled visits. Book one to get started.</p>
                      </div>
                    )}
                    {data?.appointments?.map((a: Record<string, any>, i: number) => (
                      <div className="appointment-card" key={i} style={{marginBottom:"10px"}}>
                        <div className="appt-avatar">{a.doctor?.[0]}</div>
                        <div className="appt-info">
                          <div className="appt-doctor">{a.doctor}</div>
                          <div className="appt-specialty">{a.specialty} · {a.location}</div>
                        </div>
                        <div className="appt-time">
                          <div className="appt-date">{a.date}</div>
                          <div className="appt-hour">{a.time}</div>
                          <span className={`badge badge-${a.status.toLowerCase()}`} style={{marginTop:"4px"}}>{a.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                )}

                {(activeNav === "dashboard" || activeNav === "prescriptions") && (
                <div className="card animate-fade-in">
                  <div className="card-header">
                    <div>
                      <div className="card-title">Active Prescriptions</div>
                      <div className="card-subtitle">{data?.prescriptions?.length || 0} medications</div>
                    </div>
                  </div>
                  <div className="card-body">
                    {data?.prescriptions?.length === 0 ? (
                      <div className="empty-state" style={{padding:"24px"}}>
                        <div className="empty-state-icon"><Pill size={24}/></div>
                        <h3>No Active Prescriptions</h3>
                      </div>
                    ) : (
                      <div className="rx-list">
                        {data?.prescriptions?.map((p: Record<string, any>, i: number) => (
                          <div className="rx-item" key={i}>
                            <div className="rx-icon-wrap"><Pill size={18}/></div>
                            <div>
                              <div className="rx-med-name">{p.name}</div>
                              <div className="rx-med-details">{p.dosage} · {p.frequency}</div>
                            </div>
                            {p.refillRequested ? (
                                <span className="badge badge-pending" style={{marginLeft:"auto"}}>Refill Pending</span>
                              ) : (
                                <button className="header-btn header-btn-ghost" onClick={() => handleRequestRefill(p.id)} style={{marginLeft:"auto", fontSize:"12px", padding:"4px 10px"}}>
                                  Request Refill
                                </button>
                              )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                )}
              </div>
              )}

              {/* Right Column: Lab Reports */}
              {(activeNav === "dashboard" || activeNav === "reports") && (
              <div style={{display:"flex", flexDirection:"column", gap:"24px"}}>
                <div className="card animate-fade-in">
                  <div className="card-header">
                    <div>
                      <div className="card-title">Lab Reports</div>
                      <div className="card-subtitle">Recent results</div>
                    </div>
                  </div>
                  <div className="card-body">
                    {data?.labs?.length === 0 && (
                      <div className="empty-state">
                        <div className="empty-state-icon"><TestTube size={24}/></div>
                        <h3>No Lab Reports</h3>
                      </div>
                    )}
                    {data?.labs?.map((l: Record<string, any>, i: number) => (
                      <div className="lab-item" key={i}>
                        <div className="lab-icon-wrap"><FileText size={18}/></div>
                        <div className="lab-info">
                          <div className="lab-name">{l.name}</div>
                          <div className="lab-date">{l.date} · {l.category}</div>
                        </div>
                        <span className={`badge ${labStatusMap[l.status] || "badge-pending"}`}>{l.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Health Profile Card */}
                {activeNav === "dashboard" && (
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">Health Profile</div>
                  </div>
                  <div className="card-body">
                    {[
                      { label:"Age", value: data?.profile?.age ? `${data.profile.age} years` : "Not recorded" },
                      { label:"Blood Type", value: data?.profile?.bloodType || "Not recorded" },
                      { label:"Allergies", value: data?.profile?.allergies || "None known" },
                      { label:"Medical History", value: data?.profile?.medicalHistory || "No history" },
                    ].map((row, i) => (
                      <div key={i} style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"10px 0", borderBottom: i < 2 ? "1px solid var(--gray-100)" : "none"}}>
                        <span style={{fontSize:"12px", color:"var(--text-muted)", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.3px"}}>{row.label}</span>
                        <span style={{fontSize:"13px", color:"var(--text-primary)", fontWeight:500, textAlign:"right", maxWidth:"60%"}}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
                )}
              </div>
              )}
            </div>
          </div>
        )}
        {/* Modals */}
        {showBookModal && (
          <div className="modal-overlay">
            <div className="modal-content animate-fade-in" style={{maxWidth: "400px"}}>
              <h3 style={{marginTop:0}}>Book Appointment</h3>
              <form onSubmit={handleBookAppointment} style={{display:"flex", flexDirection:"column", gap:"15px"}}>
                <div>
                  <label style={{display:"block", marginBottom:"5px", fontSize:"13px", color:"var(--text-muted)"}}>Doctor</label>
                  <select required className="input-field" value={apptForm.doctorId} onChange={e => setApptForm({...apptForm, doctorId: e.target.value})}>
                    <option value="">Select Doctor</option>
                    {doctors.map(d => <option key={d.id} value={d.id}>{d.name} ({d.specialty})</option>)}
                  </select>
                </div>
                <div style={{display:"flex", gap:"15px"}}>
                  <div style={{flex:1}}>
                    <label style={{display:"block", marginBottom:"5px", fontSize:"13px", color:"var(--text-muted)"}}>Date</label>
                    <input type="date" required className="input-field" value={apptForm.date} onChange={e => setApptForm({...apptForm, date: e.target.value})} />
                  </div>
                  <div style={{flex:1}}>
                    <label style={{display:"block", marginBottom:"5px", fontSize:"13px", color:"var(--text-muted)"}}>Time</label>
                    <input type="time" required className="input-field" value={apptForm.time} onChange={e => setApptForm({...apptForm, time: e.target.value})} />
                  </div>
                </div>
                <div>
                  <label style={{display:"block", marginBottom:"5px", fontSize:"13px", color:"var(--text-muted)"}}>Reason for Visit</label>
                  <input type="text" required className="input-field" placeholder="e.g. Annual Checkup" value={apptForm.reason} onChange={e => setApptForm({...apptForm, reason: e.target.value})} />
                </div>
                <div style={{display:"flex", justifyContent:"flex-end", gap:"10px", marginTop:"10px"}}>
                  <button type="button" className="btn-wizard-back" onClick={() => setShowBookModal(false)}>Cancel</button>
                  <button type="submit" className="btn-wizard-next">Confirm Booking</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showVitalsModal && (
          <div className="modal-overlay">
            <div className="modal-content animate-fade-in" style={{maxWidth: "400px"}}>
              <h3 style={{marginTop:0}}>Log Daily Vitals</h3>
              <form onSubmit={handleLogVitals} style={{display:"flex", flexDirection:"column", gap:"15px"}}>
                <div style={{display:"flex", gap:"15px"}}>
                  <div style={{flex:1}}>
                    <label style={{display:"block", marginBottom:"5px", fontSize:"13px", color:"var(--text-muted)"}}>Heart Rate (bpm)</label>
                    <input type="number" required className="input-field" placeholder="e.g. 72" value={vitalsForm.hr} onChange={e => setVitalsForm({...vitalsForm, hr: e.target.value})} />
                  </div>
                  <div style={{flex:1}}>
                    <label style={{display:"block", marginBottom:"5px", fontSize:"13px", color:"var(--text-muted)"}}>Blood Pressure</label>
                    <input type="text" required className="input-field" placeholder="e.g. 120/80" value={vitalsForm.bp} onChange={e => setVitalsForm({...vitalsForm, bp: e.target.value})} />
                  </div>
                </div>
                <div style={{display:"flex", gap:"15px"}}>
                  <div style={{flex:1}}>
                    <label style={{display:"block", marginBottom:"5px", fontSize:"13px", color:"var(--text-muted)"}}>SpO2 (%)</label>
                    <input type="number" required className="input-field" placeholder="e.g. 98" value={vitalsForm.spo2} onChange={e => setVitalsForm({...vitalsForm, spo2: e.target.value})} />
                  </div>
                  <div style={{flex:1}}>
                    <label style={{display:"block", marginBottom:"5px", fontSize:"13px", color:"var(--text-muted)"}}>Temp (°F)</label>
                    <input type="number" step="0.1" required className="input-field" placeholder="e.g. 98.6" value={vitalsForm.temp} onChange={e => setVitalsForm({...vitalsForm, temp: e.target.value})} />
                  </div>
                </div>
                <div style={{display:"flex", justifyContent:"flex-end", gap:"10px", marginTop:"10px"}}>
                  <button type="button" className="btn-wizard-back" onClick={() => setShowVitalsModal(false)}>Cancel</button>
                  <button type="submit" className="btn-wizard-next">Save Vitals</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
