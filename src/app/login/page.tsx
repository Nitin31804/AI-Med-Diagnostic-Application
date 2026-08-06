"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/store"
import api from "@/lib/axios"
import { Heart } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const { setUser } = useAuthStore()
  const [tab, setTab] = useState<"login" | "register">("login")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Login state
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")

  // Register state
  const [regData, setRegData] = useState({ firstName: "", lastName: "", email: "", password: "", role: "PATIENT" })

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError("")
    try {
      const res = await api.post("/api/auth/login", { email: loginEmail, password: loginPassword })
      setUser(res.data.user)
      const role = res.data.user.role
      router.push(role === "ADMIN" ? "/admin" : role === "DOCTOR" ? "/doctor" : "/patient")
    } catch (err) {
      setError((err as { response?: { data?: { error?: string } } }).response?.data?.error || "Invalid email or password")
    } finally { setLoading(false) }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError("")
    try {
      const res = await api.post("/api/auth/register", regData)
      setUser(res.data.user)
      const role = res.data.user.role
      router.push(role === "ADMIN" ? "/admin" : role === "DOCTOR" ? "/doctor" : "/patient")
    } catch (err) {
      setError((err as { response?: { data?: { error?: string } } }).response?.data?.error || "Registration failed")
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-bg-particles">
        <span /><span /><span /><span />
      </div>

      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <Heart />
          </div>
          <div className="auth-logo-text">
            <h1>AetherMed Pro</h1>
            <p>Hospital Management System</p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div style={{ display:"flex", gap:0, background:"rgba(255,255,255,0.07)", borderRadius:"10px", padding:"4px", marginBottom:"28px" }}>
          {(["login","register"] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setError("") }}
              style={{ flex:1, padding:"8px", borderRadius:"8px", fontSize:"14px", fontWeight:600,
                background: tab===t ? "rgba(26,86,219,0.6)" : "transparent",
                color: tab===t ? "white" : "rgba(255,255,255,0.4)",
                transition:"all 0.2s", border:"none", cursor:"pointer" }}>
              {t === "login" ? "Sign In" : "Register"}
            </button>
          ))}
        </div>

        {tab === "login" ? (
          <>
            <h2 className="auth-title">Welcome back</h2>
            <p className="auth-subtitle">Sign in to access your dashboard</p>
            <form className="auth-form" onSubmit={handleLogin}>
              {error && <div className="form-error">{error}</div>}
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-input" type="email" placeholder="doctor@aethermed.com" value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input className="form-input" type="password" placeholder="••••••••" value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)} required />
              </div>
              <button className="btn-primary" type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign In →"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 className="auth-title">Create Account</h2>
            <p className="auth-subtitle">Join the AetherMed Pro platform</p>
            <form className="auth-form" onSubmit={handleRegister}>
              {error && <div className="form-error">{error}</div>}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">First Name</label>
                  <input className="form-input" type="text" placeholder="John" value={regData.firstName}
                    onChange={e => setRegData({...regData, firstName: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name</label>
                  <input className="form-input" type="text" placeholder="Doe" value={regData.lastName}
                    onChange={e => setRegData({...regData, lastName: e.target.value})} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-input" type="email" placeholder="john@example.com" value={regData.email}
                  onChange={e => setRegData({...regData, email: e.target.value})} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input className="form-input" type="password" placeholder="••••••••" value={regData.password}
                    onChange={e => setRegData({...regData, password: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-select" value={regData.role} onChange={e => setRegData({...regData, role: e.target.value})}>
                    <option value="PATIENT">Patient</option>
                    <option value="DOCTOR">Doctor</option>
                    <option value="ADMIN">Administrator</option>
                  </select>
                </div>
              </div>
              <button className="btn-primary" type="submit" disabled={loading}>
                {loading ? "Creating account..." : "Create Account →"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
