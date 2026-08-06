/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/store"
import api from "@/lib/axios"
import { Heart, LogOut, Users, Activity, Shield, Calendar, TestTube, Pill } from "lucide-react"

export default function AdminDashboard() {
  const router = useRouter()
  const { user, logout, isLoading, hydrate } = useAuthStore()
  const [data, setData] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeNav, setActiveNav] = useState("overview")
  
  const [selectedUser, setSelectedUser] = useState<Record<string, unknown> | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)

  const fetchUserDetails = async (id: string) => {
    setDetailsLoading(true)
    try {
      const res = await api.get(`/api/admin/users/${id}/details`)
      setSelectedUser(res.data.data)
    } catch (e) {
      console.error(e)
    } finally {
      setDetailsLoading(false)
    }
  }

  useEffect(() => { hydrate() }, [hydrate])

  useEffect(() => {
    if (!isLoading && !user) { router.replace("/login"); return }
    if (!isLoading && user?.role !== "ADMIN") { router.replace(user?.role === "DOCTOR" ? "/doctor" : "/patient"); return }
    if (!isLoading && user) {
      api.get("/api/admin/dashboard").then(r => {
        setData(r.data)
        setLoading(false)
      }).catch(() => setLoading(false))
    }
  }, [user, isLoading, router])

  if (isLoading || loading) return (
    <div className="spinner-overlay">
      <div className="spinner" />
      <p className="spinner-text">Loading admin dashboard...</p>
    </div>
  )

  const stats = data?.stats || {}
  const users = data?.users || []

  const metrics = [
    { label: "Total Users", value: stats.totalUsers, icon: <Users size={22}/>, cls: "blue" },
    { label: "Patients", value: stats.totalPatients, icon: <Activity size={22}/>, cls: "emerald" },
    { label: "Doctors", value: stats.totalDoctors, icon: <Heart size={22}/>, cls: "rose" },
    { label: "Admins", value: stats.totalAdmins, icon: <Shield size={22}/>, cls: "amber" }
  ]

  const systemMetrics = [
    { label: "Total Appointments", value: stats.totalAppointments, icon: <Calendar size={22}/>, cls: "purple" },
    { label: "Active Prescriptions", value: stats.totalPrescriptions, icon: <Pill size={22}/>, cls: "teal" },
    { label: "Lab Reports Processed", value: stats.totalLabs, icon: <TestTube size={22}/>, cls: "blue" }
  ]

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon" style={{background: "linear-gradient(135deg, #f59e0b, #d97706)"}}><Shield /></div>
            <div className="sidebar-logo-text">
              <h2>AetherMed Admin</h2>
              <p>System Control Panel</p>
            </div>
          </div>
        </div>

        <div className="sidebar-section" style={{marginTop:"20px"}}>
          <div className="sidebar-section-label">Management</div>
          <nav className="sidebar-nav">
            <div className={`sidebar-nav-item ${activeNav === "overview" ? "active" : ""}`} onClick={() => setActiveNav("overview")}>
              <Activity size={18}/> System Overview
            </div>
            <div className={`sidebar-nav-item ${activeNav === "directory" ? "active" : ""}`} onClick={() => setActiveNav("directory")}>
              <Users size={18}/> User Directory
            </div>
          </nav>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-user-avatar" style={{background: "linear-gradient(135deg, #f59e0b, #d97706)"}}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.firstName} {user?.lastName}</div>
            <div className="sidebar-user-role">System Administrator</div>
          </div>
          <button className="sidebar-logout-btn" onClick={logout}><LogOut size={16}/></button>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <header className="page-header">
          <div className="page-header-left">
            <h1>{activeNav === "overview" ? "System Overview" : "User Directory"}</h1>
            <p>{activeNav === "overview" ? "Live health metrics for the AetherMed Pro platform" : "Manage all registered accounts across the platform"}</p>
          </div>
        </header>

        <div className="page-body">
          {activeNav === "overview" ? (
            <div className="animate-fade-in">
              <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px"}}>
                <h2 style={{color: "white", margin: 0, fontSize: "20px"}}>User Demographics</h2>
              </div>
              
              <div className="stats-grid" style={{marginBottom: "32px"}}>
                {metrics.map((v, i) => (
                  <div className="stat-card" key={i}>
                    <div className="stat-icon" style={{
                      background: `rgba(255,255,255,0.1)`, 
                      color: "white"
                    }}>{v.icon}</div>
                    <div className="stat-info">
                      <div className="stat-label">{v.label}</div>
                      <div className="stat-value">{v.value ?? "0"}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px"}}>
                <h2 style={{color: "white", margin: 0, fontSize: "20px"}}>Clinical Activity</h2>
              </div>

              <div className="stats-grid" style={{marginBottom: "32px"}}>
                {systemMetrics.map((v, i) => (
                  <div className="stat-card" key={i}>
                    <div className="stat-icon" style={{
                      background: `rgba(255,255,255,0.1)`, 
                      color: "white"
                    }}>{v.icon}</div>
                    <div className="stat-info">
                      <div className="stat-label">{v.label}</div>
                      <div className="stat-value">{v.value ?? "0"}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="animate-fade-in">
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">User Directory</div>
                    <div className="card-subtitle">Showing {users.length} registered accounts</div>
                  </div>
                </div>
                <div className="card-body" style={{padding: "0"}}>
                  <table style={{width: "100%", borderCollapse: "collapse", marginTop: "16px"}}>
                    <thead>
                      <tr style={{borderBottom: "1px solid var(--gray-200)", background: "rgba(255,255,255,0.02)"}}>
                        <th style={{padding: "16px 24px", textAlign: "left", fontSize: "12px", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase"}}>Name</th>
                        <th style={{padding: "16px 24px", textAlign: "left", fontSize: "12px", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase"}}>Email</th>
                        <th style={{padding: "16px 24px", textAlign: "left", fontSize: "12px", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase"}}>Role</th>
                        <th style={{padding: "16px 24px", textAlign: "left", fontSize: "12px", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase"}}>Registered</th>
                        <th style={{padding: "16px 24px", textAlign: "left", fontSize: "12px", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase"}}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u: Record<string, unknown>, i: number) => (
                        <tr key={i} style={{borderBottom: "1px solid var(--gray-200)", transition: "background 0.2s"}}>
                          <td style={{padding: "16px 24px", fontSize: "14px", fontWeight: 600, color: "var(--text-primary)"}}>{u.firstName} {u.lastName}</td>
                          <td style={{padding: "16px 24px", fontSize: "14px", color: "var(--text-secondary)"}}>{u.email}</td>
                          <td style={{padding: "16px 24px"}}>
                            <span className="badge" style={{
                              background: u.role === "ADMIN" ? "rgba(245, 158, 11, 0.2)" : u.role === "DOCTOR" ? "rgba(59, 130, 246, 0.2)" : "rgba(16, 185, 129, 0.2)",
                              color: u.role === "ADMIN" ? "#fbbf24" : u.role === "DOCTOR" ? "#60a5fa" : "#34d399",
                              border: `1px solid ${u.role === "ADMIN" ? "rgba(245, 158, 11, 0.4)" : u.role === "DOCTOR" ? "rgba(59, 130, 246, 0.4)" : "rgba(16, 185, 129, 0.4)"}`
                            }}>{u.role}</span>
                          </td>
                          <td style={{padding: "16px 24px", fontSize: "13px", color: "var(--text-muted)"}}>
                            {new Date(u.createdAt as string).toLocaleDateString()}
                          </td>
                          <td style={{padding: "16px 24px"}}>
                            <button onClick={() => fetchUserDetails(u.id as string)} style={{padding: "6px 12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "6px", color: "white", cursor: "pointer", fontSize: "12px"}}>View Details</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{maxWidth: "700px", width: "90%"}}>
            <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px"}}>
              <h2 style={{fontSize: "20px", fontWeight: 700}}>
                {selectedUser.firstName as string} {selectedUser.lastName as string}
              </h2>
              <button onClick={() => setSelectedUser(null)} style={{background:"none", border:"none", color:"rgba(255,255,255,0.5)", cursor:"pointer"}}>✕</button>
            </div>
            
            {detailsLoading ? (
              <p>Loading details...</p>
            ) : (
              <div style={{color: "var(--text-secondary)", fontSize: "14px"}}>
                <div style={{marginBottom: "20px"}}>
                  <p><strong>Email:</strong> {selectedUser.email as string}</p>
                  <p><strong>Role:</strong> <span className="badge">{selectedUser.role as string}</span></p>
                  <p><strong>Registered:</strong> {new Date(selectedUser.createdAt as string).toLocaleDateString()}</p>
                </div>

                {selectedUser.role === 'PATIENT' && (selectedUser.patientProfile as Record<string,any>) && (
                  <>
                    <h3 style={{color: "var(--text-primary)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px", marginBottom: "15px"}}>Medical History</h3>
                    <p><strong>Blood Type:</strong> {(selectedUser.patientProfile as Record<string,any>).bloodType || 'N/A'}</p>
                    <p><strong>Allergies:</strong> {(selectedUser.patientProfile as Record<string,any>).allergies || 'None recorded'}</p>
                    <p><strong>History:</strong> {(selectedUser.patientProfile as Record<string,any>).medicalHistory || 'None recorded'}</p>

                    <h3 style={{color: "var(--text-primary)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px", margin: "25px 0 15px"}}>Recent Prescriptions</h3>
                    {(selectedUser.patientProfile as Record<string,any>).prescriptions?.length > 0 ? (
                      <ul style={{listStyle: "none", padding: 0}}>
                        {(selectedUser.patientProfile as Record<string,any>).prescriptions.slice(0,3).map((p: Record<string,any>, i: number) => (
                          <li key={i} style={{background: "rgba(255,255,255,0.03)", padding: "10px", borderRadius: "6px", marginBottom: "10px"}}>
                            <strong>{p.medicationName}</strong> - {p.dosage} ({p.frequency}) <br/>
                            <span style={{fontSize: "12px", color: "rgba(255,255,255,0.4)"}}>Prescribed by Dr. {p.doctor?.user?.lastName} on {new Date(p.createdAt).toLocaleDateString()}</span>
                          </li>
                        ))}
                      </ul>
                    ) : <p>No prescriptions found.</p>}
                  </>
                )}

                {selectedUser.role === 'DOCTOR' && (selectedUser.doctorProfile as Record<string,any>) && (
                  <>
                    <h3 style={{color: "var(--text-primary)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px", marginBottom: "15px"}}>Provider Information</h3>
                    <p><strong>Specialty:</strong> {(selectedUser.doctorProfile as Record<string,any>).specialty}</p>
                    <p><strong>License:</strong> {(selectedUser.doctorProfile as Record<string,any>).licenseNumber}</p>
                    <p><strong>Rating:</strong> {(selectedUser.doctorProfile as Record<string,any>).rating} / 5</p>

                    <h3 style={{color: "var(--text-primary)", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "10px", margin: "25px 0 15px"}}>Scheduled Appointments</h3>
                    {(selectedUser.doctorProfile as Record<string,any>).appointments?.length > 0 ? (
                      <ul style={{listStyle: "none", padding: 0}}>
                        {(selectedUser.doctorProfile as Record<string,any>).appointments.slice(0,5).map((a: Record<string,any>, i: number) => (
                          <li key={i} style={{background: "rgba(255,255,255,0.03)", padding: "10px", borderRadius: "6px", marginBottom: "10px", display: "flex", justifyContent: "space-between"}}>
                            <div>
                              <strong>Patient: {a.patient?.user?.firstName} {a.patient?.user?.lastName}</strong> <br/>
                              <span style={{fontSize: "12px", color: "rgba(255,255,255,0.4)"}}>{a.reason || 'General checkup'}</span>
                            </div>
                            <div style={{textAlign: "right", fontSize: "12px", color: "var(--emerald)"}}>
                              {new Date(a.scheduledAt).toLocaleString()}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : <p>No scheduled appointments.</p>}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
