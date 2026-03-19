import './styles/globals.css'
import React, { useState, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Calendar, Users, FileText, LayoutDashboard, LogOut, Search,
  Bell, ChevronRight, Check, X, Star, Clock, Shield, Download,
  Phone, Activity, Heart, Zap, Plus, ChevronDown, Eye
} from 'lucide-react'

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface User { name: string; email: string; role: 'patient' | 'doctor' | 'admin' }
interface Doctor {
  id: number; name: string; specialty: string; dept: string
  rating: number; reviews: number; status: 'on' | 'busy' | 'off'
  img: string; exp: string; fee: string; nextSlot?: string; bio: string
}
interface Appointment {
  id: string; doctor: string; specialty: string; date: string; time: string
  status: 'Confirmed' | 'Pending' | 'In Progress' | 'Cancelled'; patientId: string; room?: string
}

// ─── DATA ─────────────────────────────────────────────────────────────────────
const DOCTORS: Doctor[] = [
  { id:1, name:'Dr. Amara Osei',   specialty:'Cardiologist',  dept:'Cardiology',   rating:4.9, reviews:312, status:'on',   img:'AO', exp:'14 yrs', fee:'KES 3,500', bio:'Interventional cardiology & heart failure management. Former Aga Khan lead consultant.' },
  { id:2, name:'Dr. Farida Noor',  specialty:'Neurologist',   dept:'Neurology',    rating:4.8, reviews:228, status:'on',   img:'FN', exp:'11 yrs', fee:'KES 4,000', bio:'Stroke treatment and neurological rehabilitation. Research fellow, Nairobi University.' },
  { id:3, name:'Dr. James Mwangi', specialty:'Paediatrician', dept:'Paediatrics',  rating:4.7, reviews:445, status:'busy', img:'JM', exp:'18 yrs', fee:'KES 2,500', nextSlot:'Tomorrow 9AM', bio:'Comprehensive child healthcare from infancy through adolescence. 18 years clinical experience.' },
  { id:4, name:'Dr. Priya Sharma', specialty:'Dermatologist', dept:'Dermatology',  rating:4.8, reviews:189, status:'on',   img:'PS', exp:'9 yrs',  fee:'KES 3,000', bio:'Cosmetic and clinical dermatology. Skin cancer screening and advanced laser procedures.' },
  { id:5, name:'Dr. Kofi Asante',  specialty:'Orthopaedic',  dept:'Orthopaedics', rating:4.6, reviews:267, status:'on',   img:'KA', exp:'16 yrs', fee:'KES 4,500', bio:'Joint replacement, sports medicine and minimally invasive orthopaedic surgery.' },
  { id:6, name:'Dr. Aisha Kamau',  specialty:'Gynaecologist',dept:'Gynaecology',  rating:4.9, reviews:381, status:'off',  img:'AK', exp:'13 yrs', fee:'KES 3,800', nextSlot:'Fri 10AM', bio:"Women's health specialist with expertise in laparoscopic and robotic-assisted surgery." },
]

let APPOINTMENTS: Appointment[] = [
  { id:'APT-001', doctor:'Dr. Amara Osei',   specialty:'Cardiologist',  date:'18 Mar 2026', time:'09:00 AM', status:'Confirmed',   patientId:'PT-00291', room:'A3' },
  { id:'APT-002', doctor:'Dr. Farida Noor',  specialty:'Neurologist',   date:'20 Mar 2026', time:'11:30 AM', status:'Pending',     patientId:'PT-00291' },
  { id:'APT-003', doctor:'Dr. Priya Sharma', specialty:'Dermatologist', date:'15 Mar 2026', time:'02:00 PM', status:'In Progress', patientId:'PT-00291', room:'C1' },
  { id:'APT-004', doctor:'Dr. James Mwangi', specialty:'Paediatrician', date:'10 Mar 2026', time:'10:00 AM', status:'Cancelled',   patientId:'PT-00291' },
]

const DEPARTMENTS = [
  { id:'cardiology',   name:'Cardiology',   icon:'♥', desc:'Advanced cardiovascular diagnostics, interventional procedures, and heart failure management.',             cnt:8,  col:'#DC2626', bg:'#FEF2F2' },
  { id:'neurology',    name:'Neurology',    icon:'◎', desc:'Stroke treatment, epilepsy management, brain imaging, and neurological rehabilitation.',                    cnt:6,  col:'#2563EB', bg:'#EFF6FF' },
  { id:'orthopaedics', name:'Orthopaedics', icon:'⬡', desc:'Joint replacement, sports medicine, and minimally invasive musculoskeletal procedures.',                   cnt:7,  col:'#D97706', bg:'#FFFBEB' },
  { id:'paediatrics',  name:'Paediatrics',  icon:'◇', desc:'Complete child healthcare from birth through adolescence with dedicated specialist staff.',                 cnt:9,  col:'#059669', bg:'#ECFDF5' },
  { id:'oncology',     name:'Oncology',     icon:'✦', desc:'Multidisciplinary cancer care with advanced treatments, clinical trials, and support teams.',               cnt:5,  col:'#7C3AED', bg:'#F5F3FF' },
  { id:'emergency',    name:'Emergency',    icon:'⚡', desc:'24/7 rapid response, Level-1 trauma capabilities, and critical care units — always staffed.',              cnt:12, col:'#DC2626', bg:'#FEF2F2' },
]

const TESTIMONIALS = [
  { name:'Sarah W.', role:'Patient — Cardiology',              text:'I booked with Dr. Osei in under two minutes. The SMS reminder arrived instantly, my records were accessible the moment I logged in. This is genuinely how healthcare should work.', rating:5, init:'SW' },
  { name:'John M.',  role:'Patient — General Medicine',        text:'Downloaded my blood work results the same afternoon. The reminder system actually got me there on time. MediBook treats you like your time matters.',                            rating:5, init:'JM' },
  { name:'Dr. Priya S.', role:'Dermatologist — MediBook Provider', text:'Clean doctor portal, full patient history in one view, zero admin friction. My workload dropped significantly in the first week. Highly recommend to any practice.',     rating:5, init:'PS' },
]

const HEALTH_RECORDS = [
  { id:'REC-001', type:'Blood Test',   date:'10 Mar 2026', doctor:'Dr. Amara Osei',   status:'Normal',   icon:'🩸', size:'2.4 MB' },
  { id:'REC-002', type:'ECG Report',   date:'05 Mar 2026', doctor:'Dr. Amara Osei',   status:'Normal',   icon:'📈', size:'1.1 MB' },
  { id:'REC-003', type:'Prescription', date:'01 Mar 2026', doctor:'Dr. Priya Sharma', status:'Active',   icon:'💊', size:'0.3 MB' },
  { id:'REC-004', type:'X-Ray',        date:'20 Feb 2026', doctor:'Dr. Kofi Asante',  status:'Reviewed', icon:'🦴', size:'8.7 MB' },
  { id:'REC-005', type:'MRI Scan',     date:'14 Feb 2026', doctor:'Dr. Farida Noor',  status:'Reviewed', icon:'🧠', size:'24.2 MB' },
]

// ─── AUTH CONTEXT ─────────────────────────────────────────────────────────────
const AuthCtx = React.createContext<{ user: User | null; login: (u: User) => void; logout: () => void }>(
  { user: null, login: () => {}, logout: () => {} }
)

// ─── MICRO COMPONENTS ─────────────────────────────────────────────────────────
const Eyebrow = ({ children, center }: { children: React.ReactNode; center?: boolean }) => (
  <div className="eyebrow" style={center ? { justifyContent: 'center', marginBottom: 14 } : { marginBottom: 14 }}>{children}</div>
)

const Pip = ({ status, next }: { status: string; next?: string }) => {
  const map: Record<string, { cls: string; lbl: string }> = {
    on:   { cls: 'dot-on',   lbl: 'Available' },
    busy: { cls: 'dot-busy', lbl: 'In Consult' },
    off:  { cls: 'dot-off',  lbl: next || 'Offline' },
  }
  const { cls, lbl } = map[status] || map.off
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span className={`dot ${cls}`} />
      <span style={{ fontSize: 11, color: 'var(--ink-3)', fontFamily: 'JetBrains Mono,monospace' }}>{lbl}</span>
    </div>
  )
}

const Avatar = ({ text, size = 40, accent }: { text: string; size?: number; accent?: boolean }) => (
  <div style={{
    width: size, height: size, borderRadius: accent ? 10 : 8, flexShrink: 0,
    background: accent ? 'var(--green)' : 'var(--bg-surface)',
    border: `1.5px solid ${accent ? 'var(--green)' : 'var(--border)'}`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'JetBrains Mono,monospace', fontSize: size * 0.3, fontWeight: 600,
    color: accent ? '#fff' : 'var(--ink-3)', letterSpacing: '0.04em',
  }}>{text}</div>
)

const ECG = () => (
  <div style={{ width: 90, height: 20, overflow: 'hidden', opacity: 0.5 }}>
    <svg viewBox="0 0 240 20" preserveAspectRatio="none" style={{ width: '200%', height: '100%', display: 'block' }}>
      <g className="ecg-line">
        <polyline points="0,10 18,10 22,10 27,1 32,19 37,10 57,10 77,10 81,10 86,1 91,19 96,10 116,10 136,10 140,10 145,1 150,19 155,10 175,10 195,10 199,10 204,1 209,19 214,10 240,10"
          fill="none" stroke="#1B5E3B" strokeWidth="1.3" strokeLinecap="round" />
      </g>
    </svg>
  </div>
)

const StarRating = ({ rating, count }: { rating: number; count?: number }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
    {[1,2,3,4,5].map(i => (
      <Star key={i} size={11} style={{ color: i <= Math.round(rating) ? '#F59E0B' : '#D1D5DB', fill: i <= Math.round(rating) ? '#F59E0B' : 'none' }} />
    ))}
    {count !== undefined && <span style={{ fontSize: 11, color: 'var(--ink-4)', marginLeft: 3 }}>({count})</span>}
  </span>
)

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, { bg: string; color: string }> = {
    'Confirmed':   { bg: '#DCFCE7', color: '#166534' },
    'Pending':     { bg: '#FEF3C7', color: '#92400E' },
    'In Progress': { bg: '#DBEAFE', color: '#1E40AF' },
    'Cancelled':   { bg: '#FEE2E2', color: '#991B1B' },
    'Normal':      { bg: '#DCFCE7', color: '#166534' },
    'Active':      { bg: '#DBEAFE', color: '#1E40AF' },
    'Reviewed':    { bg: '#FEF3C7', color: '#92400E' },
  }
  const s = styles[status] || { bg: '#F3F4F6', color: '#374151' }
  return (
    <span style={{ ...s, padding: '3px 10px', borderRadius: 999, fontSize: 10, fontWeight: 700, fontFamily: 'JetBrains Mono,monospace', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>
      {status}
    </span>
  )
}

// ─── LIVE VITALS HOOK ─────────────────────────────────────────────────────────
function useVitals() {
  const [vitals, setVitals] = useState({ hr: 72, bp1: 118, bp2: 76, temp: 36.6, spo2: 98 })
  useEffect(() => {
    const id = setInterval(() => {
      setVitals(v => ({
        hr:   Math.max(55, Math.min(95, Math.round(v.hr   + (Math.random() - 0.5) * 4))),
        bp1:  Math.max(105, Math.min(135, Math.round(v.bp1 + (Math.random() - 0.5) * 3))),
        bp2:  Math.max(65,  Math.min(90,  Math.round(v.bp2 + (Math.random() - 0.5) * 2))),
        temp: Math.round((Math.max(36.1, Math.min(37.2, v.temp + (Math.random() - 0.5) * 0.2))) * 10) / 10,
        spo2: Math.max(95, Math.min(100, Math.round(v.spo2 + (Math.random() - 0.5) * 1))),
      }))
    }, 3000)
    return () => clearInterval(id)
  }, [])
  return vitals
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
const Navbar = ({ user, logout }: { user: User | null; logout: () => void }) => {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const h = () => setSolid(window.scrollY > 20)
    window.addEventListener('scroll', h)
    return () => window.removeEventListener('scroll', h)
  }, [])
  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: solid ? 'rgba(250,250,247,0.96)' : 'rgba(250,250,247,0.80)',
      backdropFilter: 'blur(16px)',
      borderBottom: `1px solid ${solid ? 'var(--border)' : 'transparent'}`,
      padding: '0 40px', height: 60, display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', transition: 'all 0.25s',
      boxShadow: solid ? 'var(--shadow-xs)' : 'none',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(27,94,59,0.3)' }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="5.5" y="1" width="3" height="12" rx="1" fill="white" />
              <rect x="1" y="5.5" width="12" height="3" rx="1" fill="white" />
            </svg>
          </div>
          <span style={{ fontFamily: 'Fraunces,serif', fontSize: 20, color: 'var(--ink)', fontWeight: 600, letterSpacing: '-0.02em' }}>
            Medi<span style={{ color: 'var(--green)' }}>Book</span>
          </span>
        </Link>
        <ECG />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {user ? (
          <>
            <Link to="/dashboard"    className="nav-link">Dashboard</Link>
            <Link to="/doctors"      className="nav-link">Doctors</Link>
            <Link to="/departments"  className="nav-link">Departments</Link>
            <Link to="/appointments" className="nav-link">Appointments</Link>
            <div style={{ width: 1, height: 16, background: 'var(--border)', margin: '0 12px' }} />
            <button style={{ position: 'relative', width: 32, height: 32, borderRadius: 8, background: 'none', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .15s' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
              <Bell size={14} style={{ color: 'var(--ink-3)' }} />
              <span style={{ position: 'absolute', top: -3, right: -3, width: 14, height: 14, borderRadius: '50%', background: 'var(--green)', color: 'white', fontSize: 8, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</span>
            </button>
            <Avatar text={user.name.split(' ').map(n => n[0]).join('').slice(0, 2)} size={30} accent />
            <button onClick={logout} style={{ marginLeft: 10, fontSize: 12, fontWeight: 600, color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans,sans-serif', display: 'flex', alignItems: 'center', gap: 5 }}>
              <LogOut size={13} /> Sign out
            </button>
          </>
        ) : (
          <>
            <Link to="/doctors"     className="nav-link">Find Doctors</Link>
            <Link to="/departments" className="nav-link">Departments</Link>
            <div style={{ width: 1, height: 16, background: 'var(--border)', margin: '0 10px' }} />
            <Link to="/login"    className="nav-link">Sign In</Link>
            <Link to="/register" className="btn-green" style={{ marginLeft: 6, padding: '8px 20px', fontSize: 12, borderRadius: 7 }}>Get Started</Link>
          </>
        )}
      </div>
    </nav>
  )
}

// ─── LANDING ──────────────────────────────────────────────────────────────────
const Landing = () => {
  const nav = useNavigate()
  const [activeTesti, setActiveTesti] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setActiveTesti(p => (p + 1) % TESTIMONIALS.length), 5500)
    return () => clearInterval(t)
  }, [])

  const stats = [{ v: '12,400+', l: 'Patients Served' }, { v: '180+', l: 'Specialist Doctors' }, { v: '4.9 / 5', l: 'Avg. Rating' }, { v: '24 / 7', l: 'Emergency Support' }]
  const features = [
    { icon: '📅', t: 'Instant Booking',     d: 'Real-time slot confirmation via WebSocket. Book a specialist in under 60 seconds.' },
    { icon: '💬', t: 'SMS Reminders',       d: 'Celery-powered automated reminders ensure patients never miss an appointment.' },
    { icon: '💳', t: 'Stripe Payments',     d: 'Secure card & M-Pesa billing. Auto-generated invoices after every consultation.' },
    { icon: '🔒', t: 'Encrypted Records',   d: 'AES-256 encrypted patient data. HIPAA-aligned. Yours to export at any time.' },
    { icon: '📊', t: 'Live Analytics',      d: 'Django Channels WebSockets power real-time dashboards for doctors and admins.' },
    { icon: '📋', t: 'Health Records',      d: 'Prescriptions, test results, and referral letters — downloadable, always accessible.' },
  ]

  return (
    <div style={{ paddingTop: 60 }}>
      {/* HERO */}
      <section style={{ background: 'linear-gradient(160deg,#FAFAF7 55%,#EAF3EE 100%)', padding: '80px 48px 72px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -60, right: -80, width: 460, height: 460, borderRadius: '50%', background: 'radial-gradient(circle,rgba(27,94,59,0.06),transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 400px', gap: 72, alignItems: 'center' }}>
          <div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Eyebrow>Available in Nairobi & Environs</Eyebrow>
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 }}
              style={{ fontSize: 'clamp(46px,6vw,82px)', color: 'var(--ink)', marginTop: 4, marginBottom: 22, letterSpacing: '-2.5px', fontWeight: 700 }}>
              Your Health,<br />
              <em style={{ color: 'var(--green)', fontWeight: 400, fontStyle: 'italic' }}>Managed<br />Precisely.</em>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2 }}
              style={{ fontSize: 16, color: 'var(--ink-2)', lineHeight: 1.8, maxWidth: 460, marginBottom: 36 }}>
              Book appointments with top specialists, track live vitals, manage prescriptions, and get SMS reminders — all on one secure, modern platform built for Kenya.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3 }}
              style={{ display: 'flex', gap: 12, marginBottom: 40 }}>
              <button className="btn-green" onClick={() => nav('/register')} style={{ padding: '14px 32px', fontSize: 13 }}>Book an Appointment</button>
              <button className="btn-outline" onClick={() => nav('/doctors')} style={{ padding: '13px 32px', fontSize: 13 }}>Browse Doctors</button>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .4 }}
              style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              {['256-bit Encrypted', 'HIPAA Aligned', 'Stripe Secured', '24/7 Support'].map(t => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 16, height: 16, borderRadius: '50%', background: 'var(--green-light)', border: '1px solid var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Check size={8} style={{ color: 'var(--green)' }} />
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 500 }}>{t}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Doctor search widget */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .15 }}>
            <div className="card" style={{ padding: 28, borderRadius: 16 }}>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontFamily: 'Fraunces,serif', fontSize: 22, color: 'var(--ink)', marginBottom: 4, fontWeight: 600 }}>Find a Doctor</div>
                <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>Search across 180+ verified specialists</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 16 }}>
                <div>
                  <label className="field-label">Name or keyword</label>
                  <input className="field" placeholder="e.g. cardiologist, Dr. Osei…" />
                </div>
                <div>
                  <label className="field-label">Specialty</label>
                  <select className="field">
                    <option value="">All specialties</option>
                    {['Cardiology', 'Neurology', 'Orthopaedics', 'Paediatrics', 'Dermatology', 'Gynaecology', 'General Medicine'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <button className="btn-green" onClick={() => nav('/doctors')} style={{ width: '100%', padding: '12px', textAlign: 'center' }}>
                  Search Doctors →
                </button>
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                <span style={{ fontSize: 11, color: 'var(--ink-4)', fontWeight: 500 }}>Popular searches:</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {['Cardiology', 'Neurology', 'Paediatrics', 'Orthopaedics'].map(s => (
                    <button key={s} onClick={() => nav('/doctors')}
                      style={{ padding: '4px 12px', borderRadius: 20, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--ink-3)', fontSize: 12, fontFamily: 'Plus Jakarta Sans,sans-serif', cursor: 'pointer', transition: 'all 0.15s', fontWeight: 500 }}
                      onMouseEnter={e => { (e.currentTarget.style.borderColor = 'var(--green)'); (e.currentTarget.style.color = 'var(--green)'); (e.currentTarget.style.background = 'var(--green-light)') }}
                      onMouseLeave={e => { (e.currentTarget.style.borderColor = 'var(--border)'); (e.currentTarget.style.color = 'var(--ink-3)'); (e.currentTarget.style.background = 'var(--bg)') }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="emergency-bar" style={{ marginTop: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 38, height: 38, borderRadius: 8, background: '#FEE2E2', border: '1px solid #FECACA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>🚑</div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--danger)', letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono,monospace' }}>24 / 7 Emergency</div>
                <div style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 14, color: 'var(--ink)', fontWeight: 600, letterSpacing: '0.04em', marginTop: 2 }}>0724 362 727</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS BAR */}
      <div style={{ background: 'var(--green)' }}>
        <div style={{ maxWidth: 960, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)' }}>
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .1 }}
              style={{ padding: '24px', textAlign: 'center', borderRight: i < 3 ? '1px solid rgba(255,255,255,0.15)' : undefined }}>
              <div style={{ fontFamily: 'Fraunces,serif', fontSize: 34, color: '#fff', fontWeight: 700, lineHeight: 1 }}>{s.v}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 4, fontWeight: 500 }}>{s.l}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* DEPARTMENTS */}
      <section style={{ padding: '88px 48px', background: 'var(--bg)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 48 }}>
            <div>
              <Eyebrow>Medical Departments</Eyebrow>
              <h2 style={{ fontSize: 'clamp(32px,4vw,50px)', color: 'var(--ink)', marginTop: 6, letterSpacing: '-1px' }}>
                Comprehensive care across<br /><em style={{ color: 'var(--green)', fontWeight: 400 }}>every speciality</em>
              </h2>
            </div>
            <button className="btn-outline" onClick={() => nav('/departments')} style={{ whiteSpace: 'nowrap', fontSize: 12 }}>All Departments →</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
            {DEPARTMENTS.map((d, i) => (
              <motion.div key={d.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .07 }}>
                <div className="dept-card" onClick={() => nav('/departments')}>
                  <div style={{ height: 4, background: d.col, borderRadius: '12px 12px 0 0' }} />
                  <div style={{ padding: '22px 22px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 10, background: d.bg, border: `1.5px solid ${d.col}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{d.icon}</div>
                      <div>
                        <div style={{ fontFamily: 'Fraunces,serif', fontSize: 18, color: 'var(--ink)', fontWeight: 600 }}>{d.name}</div>
                        <span style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 10, color: d.col }}>{d.cnt} Specialists</span>
                      </div>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--ink-3)', lineHeight: 1.7, marginBottom: 14 }}>{d.desc}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <button style={{ fontSize: 12, fontWeight: 600, color: d.col, background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'Plus Jakarta Sans,sans-serif' }} onClick={e => { e.stopPropagation(); nav('/doctors') }}>Book Now →</button>
                      <span style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 9, color: 'var(--ink-4)' }}>{d.id.toUpperCase()}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* DOCTORS PREVIEW */}
      <section style={{ background: 'var(--bg-surface)', padding: '88px 48px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 48 }}>
            <div>
              <Eyebrow>Our Specialists</Eyebrow>
              <h2 style={{ fontSize: 'clamp(30px,4vw,48px)', color: 'var(--ink)', marginTop: 6, letterSpacing: '-1px' }}>
                Meet the <em style={{ color: 'var(--green)', fontWeight: 400 }}>doctors</em>
              </h2>
            </div>
            <Link to="/doctors" className="btn-outline" style={{ whiteSpace: 'nowrap', fontSize: 12 }}>View All Doctors</Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
            {DOCTORS.slice(0, 3).map((d, i) => (
              <motion.div key={d.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .1 }}>
                <div className="card" style={{ overflow: 'hidden', borderRadius: 12 }}>
                  <div style={{ background: 'linear-gradient(135deg,var(--bg-surface),var(--green-light))', padding: '22px 22px 18px', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 12 }}>
                      <Avatar text={d.img} size={52} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: 'Fraunces,serif', fontSize: 18, color: 'var(--ink)', fontWeight: 600, lineHeight: 1.2 }}>{d.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--green)', fontWeight: 600, marginTop: 3 }}>{d.specialty}</div>
                        <div style={{ marginTop: 6 }}><Pip status={d.status} next={d.nextSlot} /></div>
                      </div>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--ink-3)', lineHeight: 1.65 }}>{d.bio}</p>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', borderBottom: '1px solid var(--border)' }}>
                    {[{ v: String(d.rating), l: 'Rating' }, { v: String(d.reviews), l: 'Reviews' }, { v: d.fee, l: 'Fee' }].map((it, j) => (
                      <div key={j} style={{ padding: '12px', textAlign: 'center', borderRight: j < 2 ? '1px solid var(--border)' : undefined }}>
                        <div style={{ fontFamily: 'Fraunces,serif', fontSize: 17, color: 'var(--ink)', fontWeight: 600 }}>{it.v}</div>
                        <div style={{ fontSize: 10, color: 'var(--ink-4)', marginTop: 1, fontFamily: 'JetBrains Mono,monospace' }}>{it.l}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ padding: '14px 16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <button className="btn-outline" style={{ padding: '9px 0', width: '100%', textAlign: 'center', fontSize: 12 }} onClick={() => nav('/doctors')}>View Profile</button>
                    <button className="btn-green" style={{ padding: '9px 0', width: '100%', textAlign: 'center', fontSize: 12, borderRadius: 7 }} disabled={d.status === 'off'} onClick={() => nav('/register')}>
                      {d.status === 'off' ? 'Unavailable' : 'Book Now'}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: '88px 48px', background: 'var(--bg)' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <Eyebrow center>Simple Process</Eyebrow>
            <h2 style={{ fontSize: 'clamp(30px,4vw,48px)', color: 'var(--ink)', marginTop: 8, letterSpacing: '-1px' }}>
              How <em style={{ color: 'var(--green)', fontWeight: 400 }}>MediBook</em> works
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }}>
            {[
              { n: '01', t: 'Find a Doctor',  d: 'Search by specialty, department, or availability. Read verified patient reviews and compare fees before booking.' },
              { n: '02', t: 'Book Online',    d: 'Select your preferred date and time slot. Instant confirmation sent by email and SMS. No phone calls needed.' },
              { n: '03', t: 'Get Treated',    d: 'Attend in-clinic or via teleconsult. Your records, prescriptions, and referrals are all stored and downloadable.' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .1 }}>
                <div className="card" style={{ padding: '32px 28px', position: 'relative', overflow: 'hidden', height: '100%' }}>
                  <div style={{ fontFamily: 'Fraunces,serif', fontSize: 72, fontWeight: 700, color: 'var(--bg-surface)', position: 'absolute', top: -8, right: 12, lineHeight: 1, userSelect: 'none', pointerEvents: 'none' }}>{s.n}</div>
                  <div style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 10, color: 'var(--green)', marginBottom: 12, letterSpacing: '0.12em', fontWeight: 600 }}>{s.n}</div>
                  <div style={{ fontFamily: 'Fraunces,serif', fontSize: 22, color: 'var(--ink)', marginBottom: 10, fontWeight: 600 }}>{s.t}</div>
                  <p style={{ fontSize: 13, color: 'var(--ink-3)', lineHeight: 1.7 }}>{s.d}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ background: 'var(--green)', padding: '88px 48px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <div style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: 14 }}>Platform Features</div>
            <h2 style={{ fontFamily: 'Fraunces,serif', fontSize: 'clamp(30px,4vw,48px)', color: '#fff', letterSpacing: '-1px' }}>
              Everything you need,<br /><em style={{ fontWeight: 400 }}>nothing you do not</em>
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 2 }}>
            {features.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * .07 }}
                style={{ background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(4px)', padding: '28px 26px', borderRadius: i === 0 ? '12px 0 0 0' : i === 2 ? '0 12px 0 0' : i === 3 ? '0 0 0 12px' : i === 5 ? '0 0 12px 0' : '0', transition: 'background 0.2s', cursor: 'default' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}>
                <div style={{ fontSize: 28, marginBottom: 14 }}>{f.icon}</div>
                <div style={{ fontFamily: 'Fraunces,serif', fontSize: 19, color: '#fff', marginBottom: 8, fontWeight: 600 }}>{f.t}</div>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>{f.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding: '88px 48px', background: 'var(--bg)' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', textAlign: 'center' }}>
          <Eyebrow center>Patient Stories</Eyebrow>
          <h2 style={{ fontSize: 'clamp(28px,4vw,46px)', color: 'var(--ink)', marginTop: 8, marginBottom: 48, letterSpacing: '-1px' }}>
            What our community <em style={{ color: 'var(--green)', fontWeight: 400 }}>says</em>
          </h2>
          <div style={{ minHeight: 220, position: 'relative' }}>
            <AnimatePresence mode="wait">
              <motion.div key={activeTesti} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="card" style={{ padding: '40px 52px', borderRadius: 16 }}>
                  <div style={{ fontFamily: 'Fraunces,serif', fontSize: 52, color: 'var(--green)', lineHeight: 0.8, marginBottom: 18, opacity: 0.3 }}>"</div>
                  <p style={{ fontFamily: 'Fraunces,serif', fontSize: 20, color: 'var(--ink)', lineHeight: 1.7, fontWeight: 400, fontStyle: 'italic', marginBottom: 28 }}>{TESTIMONIALS[activeTesti].text}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                    <Avatar text={TESTIMONIALS[activeTesti].init} size={38} accent />
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>{TESTIMONIALS[activeTesti].name}</div>
                      <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>{TESTIMONIALS[activeTesti].role}</div>
                    </div>
                    <span style={{ fontSize: 13, color: '#F59E0B', marginLeft: 8 }}>{'★'.repeat(TESTIMONIALS[activeTesti].rating)}</span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 20 }}>
            {TESTIMONIALS.map((_, i) => (
              <button key={i} onClick={() => setActiveTesti(i)} style={{ width: i === activeTesti ? 28 : 8, height: 4, borderRadius: 2, background: i === activeTesti ? 'var(--green)' : 'var(--border)', border: 'none', cursor: 'pointer', transition: 'all 0.3s', padding: 0 }} />
            ))}
          </div>
        </div>
      </section>

      {/* EMERGENCY STRIP */}
      <section style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '28px 48px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: '#FEE2E2', border: '1px solid #FECACA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>🚑</div>
            <div>
              <div style={{ fontSize: 15, fontFamily: 'Fraunces,serif', fontWeight: 600, color: 'var(--ink)' }}>Medical Emergency?</div>
              <p style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>Our emergency team is available around the clock. Do not wait.</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <a href="tel:+254724362727" style={{ padding: '12px 28px', borderRadius: 8, background: 'var(--danger)', color: '#fff', fontSize: 12, fontWeight: 700, letterSpacing: '0.04em', textDecoration: 'none', fontFamily: 'Plus Jakarta Sans,sans-serif', boxShadow: '0 4px 14px rgba(185,28,28,0.25)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Phone size={13} /> Call 0724 362 727
            </a>
            <button className="btn-outline" onClick={() => nav('/register')} style={{ padding: '11px 22px', fontSize: 12 }}>Book Urgent Appt</button>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section style={{ padding: '88px 48px', textAlign: 'center', background: 'var(--bg)' }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <Eyebrow center>Get Started Today</Eyebrow>
          <h2 style={{ fontSize: 'clamp(32px,5vw,60px)', color: 'var(--ink)', marginTop: 8, marginBottom: 16, letterSpacing: '-1.5px' }}>
            Ready to take control<br /><em style={{ color: 'var(--green)', fontWeight: 400 }}>of your health?</em>
          </h2>
          <p style={{ fontSize: 14, color: 'var(--ink-3)', marginBottom: 32, lineHeight: 1.7 }}>Join 12,400+ patients already managing their care with MediBook. Free to get started.</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn-green" onClick={() => nav('/register')} style={{ padding: '14px 40px', fontSize: 13 }}>Create Free Account</button>
            <button className="btn-outline" onClick={() => nav('/doctors')} style={{ padding: '13px 40px', fontSize: 13 }}>Browse Doctors</button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: 'var(--ink)', padding: '52px 48px 28px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 40, marginBottom: 40 }}>
            <div>
              <div style={{ fontFamily: 'Fraunces,serif', fontSize: 22, color: '#fff', marginBottom: 12, fontWeight: 600 }}>Medi<span style={{ color: '#6EBA94' }}>Book</span></div>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', lineHeight: 1.75, maxWidth: 240 }}>Kenya's leading medical appointment platform — connecting patients to world-class specialists since 2026.</p>
            </div>
            {[
              { h: 'Platform', l: ['Find Doctors', 'Departments', 'Book Appointment', 'Health Records'] },
              { h: 'Company',  l: ['About Us', 'Careers', 'Blog', 'Contact'] },
              { h: 'Support',  l: ['Help Centre', 'Privacy Policy', 'Terms', 'Emergency Line'] },
            ].map(col => (
              <div key={col.h}>
                <div style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 9, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', marginBottom: 14 }}>{col.h}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {col.l.map(l => (
                    <a key={l} href="#" style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', textDecoration: 'none', transition: 'color 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}>{l}</a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', marginBottom: 20 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', fontFamily: 'JetBrains Mono,monospace' }}>© 2026 MediBook Kenya. All rights reserved.</span>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['Django 5', 'React 18', 'WebSockets', 'Stripe', 'Celery', 'PostgreSQL', 'Docker'].map(t => (
                <span key={t} style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 9, color: 'rgba(255,255,255,0.25)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 3, padding: '2px 7px' }}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

// ─── AUTH PAGES ───────────────────────────────────────────────────────────────
const AuthWrap = ({ children, title, sub }: { children: React.ReactNode; title: string; sub: string }) => (
  <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#FAFAF7 55%,#EAF3EE 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, paddingTop: 80 }}>
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: '44px 40px', width: '100%', maxWidth: 420, borderRadius: 16 }}>
      <div style={{ marginBottom: 32 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, boxShadow: '0 4px 14px rgba(27,94,59,0.25)' }}>
          <svg width="16" height="16" viewBox="0 0 14 14" fill="none"><rect x="5.5" y="1" width="3" height="12" rx="1" fill="white" /><rect x="1" y="5.5" width="12" height="3" rx="1" fill="white" /></svg>
        </div>
        <h2 style={{ fontFamily: 'Fraunces,serif', fontSize: 28, color: 'var(--ink)', marginBottom: 6 }}>{title}</h2>
        <p style={{ fontSize: 13, color: 'var(--ink-3)' }}>{sub}</p>
      </div>
      {children}
    </motion.div>
  </div>
)

const Login = () => {
  const { login } = React.useContext(AuthCtx); const nav = useNavigate()
  const [email, setEmail] = useState(''); const [pw, setPw] = useState('')
  const [role, setRole] = useState<'patient' | 'doctor' | 'admin'>('patient')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    login({ name: 'Immanuel Ushindi', email, role })
    nav('/dashboard')
  }
  return (
    <AuthWrap title="Welcome back." sub="Sign in to your MediBook account">
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div><label className="field-label">Email Address</label><input className="field" type="email" placeholder="patient@medibook.co.ke" value={email} onChange={e => setEmail(e.target.value)} required /></div>
        <div><label className="field-label">Password</label><input className="field" type="password" placeholder="••••••••" value={pw} onChange={e => setPw(e.target.value)} required /></div>
        <div><label className="field-label">Sign in as</label>
          <select className="field" value={role} onChange={e => setRole(e.target.value as any)}>
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
            <option value="admin">Administrator</option>
          </select>
        </div>
        <motion.button className="btn-green" type="submit" disabled={loading} whileHover={{ scale: 1.01 }} whileTap={{ scale: .99 }}
          style={{ width: '100%', padding: '13px', marginTop: 4, textAlign: 'center', borderRadius: 8 }}>
          {loading ? 'Signing in…' : 'Sign In'}
        </motion.button>
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--ink-3)' }}>No account? <Link to="/register" style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'none' }}>Create one free</Link></p>
      </form>
      <div style={{ marginTop: 20, padding: '12px 16px', background: 'var(--green-light)', border: '1px solid rgba(27,94,59,.15)', borderRadius: 8, fontSize: 12, color: 'var(--ink-3)' }}>
        <strong style={{ color: 'var(--green)' }}>Demo:</strong> any email & password · try all 3 roles
      </div>
    </AuthWrap>
  )
}

const Register = () => {
  const { login } = React.useContext(AuthCtx); const nav = useNavigate()
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    login({ name, email, role: 'patient' })
    nav('/dashboard')
  }
  return (
    <AuthWrap title="Create account." sub="Join 12,400+ patients on MediBook">
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div><label className="field-label">Full Name</label><input className="field" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} required /></div>
        <div><label className="field-label">Email Address</label><input className="field" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required /></div>
        <div><label className="field-label">Password</label><input className="field" type="password" placeholder="Min 8 characters" value={pw} onChange={e => setPw(e.target.value)} required /></div>
        <motion.button className="btn-green" type="submit" disabled={loading} whileHover={{ scale: 1.01 }} whileTap={{ scale: .99 }}
          style={{ width: '100%', padding: '13px', marginTop: 4, textAlign: 'center', borderRadius: 8 }}>
          {loading ? 'Creating account…' : 'Create Account'}
        </motion.button>
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--ink-3)' }}>Already registered? <Link to="/login" style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'none' }}>Sign in</Link></p>
      </form>
    </AuthWrap>
  )
}

// ─── DASHBOARD SHELL ──────────────────────────────────────────────────────────
const Shell = ({ user, active, children }: { user: User; active: string; children: React.ReactNode }) => {
  const nav = useNavigate()
  const items = [
    { id: 'dashboard',    l: 'Dashboard',      Icon: LayoutDashboard },
    { id: 'doctors',      l: 'Find Doctors',   Icon: Users },
    { id: 'departments',  l: 'Departments',    Icon: Activity },
    { id: 'appointments', l: 'Appointments',   Icon: Calendar },
    { id: 'records',      l: 'Health Records', Icon: FileText },
  ]
  return (
    <div style={{ display: 'flex', minHeight: '100vh', paddingTop: 60 }}>
      <aside style={{ width: 236, background: 'var(--bg-card)', borderRight: '1px solid var(--border)', padding: '20px 12px', position: 'fixed', top: 60, bottom: 0, overflowY: 'auto', boxShadow: 'var(--shadow-xs)' }}>
        <div style={{ padding: '14px 12px 16px', background: 'var(--green-light)', borderRadius: 10, marginBottom: 16, border: '1px solid rgba(27,94,59,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Avatar text={user.name.split(' ').map(n => n[0]).join('').slice(0, 2)} size={36} accent />
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)', lineHeight: 1.2 }}>{user.name}</div>
              <div style={{ fontSize: 11, color: 'var(--green)', textTransform: 'capitalize', marginTop: 1, fontWeight: 500 }}>{user.role} Account</div>
              <div style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 10, color: 'var(--ink-4)', marginTop: 1 }}>PT-00291</div>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {items.map(it => (
            <button key={it.id} className={`s-link${active === it.id ? ' active' : ''}`} onClick={() => nav('/' + it.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <it.Icon size={15} />{it.l}
            </button>
          ))}
        </div>
        {(() => {
          const next = APPOINTMENTS.find(a => a.status === 'Confirmed' || a.status === 'Pending')
          return next ? (
            <div style={{ marginTop: 16, padding: '16px', background: 'var(--green)', borderRadius: 10, color: '#fff' }}>
              <div style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.6, marginBottom: 6 }}>Next Appointment</div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{next.doctor}</div>
              <div style={{ fontSize: 11, opacity: 0.75, marginTop: 2 }}>{next.date} · {next.time}</div>
              <div style={{ fontSize: 11, opacity: 0.65 }}>{next.specialty}{next.room ? ` · Room ${next.room}` : ''}</div>
            </div>
          ) : null
        })()}
      </aside>
      <main style={{ flex: 1, marginLeft: 236, padding: '32px 36px', background: 'var(--bg)', minHeight: '100%' }}>
        {children}
      </main>
    </div>
  )
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const Dashboard = () => {
  const { user } = React.useContext(AuthCtx); const nav = useNavigate()
  if (!user) { nav('/login'); return null }
  const vitals = useVitals()

  const cards = [
    { l: 'Upcoming Appointments', v: '3',  s: 'Next: 18 Mar 2026', cls: 'top-green'  },
    { l: 'Doctors Consulted',     v: '7',  s: 'This year',          cls: 'top-amber'  },
    { l: 'Health Records',        v: '12', s: 'All up to date',      cls: 'top-blue'   },
    { l: 'Active Prescriptions',  v: '4',  s: '2 need renewal',      cls: 'top-purple' },
  ]
  const bars = [42, 58, 51, 74, 68, 55, 80, 72, 88, 77, 65, 92]
  const mos  = ['A','M','J','J','A','S','O','N','D','J','F','M']
  const days = Array.from({ length: 31 }, (_, i) => i + 1)
  const apptDays = [18, 20]

  return (
    <Shell user={user} active="dashboard">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'Fraunces,serif', fontSize: 34, color: 'var(--ink)', letterSpacing: '-0.5px' }}>
            {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'}, {user.name.split(' ')[0]} 👋
          </h1>
          <p style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 4 }}>{new Date().toLocaleDateString('en-KE', { weekday:'long', year:'numeric', month:'long', day:'numeric' })} — Here is your health overview</p>
        </div>

        {/* Stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 22 }}>
          {cards.map((c, i) => (
            <motion.div key={c.l} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .07 }}
              className={`card-flat ${c.cls}`} style={{ padding: '18px 16px', borderRadius: 10, cursor: 'default' }}>
              <div style={{ fontFamily: 'Fraunces,serif', fontSize: 40, color: 'var(--ink)', lineHeight: 1 }}>{c.v}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)', marginTop: 4 }}>{c.l}</div>
              <div style={{ fontSize: 11, color: 'var(--ink-4)', marginTop: 2, fontFamily: 'JetBrains Mono,monospace' }}>{c.s}</div>
            </motion.div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 290px', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Recent appointments */}
            <div className="card" style={{ padding: 22, borderRadius: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <div style={{ fontFamily: 'Fraunces,serif', fontSize: 20, color: 'var(--ink)' }}>Recent Appointments</div>
                <button onClick={() => nav('/appointments')} style={{ fontSize: 12, fontWeight: 700, color: 'var(--green)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans,sans-serif' }}>View All →</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {APPOINTMENTS.slice(0, 4).sort((a: any, b: any) => a.date > b.date ? 1 : -1).map((a: any) => (
                  <motion.div key={a.id} whileHover={{ x: 3 }}
                    style={{ background: 'var(--bg-surface)', borderRadius: 8, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }}
                    onClick={() => nav('/appointments')}>
                    <Avatar text={a.doctor.split(' ').pop()!.slice(0, 2)} size={36} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{a.doctor}</div>
                      <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>{a.specialty} · {a.date} · {a.time}{a.room ? ` · Rm ${a.room}` : ''}</div>
                    </div>
                    <div style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 9, color: 'var(--ink-4)' }}>{a.patientId}</div>
                    <StatusBadge status={a.status} />
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Analytics bar chart */}
            <div className="card" style={{ padding: 22, borderRadius: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <div>
                  <div style={{ fontFamily: 'Fraunces,serif', fontSize: 18, color: 'var(--ink)' }}>Appointment Volume</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-4)', fontFamily: 'JetBrains Mono,monospace', marginTop: 2 }}>Monthly trend · last 12 months</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: '#DCFCE7', border: '1px solid #BBF7D0', borderRadius: 99 }}>
                  <span className="dot dot-on" /><span style={{ fontSize: 10, fontWeight: 700, color: '#166534', fontFamily: 'JetBrains Mono,monospace' }}>LIVE</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 80 }}>
                {bars.map((v, i) => (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <motion.div initial={{ height: 0 }} animate={{ height: `${v}%` }} transition={{ delay: i * .04, duration: .6 }}
                      style={{ width: '100%', borderRadius: 2, background: i === 11 ? 'var(--green)' : 'var(--bg-overlay)', cursor: 'pointer', transition: 'background .15s' }}
                      onMouseEnter={e => { if (i !== 11)(e.currentTarget.style.background = 'var(--border-mid)') }}
                      onMouseLeave={e => { if (i !== 11)(e.currentTarget.style.background = 'var(--bg-overlay)') }} />
                    <span style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 8, color: 'var(--ink-4)' }}>{mos[i]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Calendar */}
            <div className="card" style={{ padding: 18, borderRadius: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)', marginBottom: 14 }}>March 2026</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 1, marginBottom: 4 }}>
                {['S','M','T','W','T','F','S'].map((d, i) => (
                  <div key={i} style={{ textAlign: 'center', fontFamily: 'JetBrains Mono,monospace', fontSize: 9, color: 'var(--ink-4)', padding: '3px 0' }}>{d}</div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 1 }}>
                {[1,0,0,0,0,0,0].map((_,i) => <div key={'p'+i} />)}
                {days.map(d => (
                  <div key={d} className={`cal-day${d === 18 ? ' today' : apptDays.includes(d) ? ' has-appt' : ''}`}>{d}</div>
                ))}
              </div>
            </div>

            {/* Vitals */}
            <div className="card" style={{ padding: 18, borderRadius: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Heart size={13} style={{ color: '#EF4444' }} /> Live Vitals
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span className="dot dot-on" /><span style={{ fontSize: 10, color: 'var(--success)', fontFamily: 'JetBrains Mono,monospace' }}>Monitoring</span>
                </div>
              </div>
              {[
                { l: 'Heart Rate',     v: `${vitals.hr} bpm`,             c: '#EF4444', bar: Math.min(100, vitals.hr) },
                { l: 'Blood Pressure', v: `${vitals.bp1} / ${vitals.bp2}`,c: '#3B82F6', bar: Math.round(vitals.bp1/1.5) },
                { l: 'Temperature',    v: `${vitals.temp} °C`,             c: '#F59E0B', bar: Math.round(vitals.temp*1.5) },
                { l: 'SpO₂',          v: `${vitals.spo2} %`,              c: '#22C55E', bar: vitals.spo2 },
              ].map(vi => (
                <div key={vi.l} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 11, color: 'var(--ink-3)' }}>{vi.l}</span>
                    <span style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 12, color: vi.c, fontWeight: 600 }}>{vi.v}</span>
                  </div>
                  <div style={{ height: 3, background: 'var(--bg-surface)', borderRadius: 99 }}>
                    <motion.div animate={{ width: `${vi.bar}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
                      style={{ height: '100%', background: vi.c, borderRadius: 99 }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Quick actions */}
            <div style={{ background: 'var(--green-light)', border: '1px solid rgba(27,94,59,0.15)', borderRadius: 10, padding: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--green)', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono,monospace', marginBottom: 10 }}>Quick Actions</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {[{ l: '📅 Book Appointment', p: '/doctors' }, { l: '📋 View Records', p: '/records' }, { l: '👨‍⚕️ Find Specialist', p: '/doctors' }].map(a => (
                  <button key={a.l} onClick={() => nav(a.p)}
                    style={{ padding: '9px 12px', background: '#fff', border: '1px solid rgba(27,94,59,0.12)', borderRadius: 7, color: 'var(--ink-2)', fontSize: 12, fontFamily: 'Plus Jakarta Sans,sans-serif', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s', fontWeight: 500, boxShadow: 'var(--shadow-xs)' }}
                    onMouseEnter={e => { (e.currentTarget.style.borderColor = 'var(--green)'); (e.currentTarget.style.color = 'var(--green)') }}
                    onMouseLeave={e => { (e.currentTarget.style.borderColor = 'rgba(27,94,59,0.12)'); (e.currentTarget.style.color = 'var(--ink-2)') }}>
                    {a.l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Shell>
  )
}

// ─── DOCTORS ──────────────────────────────────────────────────────────────────
const Doctors = () => {
  const { user } = React.useContext(AuthCtx); const nav = useNavigate()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [booking, setBooking] = useState<Doctor | null>(null)
  const [step, setStep] = useState(1)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [done, setDone] = useState(false)
  const [bookedRef, setBookedRef] = useState('')

  const specs = ['All', 'Cardiologist', 'Neurologist', 'Paediatrician', 'Dermatologist', 'Orthopaedic', 'Gynaecologist']
  const filtered = DOCTORS.filter(d =>
    (filter === 'All' || d.specialty === filter) &&
    (d.name + d.specialty + d.dept).toLowerCase().includes(search.toLowerCase())
  )
  const slots = ['09:00 AM', '10:30 AM', '12:00 PM', '02:00 PM', '03:30 PM', '05:00 PM']

  const [profileDoc, setProfileDoc] = React.useState<Doctor | null>(null)

  const openBook = (d: Doctor) => {
    if (!user) { nav('/login'); return }
    setBooking(d); setStep(1); setDate(''); setTime(''); setDone(false)
  }
  const confirm = () => {
    if (step === 1 && date) setStep(2)
    else if (step === 2 && time) {
      const ref = 'APT-' + String(APPOINTMENTS.length + 1).padStart(3, '0')
      setBookedRef(ref)
      APPOINTMENTS = [...APPOINTMENTS, { id: ref, doctor: booking!.name, specialty: booking!.specialty, date, time, status: 'Pending', patientId: 'PT-00291' }]
      setStep(3); setDone(true)
    }
  }

  const content = (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'Fraunces,serif', fontSize: 32, color: 'var(--ink)', letterSpacing: '-0.5px' }}>Find a Specialist</h1>
        <p style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 4 }}>Browse {DOCTORS.length} verified doctors across multiple specialties</p>
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 20, borderRadius: 10 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 180px' }}>
            <label className="field-label">Search</label>
            <div style={{ position: 'relative' }}>
              <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-4)' }} />
              <input className="field" style={{ paddingLeft: 32 }} placeholder="Name, specialty…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <div style={{ flex: '0 0 180px' }}>
            <label className="field-label">Specialty</label>
            <select className="field" value={filter} onChange={e => setFilter(e.target.value)}>
              {specs.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <button className="btn-green" style={{ padding: '11px 24px', fontSize: 12, borderRadius: 8, alignSelf: 'flex-end' }}>
            Search
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(296px,1fr))', gap: 14 }}>
        {filtered.map((d, i) => (
          <motion.div key={d.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .07 }}>
            <div className="card" style={{ overflow: 'hidden', borderRadius: 12 }}>
              <div style={{ background: 'linear-gradient(135deg,var(--bg-surface),var(--green-light))', padding: '20px 20px 16px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 10 }}>
                  <Avatar text={d.img} size={46} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'Fraunces,serif', fontSize: 18, color: 'var(--ink)', fontWeight: 600, lineHeight: 1.2 }}>{d.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--green)', fontWeight: 600, marginTop: 2 }}>{d.specialty}</div>
                    <div style={{ marginTop: 5 }}><Pip status={d.status} next={d.nextSlot} /></div>
                  </div>
                </div>
                <p style={{ fontSize: 11, color: 'var(--ink-3)', lineHeight: 1.65 }}>{d.bio}</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', borderBottom: '1px solid var(--border)' }}>
                {[{ v: String(d.rating), l: 'Rating' }, { v: String(d.reviews), l: 'Reviews' }, { v: d.fee, l: 'Fee' }].map((it, j) => (
                  <div key={j} style={{ padding: '10px 12px', textAlign: 'center', borderRight: j < 2 ? '1px solid var(--border)' : undefined }}>
                    <div style={{ fontFamily: 'Fraunces,serif', fontSize: 16, color: 'var(--ink)', fontWeight: 600 }}>{it.v}</div>
                    <div style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 9, color: 'var(--ink-4)', marginTop: 1 }}>{it.l}</div>
                  </div>
                ))}
              </div>
              <div style={{ padding: '12px 14px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button className="btn-outline" style={{ padding: '9px 0', width: '100%', textAlign: 'center', fontSize: 12, borderRadius: 7 }} onClick={() => setProfileDoc(d)}>Profile</button>
                <button className="btn-green" style={{ padding: '9px 0', width: '100%', textAlign: 'center', fontSize: 12, borderRadius: 7 }} disabled={d.status === 'off'} onClick={() => openBook(d)}>
                  {d.status === 'off' ? 'Unavailable' : 'Book Now'}
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Doctor profile modal */}
      <AnimatePresence>
        {profileDoc && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(26,26,23,0.6)', backdropFilter: 'blur(6px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
            onClick={() => setProfileDoc(null)}>
            <motion.div initial={{ scale: .93, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: .93 }}
              className="card" style={{ width: '100%', maxWidth: 520, padding: 0, borderRadius: 16, overflow: 'hidden' }}
              onClick={e => e.stopPropagation()}>
              {/* Header */}
              <div style={{ background: 'linear-gradient(135deg,var(--bg-surface),var(--green-light))', padding: '28px 28px 20px', borderBottom: '1px solid var(--border)', position: 'relative' }}>
                <button onClick={() => setProfileDoc(null)} style={{ position: 'absolute', top: 16, right: 16, width: 28, height: 28, border: '1px solid var(--border)', background: 'white', cursor: 'pointer', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={13} />
                </button>
                <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <Avatar text={profileDoc.img} size={60} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'Fraunces,serif', fontSize: 22, color: 'var(--ink)', fontWeight: 600, lineHeight: 1.2 }}>{profileDoc.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--green)', fontWeight: 600, marginTop: 3 }}>{profileDoc.specialty} · {profileDoc.dept}</div>
                    <div style={{ marginTop: 8 }}><Pip status={profileDoc.status} next={profileDoc.nextSlot} /></div>
                  </div>
                </div>
              </div>
              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', borderBottom: '1px solid var(--border)' }}>
                {[{ v: String(profileDoc.rating), l: 'Rating' }, { v: String(profileDoc.reviews), l: 'Reviews' }, { v: profileDoc.exp, l: 'Experience' }, { v: profileDoc.fee, l: 'Fee' }].map((it, i) => (
                  <div key={i} style={{ padding: '14px 12px', textAlign: 'center', borderRight: i < 3 ? '1px solid var(--border)' : undefined }}>
                    <div style={{ fontFamily: 'Fraunces,serif', fontSize: 17, color: 'var(--ink)', fontWeight: 600 }}>{it.v}</div>
                    <div style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 9, color: 'var(--ink-4)', marginTop: 2 }}>{it.l}</div>
                  </div>
                ))}
              </div>
              {/* Bio + actions */}
              <div style={{ padding: '20px 28px 24px' }}>
                <p style={{ fontSize: 13, color: 'var(--ink-3)', lineHeight: 1.75, marginBottom: 20 }}>{profileDoc.bio}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 20, fontSize: 12, color: 'var(--ink-3)' }}>
                  {[`Department: ${profileDoc.dept}`, `Experience: ${profileDoc.exp}`, `Languages: English, Swahili`, `Available days: Mon – Fri, 8am – 5pm`].map(info => (
                    <div key={info} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <Check size={11} style={{ color: 'var(--green)', flexShrink: 0 }} />{info}
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <button className="btn-outline" style={{ padding: '11px', textAlign: 'center', fontSize: 12, borderRadius: 8 }} onClick={() => setProfileDoc(null)}>Close</button>
                  <button className="btn-green" style={{ padding: '11px', textAlign: 'center', fontSize: 12, borderRadius: 8 }} disabled={profileDoc.status === 'off'} onClick={() => { setProfileDoc(null); openBook(profileDoc) }}>
                    {profileDoc.status === 'off' ? 'Currently Unavailable' : 'Book Appointment →'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Booking modal */}
      <AnimatePresence>
        {booking && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(26,26,23,0.6)', backdropFilter: 'blur(6px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <motion.div initial={{ scale: .93, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: .93 }}
              className="card" style={{ width: '100%', maxWidth: 460, padding: 32, borderRadius: 16 }}>
              {!done ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                    <div>
                      <div style={{ fontFamily: 'Fraunces,serif', fontSize: 24, color: 'var(--ink)' }}>Book Appointment</div>
                      <p style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 3 }}>{booking.name} · {booking.specialty}</p>
                    </div>
                    <button onClick={() => setBooking(null)} style={{ width: 28, height: 28, border: '1px solid var(--border)', background: 'none', cursor: 'pointer', color: 'var(--ink-3)', fontSize: 14, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <X size={14} />
                    </button>
                  </div>
                  {/* Step pills */}
                  <div style={{ display: 'flex', gap: 6, marginBottom: 24 }}>
                    {['Select Date', 'Choose Time', 'Confirm'].map((s, i) => (
                      <div key={s} style={{ flex: 1, padding: '8px', textAlign: 'center', borderRadius: 6, background: step === i + 1 ? 'var(--green)' : step > i + 1 ? 'var(--green-light)' : 'var(--bg-surface)', border: `1px solid ${step === i + 1 ? 'var(--green)' : step > i + 1 ? 'rgba(27,94,59,0.2)' : 'var(--border)'}`, transition: 'all 0.2s' }}>
                        <span style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 9, color: step === i + 1 ? '#fff' : step > i + 1 ? 'var(--green)' : 'var(--ink-4)', fontWeight: 600 }}>{`0${i + 1} — ${s}`}</span>
                      </div>
                    ))}
                  </div>
                  {step === 1 && (
                    <div>
                      <label className="field-label">Appointment Date</label>
                      <input className="field" type="date" value={date} onChange={e => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
                    </div>
                  )}
                  {step === 2 && (
                    <div>
                      <label className="field-label">Available Time Slots — {date}</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginTop: 8 }}>
                        {slots.map(sl => (
                          <button key={sl} onClick={() => setTime(sl)} style={{ padding: '10px', border: `1.5px solid ${time === sl ? 'var(--green)' : 'var(--border)'}`, background: time === sl ? 'var(--green-light)' : '#fff', color: time === sl ? 'var(--green)' : 'var(--ink-3)', borderRadius: 7, fontFamily: 'JetBrains Mono,monospace', fontSize: 11, cursor: 'pointer', transition: 'all 0.15s', fontWeight: time === sl ? 700 : 400 }}>{sl}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
                    <button className="btn-outline" style={{ flex: 1, padding: '11px', textAlign: 'center', fontSize: 12, borderRadius: 8 }} onClick={() => step > 1 ? setStep(step - 1) : setBooking(null)}>
                      {step > 1 ? '← Back' : 'Cancel'}
                    </button>
                    <button className="btn-green" style={{ flex: 2, padding: '12px', textAlign: 'center', borderRadius: 8 }} onClick={confirm} disabled={(step === 1 && !date) || (step === 2 && !time)}>
                      {step === 2 ? 'Confirm Booking →' : 'Next →'}
                    </button>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}
                    style={{ width: 60, height: 60, borderRadius: 12, background: '#DCFCE7', border: '1px solid #BBF7D0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 28 }}>
                    <Check size={28} style={{ color: '#166534' }} />
                  </motion.div>
                  <div style={{ fontFamily: 'Fraunces,serif', fontSize: 26, color: 'var(--ink)', marginBottom: 8 }}>Booking Confirmed!</div>
                  <p style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 12, color: 'var(--green)', fontWeight: 700, marginBottom: 4 }}>{bookedRef}</p>
                  <p style={{ fontSize: 13, color: 'var(--ink-3)', marginBottom: 20 }}>{booking.name} · {date} at {time}</p>
                  <p style={{ fontSize: 12, color: 'var(--ink-3)', marginBottom: 24, lineHeight: 1.7 }}>Appointment saved. SMS confirmation and reminder will be sent 24hrs before your visit.</p>
                  <button className="btn-green" style={{ width: '100%', padding: '12px', textAlign: 'center', borderRadius: 8 }} onClick={() => { setBooking(null); nav('/appointments') }}>
                    View My Appointments →
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )

  if (user) return <Shell user={user} active="doctors">{content}</Shell>
  return <div style={{ paddingTop: 60, padding: '72px 44px', maxWidth: 1200, margin: '0 auto' }}>{content}</div>
}

// ─── DEPARTMENTS ──────────────────────────────────────────────────────────────
const Departments = () => {
  const { user } = React.useContext(AuthCtx); const nav = useNavigate()
  const content = (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Fraunces,serif', fontSize: 32, color: 'var(--ink)', letterSpacing: '-0.5px' }}>Medical Departments</h1>
        <p style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 4 }}>Comprehensive care across every speciality — all under one platform</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 14 }}>
        {DEPARTMENTS.map((d, i) => (
          <motion.div key={d.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .07 }}>
            <div className="card" style={{ overflow: 'hidden', borderRadius: 12 }}>
              <div style={{ height: 4, background: d.col }} />
              <div style={{ padding: '22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 10, background: d.bg, border: `1.5px solid ${d.col}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{d.icon}</div>
                  <div>
                    <div style={{ fontFamily: 'Fraunces,serif', fontSize: 20, color: 'var(--ink)', fontWeight: 600 }}>{d.name}</div>
                    <span style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 10, color: d.col }}>{d.cnt} Specialists</span>
                  </div>
                </div>
                <p style={{ fontSize: 12, color: 'var(--ink-3)', lineHeight: 1.7, marginBottom: 16 }}>{d.desc}</p>
                <ul style={{ listStyle: 'none', marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {['Advanced diagnostics', 'Specialist consultations', '24/7 emergency support'].map(f => (
                    <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--ink-2)' }}>
                      <div style={{ width: 16, height: 16, borderRadius: '50%', background: d.bg, border: `1px solid ${d.col}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Check size={8} style={{ color: d.col }} />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button className="btn-outline" style={{ padding: '9px', textAlign: 'center', fontSize: 12, borderRadius: 7 }} onClick={() => nav('/doctors')}>View Doctors</button>
                  <button className="btn-green" style={{ padding: '9px', textAlign: 'center', fontSize: 12, borderRadius: 7 }} onClick={() => nav('/doctors')}>Book Now</button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
  if (user) return <Shell user={user} active="departments">{content}</Shell>
  return <div style={{ paddingTop: 60, padding: '72px 44px', maxWidth: 1200, margin: '0 auto' }}>{content}</div>
}

// ─── APPOINTMENTS ─────────────────────────────────────────────────────────────
const AppointmentsPage = () => {
  const { user } = React.useContext(AuthCtx); const nav = useNavigate()
  if (!user) { nav('/login'); return null }
  const [tab, setTab] = useState<'all' | 'upcoming' | 'past'>('all')
  const [apts, setApts] = React.useState(APPOINTMENTS)
  const cancelAppt = (id: string) => {
    APPOINTMENTS = APPOINTMENTS.map(a => a.id === id ? { ...a, status: 'Cancelled' as const } : a)
    setApts([...APPOINTMENTS])
  }
  const filtered = apts.filter(a =>
    tab === 'all' ? true :
    tab === 'upcoming' ? ['Confirmed', 'Pending', 'In Progress'].includes(a.status) :
    a.status === 'Cancelled'
  )
  return (
    <Shell user={user} active="appointments">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontFamily: 'Fraunces,serif', fontSize: 32, color: 'var(--ink)', letterSpacing: '-0.5px' }}>My Appointments</h1>
            <p style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 4 }}>Track and manage all your medical bookings</p>
          </div>
          <button className="btn-green" onClick={() => nav('/doctors')} style={{ padding: '11px 22px', fontSize: 12, borderRadius: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Plus size={13} /> Book New
          </button>
        </div>
        <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border)', marginBottom: 20 }}>
          {(['all', 'upcoming', 'past'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: '10px 20px', border: 'none', background: 'transparent', color: tab === t ? 'var(--green)' : 'var(--ink-3)', fontSize: 12, fontFamily: 'Plus Jakarta Sans,sans-serif', fontWeight: 600, cursor: 'pointer', borderBottom: tab === t ? '2px solid var(--green)' : '2px solid transparent', marginBottom: -1, transition: 'all 0.15s', textTransform: 'capitalize' }}>{t}</button>
          ))}
        </div>
        <div className="card" style={{ overflow: 'hidden', borderRadius: 12 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
                {['ID', 'Doctor', 'Specialty', 'Date & Time', 'Room', 'Status', ''].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontFamily: 'JetBrains Mono,monospace', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-4)', fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id} style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.12s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: '13px 16px' }}><span style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 10, color: 'var(--ink-4)' }}>{a.id}</span></td>
                  <td style={{ padding: '13px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar text={a.doctor.split(' ').pop()!.slice(0, 2)} size={28} />
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{a.doctor}</span>
                    </div>
                  </td>
                  <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--ink-3)' }}>{a.specialty}</td>
                  <td style={{ padding: '13px 16px' }}>
                    <div style={{ fontSize: 12, color: 'var(--ink)', fontWeight: 500 }}>{a.date}</div>
                    <div style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 10, color: 'var(--ink-4)' }}>{a.time}</div>
                  </td>
                  <td style={{ padding: '13px 16px' }}><span style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 11, color: 'var(--green)', fontWeight: 600 }}>{a.room || '—'}</span></td>
                  <td style={{ padding: '13px 16px' }}><StatusBadge status={a.status} /></td>
                  <td style={{ padding: '13px 16px' }}>
                    {a.status !== 'Cancelled' && (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button style={{ fontSize: 11, fontWeight: 600, color: 'var(--green)', background: 'var(--green-light)', border: '1px solid rgba(27,94,59,0.15)', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans,sans-serif', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Eye size={11} /> View
                        </button>
                        {(a.status === 'Pending' || a.status === 'Confirmed') && (
                          <button onClick={() => cancelAppt(a.id)} style={{ fontSize: 11, fontWeight: 600, color: 'var(--danger)', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans,sans-serif' }}>
                            Cancel
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </Shell>
  )
}

// ─── HEALTH RECORDS ───────────────────────────────────────────────────────────
const Records = () => {
  const { user } = React.useContext(AuthCtx); const nav = useNavigate()
  if (!user) { nav('/login'); return null }
  const [recSearch, setRecSearch] = React.useState('')
  const filteredRecs = HEALTH_RECORDS.filter(r =>
    r.type.toLowerCase().includes(recSearch.toLowerCase()) ||
    r.doctor.toLowerCase().includes(recSearch.toLowerCase()) ||
    r.status.toLowerCase().includes(recSearch.toLowerCase())
  )
  const statusColors: Record<string, { bg: string; c: string }> = {
    Normal:   { bg: '#DCFCE7', c: '#166534' },
    Active:   { bg: '#DBEAFE', c: '#1E40AF' },
    Reviewed: { bg: '#FEF3C7', c: '#92400E' },
  }
  return (
    <Shell user={user} active="records">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontFamily: 'Fraunces,serif', fontSize: 32, color: 'var(--ink)', letterSpacing: '-0.5px' }}>Health Records</h1>
            <p style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 4 }}>Your complete medical history — encrypted and always accessible</p>
          </div>
          <button className="btn-outline" style={{ padding: '10px 20px', fontSize: 12, borderRadius: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            ↑ Upload Record
          </button>
        </div>
        <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 340 }}>
            <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-4)' }} />
            <input className="field" style={{ paddingLeft: 32 }} placeholder="Search by type, doctor, status…" value={recSearch} onChange={e => setRecSearch(e.target.value)} />
          </div>
          <span style={{ fontSize: 12, color: 'var(--ink-4)', fontFamily: 'JetBrains Mono,monospace' }}>{filteredRecs.length} of {HEALTH_RECORDS.length} records</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filteredRecs.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06 }}>
              <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, borderRadius: 10 }}>
                <div style={{ width: 42, height: 42, borderRadius: 9, background: 'var(--bg-surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{r.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>{r.type}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>{r.doctor} · {r.date}</div>
                </div>
                <span style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 9, color: 'var(--ink-4)' }}>{r.id}</span>
                <span style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: 10, color: 'var(--ink-4)' }}>{r.size}</span>
                <StatusBadge status={r.status} />
                <button style={{ fontSize: 11, fontWeight: 700, color: 'var(--green)', background: 'var(--green-light)', border: '1px solid rgba(27,94,59,0.15)', borderRadius: 7, padding: '7px 16px', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans,sans-serif', whiteSpace: 'nowrap', transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: 5 }}
                  onMouseEnter={e => { (e.currentTarget.style.background = 'var(--green)'); (e.currentTarget.style.color = '#fff') }}
                  onMouseLeave={e => { (e.currentTarget.style.background = 'var(--green-light)'); (e.currentTarget.style.color = 'var(--green)') }}>
                  <Download size={12} /> Download
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Shell>
  )
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
const App = () => {
  const [user, setUser] = useState<User | null>(null)
  return (
    <AuthCtx.Provider value={{ user, login: u => setUser(u), logout: () => setUser(null) }}>
      <BrowserRouter>
        <Navbar user={user} logout={() => setUser(null)} />
        <Routes>
          <Route path="/"            element={<Landing />} />
          <Route path="/login"       element={<Login />} />
          <Route path="/register"    element={<Register />} />
          <Route path="/dashboard"   element={<Dashboard />} />
          <Route path="/doctors"     element={<Doctors />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/records"     element={<Records />} />
          <Route path="*"            element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthCtx.Provider>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />)
