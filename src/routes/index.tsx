import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  LayoutDashboard, Calendar, Users, Scissors, UserCheck,
  BarChart2, Settings, Bot, Bell, Plus, Send, Square, X,
  TrendingUp, DollarSign, Percent, ChevronRight,
} from 'lucide-react'
import { Streamdown } from 'streamdown'
import { useAIChat } from '@/lib/ai-hook'

// ─── Palette ─────────────────────────────────────────────────────
const P = {
  bg0: '#0d0b09',
  bg1: '#161210',
  bg2: '#1c1814',
  bg3: '#2a241d',
  bg4: '#3a3228',
  accent: '#b8832a',
  gold: '#d4a44c',
  cream: '#f0e8d8',
  sand: '#9a8c7a',
  smoke: '#5a5040',
  success: '#5cb87a',
  successBg: '#172416',
  warning: '#d4883a',
  warningBg: '#2a1e0e',
  info: '#6a9bd4',
  infoBg: '#141e2e',
  danger: '#d46a6a',
  dangerBg: '#2a1414',
}

// ─── Data ─────────────────────────────────────────────────────────
type Status = 'concluído' | 'em andamento' | 'agendado' | 'cancelado'

interface Appointment {
  id: number
  time: string
  client: string
  service: string
  barber: string
  status: Status
  value: number
}

const BARBERS = [
  { id: 1, name: 'Marcus Oliveira', role: 'Sênior', status: 'ocupado', initials: 'MO', color: '#b8832a' },
  { id: 2, name: 'Davi Carvalho', role: 'Barbeiro', status: 'disponível', initials: 'DC', color: '#5cb87a' },
  { id: 3, name: 'Rafael Mendes', role: 'Júnior', status: 'ocupado', initials: 'RM', color: '#6a9bd4' },
]

const APPOINTMENTS: Appointment[] = [
  { id: 1,  time: '08:30', client: 'Fernando Alves',    service: 'Combo Corte + Barba',   barber: 'Marcus', status: 'concluído',    value: 75 },
  { id: 2,  time: '09:00', client: 'Rodrigo Pimentel',  service: 'Degradê',                barber: 'Davi',   status: 'concluído',    value: 55 },
  { id: 3,  time: '09:45', client: 'Bruno Nascimento',  service: 'Corte Clássico',         barber: 'Rafael', status: 'em andamento', value: 45 },
  { id: 4,  time: '10:15', client: 'Thiago Magalhães',  service: 'Barba Completa',         barber: 'Marcus', status: 'em andamento', value: 35 },
  { id: 5,  time: '11:00', client: 'Lucas Ferreira',    service: 'Combo Corte + Barba',   barber: 'Davi',   status: 'agendado',     value: 75 },
  { id: 6,  time: '11:30', client: 'Pedro Cavalcanti',  service: 'Degradê',                barber: 'Marcus', status: 'agendado',     value: 55 },
  { id: 7,  time: '12:00', client: 'André Monteiro',    service: 'Corte Clássico',         barber: 'Rafael', status: 'agendado',     value: 45 },
  { id: 8,  time: '14:00', client: 'Caio Rezende',      service: 'Relaxamento Capilar',    barber: 'Davi',   status: 'agendado',     value: 95 },
  { id: 9,  time: '14:30', client: 'Vinícius Torres',   service: 'Barba Completa',         barber: 'Marcus', status: 'agendado',     value: 35 },
  { id: 10, time: '15:00', client: 'Guilherme Santos',  service: 'Combo Corte + Barba',   barber: 'Rafael', status: 'agendado',     value: 75 },
  { id: 11, time: '15:45', client: 'Matheus Correia',   service: 'Degradê',                barber: 'Davi',   status: 'agendado',     value: 55 },
  { id: 12, time: '16:30', client: 'Igor Barbosa',      service: 'Corte Clássico',         barber: 'Marcus', status: 'agendado',     value: 45 },
]

const STATUS_CFG: Record<Status, { label: string; color: string; bg: string }> = {
  'concluído':    { label: 'Concluído',    color: P.success, bg: P.successBg },
  'em andamento': { label: 'Em Andamento', color: P.warning, bg: P.warningBg },
  'agendado':     { label: 'Agendado',     color: P.info,    bg: P.infoBg    },
  'cancelado':    { label: 'Cancelado',    color: P.danger,  bg: P.dangerBg  },
}

const NAV = [
  { icon: LayoutDashboard, label: 'Dashboard'     },
  { icon: Calendar,        label: 'Agendamentos', badge: 8 },
  { icon: Users,           label: 'Clientes'      },
  { icon: Scissors,        label: 'Serviços'      },
  { icon: UserCheck,       label: 'Barbeiros'     },
  { icon: BarChart2,       label: 'Relatórios'    },
  { icon: Settings,        label: 'Configurações' },
]

// ─── Hooks ────────────────────────────────────────────────────────
function useCountUp(target: number, duration = 1400) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let n = 0
    const step = target / (duration / 16)
    const id = setInterval(() => {
      n += step
      if (n >= target) { setVal(target); clearInterval(id) }
      else setVal(Math.floor(n))
    }, 16)
    return () => clearInterval(id)
  }, [target, duration])
  return val
}

// ─── Status Badge ─────────────────────────────────────────────────
function Badge({ status }: { status: Status }) {
  const { label, color, bg } = STATUS_CFG[status]
  return (
    <span
      style={{ background: bg, color, border: `1px solid ${color}30` }}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
    >
      <span style={{ background: color }} className="w-1.5 h-1.5 rounded-full" />
      {label}
    </span>
  )
}

// ─── AI Chat Panel ────────────────────────────────────────────────
function ChatPanel({ onClose }: { onClose: () => void }) {
  const [input, setInput] = useState('')
  const { messages, sendMessage, isLoading, stop } = useAIChat()
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const SUGGESTIONS = [
    'Qual é o faturamento de hoje?',
    'Quantos agendamentos restam?',
    'Quais barbeiros estão disponíveis?',
  ]

  return (
    <div
      style={{ background: `linear-gradient(160deg, #1c1510 0%, ${P.bg0} 100%)`, borderLeft: `1px solid ${P.bg3}` }}
      className="fixed right-0 top-0 bottom-0 w-[400px] z-50 flex flex-col shadow-2xl"
    >
      <div style={{ borderBottom: `1px solid ${P.bg3}` }} className="flex items-center justify-between px-5 py-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div style={{ background: `${P.accent}18`, border: `1px solid ${P.accent}35` }} className="w-9 h-9 rounded-xl flex items-center justify-center">
            <Bot style={{ color: P.accent, width: 16, height: 16 }} />
          </div>
          <div>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", color: P.cream, fontSize: 15, fontWeight: 600, lineHeight: 1.2 }}>Assistente IA</p>
            <p style={{ color: P.smoke, fontSize: 11 }}>Salão Masculino</p>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{ color: P.sand }}
          className="w-8 h-8 rounded-lg hover:bg-[#2a241d] transition-colors flex items-center justify-center"
        >
          <X style={{ width: 15, height: 15 }} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
        {messages.length === 0 ? (
          <div className="text-center py-10">
            <div style={{ background: `${P.accent}12`, border: `1px solid ${P.accent}22` }} className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Scissors style={{ color: P.accent, width: 22, height: 22 }} />
            </div>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", color: P.cream, fontSize: 17, fontWeight: 600 }} className="mb-1">Como posso ajudar?</p>
            <p style={{ color: P.sand, fontSize: 13 }} className="mb-6 leading-relaxed">Pergunte sobre agendamentos,<br />serviços ou faturamento.</p>
            <div className="space-y-2">
              {SUGGESTIONS.map(q => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  style={{ background: P.bg2, border: `1px solid ${P.bg3}`, color: P.sand, fontSize: 12 }}
                  className="block w-full text-left px-4 py-2.5 rounded-xl hover:border-[#b8832a44] hover:text-[#f0e8d8] transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div
                style={msg.role === 'assistant'
                  ? { background: `${P.accent}18`, border: `1px solid ${P.accent}30`, color: P.accent }
                  : { background: P.bg3, color: P.cream }}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 self-end"
              >
                {msg.role === 'assistant' ? <Bot style={{ width: 13, height: 13 }} /> : 'V'}
              </div>
              <div
                style={msg.role === 'user'
                  ? { background: `${P.accent}1a`, border: `1px solid ${P.accent}28`, color: P.cream, borderBottomRightRadius: 4 }
                  : { background: P.bg2, border: `1px solid ${P.bg3}`, color: P.sand, borderBottomLeftRadius: 4 }}
                className="max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed"
              >
                {msg.parts.map((part, i) =>
                  part.type === 'text' && part.content ? (
                    <div key={i} className="prose prose-sm max-w-none">
                      <Streamdown>{part.content}</Streamdown>
                    </div>
                  ) : null
                )}
              </div>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <div style={{ borderTop: `1px solid ${P.bg3}` }} className="p-4 flex-shrink-0">
        {isLoading && (
          <div className="flex justify-center mb-3">
            <button
              onClick={stop}
              style={{ background: P.bg2, border: `1px solid ${P.bg3}`, color: P.sand, fontSize: 12 }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors hover:bg-[#2a241d]"
            >
              <Square style={{ width: 12, height: 12 }} className="fill-current" />
              Parar
            </button>
          </div>
        )}
        <form onSubmit={(e) => { e.preventDefault(); if (input.trim()) { sendMessage(input); setInput('') } }}>
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte sobre o salão..."
              disabled={isLoading}
              style={{ background: P.bg2, border: `1px solid ${P.bg3}`, color: P.cream, fontSize: 13 }}
              className="flex-1 rounded-xl px-4 py-2.5 placeholder-[#5a5040] focus:outline-none focus:border-[#b8832a55] transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              style={{ background: input.trim() && !isLoading ? `linear-gradient(135deg, ${P.accent}, ${P.gold})` : P.bg3 }}
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-all flex-shrink-0 disabled:cursor-not-allowed"
            >
              <Send style={{ color: input.trim() && !isLoading ? P.bg0 : P.smoke, width: 15, height: 15 }} />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────
function Home() {
  const [filter, setFilter] = useState<'todos' | Status>('todos')
  const [chatOpen, setChatOpen] = useState(false)
  const [activeNav, setActiveNav] = useState('Dashboard')

  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  const realized  = APPOINTMENTS.filter(a => a.status === 'concluído').reduce((s, a) => s + a.value, 0)
  const projected = APPOINTMENTS.reduce((s, a) => s + a.value, 0)
  const completed = APPOINTMENTS.filter(a => a.status === 'concluído').length
  const inProgress = APPOINTMENTS.filter(a => a.status === 'em andamento').length

  const cRealized  = useCountUp(realized)
  const cProjected = useCountUp(projected)
  const cTotal     = useCountUp(APPOINTMENTS.length)

  const filtered = filter === 'todos' ? APPOINTMENTS : APPOINTMENTS.filter(a => a.status === filter)

  const barberRevenue = APPOINTMENTS.reduce<Record<string, number>>((acc, a) => {
    acc[a.barber] = (acc[a.barber] || 0) + a.value
    return acc
  }, {})

  return (
    <div style={{ background: P.bg0, fontFamily: "'Syne', system-ui, sans-serif" }} className="flex h-screen overflow-hidden">

      {/* ── Sidebar ── */}
      <aside style={{ background: P.bg1, borderRight: `1px solid ${P.bg3}`, width: 240 }} className="flex-shrink-0 flex flex-col">
        <div style={{ borderBottom: `1px solid ${P.bg3}` }} className="px-5 py-5">
          <div className="flex items-center gap-3">
            <div style={{ background: `linear-gradient(135deg, ${P.accent}, ${P.gold})` }} className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg">
              <Scissors style={{ color: P.bg0, width: 17, height: 17 }} />
            </div>
            <div>
              <p style={{ fontFamily: "'Cormorant Garamond', serif", color: P.cream, fontSize: 16, fontWeight: 700, lineHeight: 1.1 }}>Salão</p>
              <p style={{ color: P.accent, fontSize: 9, fontWeight: 700, letterSpacing: '0.12em' }} className="uppercase mt-0.5">Masculino</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {NAV.map(({ icon: Icon, label, badge }) => {
            const active = activeNav === label
            return (
              <button
                key={label}
                onClick={() => setActiveNav(label)}
                style={active
                  ? { background: `${P.accent}14`, borderLeft: `2px solid ${P.accent}`, color: P.gold, paddingLeft: 14 }
                  : { color: P.sand, borderLeft: '2px solid transparent', paddingLeft: 14 }}
                className="w-full flex items-center gap-3 pr-3 py-2.5 rounded-lg text-sm transition-all hover:bg-[#1c1814] hover:text-[#f0e8d8]"
              >
                <Icon style={{ width: 15, height: 15, flexShrink: 0 }} />
                <span className="flex-1 text-left font-medium">{label}</span>
                {badge && (
                  <span style={{ background: P.accent, color: P.bg0, fontSize: 10, fontWeight: 700 }} className="px-1.5 py-0.5 rounded-full">{badge}</span>
                )}
              </button>
            )
          })}
        </nav>

        <div style={{ borderTop: `1px solid ${P.bg3}` }} className="px-3 py-4 space-y-3">
          <button
            onClick={() => setChatOpen(true)}
            style={{ background: `${P.accent}12`, border: `1px solid ${P.accent}28`, color: P.accent }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all hover:bg-[#b8832a22]"
          >
            <Bot style={{ width: 15, height: 15 }} />
            Assistente IA
          </button>
          <div className="flex items-center gap-3 px-2">
            <div style={{ background: `${P.accent}20`, border: `1px solid ${P.accent}30`, color: P.accent, fontFamily: "'Cormorant Garamond', serif" }} className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0">
              AD
            </div>
            <div>
              <p style={{ color: P.cream, fontSize: 12, fontWeight: 600 }}>Administrador</p>
              <p style={{ color: P.smoke, fontSize: 10 }}>Proprietário</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header style={{ background: `${P.bg1}88`, borderBottom: `1px solid ${P.bg3}`, backdropFilter: 'blur(8px)' }} className="flex-shrink-0 flex items-center justify-between px-6 py-4">
          <div>
            <h1 style={{ fontFamily: "'Cormorant Garamond', serif", color: P.cream, fontSize: 20, fontWeight: 700, lineHeight: 1.1 }}>{activeNav}</h1>
            <p style={{ color: P.sand, fontSize: 12, marginTop: 2 }} className="capitalize">{today}</p>
          </div>
          <div className="flex items-center gap-3">
            <button style={{ background: P.bg2, border: `1px solid ${P.bg3}`, color: P.sand }} className="relative w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:text-[#f0e8d8]">
              <Bell style={{ width: 15, height: 15 }} />
              <span style={{ background: P.accent }} className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full" />
            </button>
            <button
              onClick={() => setChatOpen(true)}
              style={{ background: `linear-gradient(135deg, ${P.accent}, ${P.gold})`, color: P.bg0, fontSize: 13, fontWeight: 700 }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl transition-opacity hover:opacity-90 shadow-lg"
            >
              <Plus style={{ width: 15, height: 15 }} />
              Novo Agendamento
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Agendamentos Hoje', value: cTotal, suffix: '', sub: `${completed} concluídos · ${inProgress} em andamento`, Icon: Calendar, color: P.info, bg: P.infoBg },
              { label: 'Receita Realizada', value: cRealized, prefix: 'R$\u00a0', sub: `de R$\u00a0${projected} previstos`, Icon: DollarSign, color: P.success, bg: P.successBg },
              { label: 'Receita Projetada', value: cProjected, prefix: 'R$\u00a0', sub: 'total do dia', Icon: TrendingUp, color: P.accent, bg: P.warningBg },
              { label: 'Taxa de Ocupação', value: 78, suffix: '%', sub: '3 de 3 barbeiros ativos', Icon: Percent, color: P.warning, bg: P.warningBg },
            ].map(({ label, value, prefix = '', suffix = '', sub, Icon, color, bg }) => (
              <div key={label} style={{ background: P.bg1, border: `1px solid ${P.bg3}` }} className="rounded-2xl p-5 hover:border-[#3a3228] transition-colors">
                <div style={{ background: bg, width: 36, height: 36, borderRadius: 10 }} className="flex items-center justify-center mb-4">
                  <Icon style={{ color, width: 16, height: 16 }} />
                </div>
                <p style={{ fontFamily: "'Cormorant Garamond', serif", color, fontSize: 26, fontWeight: 700, lineHeight: 1 }}>
                  {prefix}{value.toLocaleString('pt-BR')}{suffix}
                </p>
                <p style={{ color: P.cream, fontSize: 12, fontWeight: 600, marginTop: 4 }}>{label}</p>
                <p style={{ color: P.smoke, fontSize: 11, marginTop: 3 }}>{sub}</p>
              </div>
            ))}
          </div>

          {/* Content grid */}
          <div className="grid grid-cols-3 gap-5">

            {/* Appointments table */}
            <div style={{ background: P.bg1, border: `1px solid ${P.bg3}` }} className="col-span-2 rounded-2xl overflow-hidden">
              <div style={{ borderBottom: `1px solid ${P.bg3}` }} className="flex items-center justify-between px-5 py-4">
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", color: P.cream, fontSize: 16, fontWeight: 700 }}>Agendamentos do Dia</h2>
                <div className="flex gap-1.5">
                  {(['todos', 'concluído', 'em andamento', 'agendado'] as const).map(f => {
                    const active = filter === f
                    return (
                      <button
                        key={f}
                        onClick={() => setFilter(f)}
                        style={active
                          ? { background: `${P.accent}18`, border: `1px solid ${P.accent}45`, color: P.gold }
                          : { border: `1px solid ${P.bg3}`, color: P.smoke }}
                        className="px-3 py-1 rounded-lg text-xs font-semibold transition-all hover:border-[#3a3228] hover:text-[#9a8c7a]"
                      >
                        {f === 'todos' ? 'Todos' : f === 'concluído' ? 'Concluídos' : f === 'em andamento' ? 'Em Andamento' : 'Agendados'}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${P.bg3}` }}>
                      {['Horário', 'Cliente', 'Serviço', 'Barbeiro', 'Status', 'Valor'].map(h => (
                        <th key={h} style={{ color: P.smoke, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textAlign: 'left', padding: '10px 16px' }} className="uppercase">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((apt, i) => (
                      <tr
                        key={apt.id}
                        style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${P.bg2}` : 'none' }}
                        className="transition-colors hover:bg-[#1c1814]"
                      >
                        <td style={{ padding: '11px 16px' }}>
                          <span style={{ color: P.accent, fontFamily: 'monospace', fontSize: 13, fontWeight: 700 }}>{apt.time}</span>
                        </td>
                        <td style={{ padding: '11px 16px' }}>
                          <span style={{ color: P.cream, fontSize: 13, fontWeight: 500 }}>{apt.client}</span>
                        </td>
                        <td style={{ padding: '11px 16px' }}>
                          <span style={{ color: P.sand, fontSize: 13 }}>{apt.service}</span>
                        </td>
                        <td style={{ padding: '11px 16px' }}>
                          <span style={{ color: P.sand, fontSize: 13 }}>{apt.barber}</span>
                        </td>
                        <td style={{ padding: '11px 16px' }}>
                          <Badge status={apt.status} />
                        </td>
                        <td style={{ padding: '11px 16px' }}>
                          <span style={{ color: P.cream, fontFamily: 'monospace', fontSize: 13, fontWeight: 700 }}>R$ {apt.value}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Side panel */}
            <div className="col-span-1 space-y-4">

              {/* Barbers */}
              <div style={{ background: P.bg1, border: `1px solid ${P.bg3}` }} className="rounded-2xl overflow-hidden">
                <div style={{ borderBottom: `1px solid ${P.bg3}` }} className="px-5 py-4">
                  <h2 style={{ fontFamily: "'Cormorant Garamond', serif", color: P.cream, fontSize: 16, fontWeight: 700 }}>Barbeiros</h2>
                </div>
                <div className="p-3 space-y-2">
                  {BARBERS.map(b => (
                    <div key={b.id} style={{ border: `1px solid ${P.bg3}` }} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#1c1814] transition-colors">
                      <div style={{ background: `${b.color}20`, border: `1px solid ${b.color}40`, width: 36, height: 36, borderRadius: 10 }} className="flex items-center justify-center flex-shrink-0">
                        <span style={{ color: b.color, fontSize: 11, fontWeight: 800, fontFamily: "'Cormorant Garamond', serif" }}>{b.initials}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p style={{ color: P.cream, fontSize: 12, fontWeight: 600 }} className="truncate">{b.name}</p>
                        <p style={{ color: P.smoke, fontSize: 11 }}>{b.role}</p>
                      </div>
                      <span
                        style={b.status === 'disponível'
                          ? { background: P.successBg, color: P.success, border: `1px solid ${P.success}30`, fontSize: 10 }
                          : { background: P.warningBg, color: P.warning, border: `1px solid ${P.warning}30`, fontSize: 10 }}
                        className="px-2 py-0.5 rounded-full font-semibold"
                      >
                        {b.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Revenue goal */}
              <div style={{ background: P.bg1, border: `1px solid ${P.bg3}` }} className="rounded-2xl p-5">
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", color: P.cream, fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Meta do Dia</h2>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-end">
                    <span style={{ color: P.sand, fontSize: 12 }}>Realizado</span>
                    <span style={{ fontFamily: "'Cormorant Garamond', serif", color: P.gold, fontSize: 18, fontWeight: 700 }}>R$ {realized}</span>
                  </div>
                  <div style={{ height: 6, background: P.bg3, borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ width: `${Math.min((realized / 800) * 100, 100)}%`, background: `linear-gradient(90deg, ${P.accent}, ${P.gold})`, height: '100%', borderRadius: 3, transition: 'width 1.6s ease-out' }} />
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: P.smoke, fontSize: 11 }}>Meta: R$ 800</span>
                    <span style={{ color: P.sand, fontSize: 11 }}>{Math.round((realized / 800) * 100)}%</span>
                  </div>
                </div>
                <div style={{ borderTop: `1px solid ${P.bg3}`, paddingTop: 12 }} className="space-y-2.5">
                  {BARBERS.map(b => {
                    const rev = barberRevenue[b.initials.slice(0, b.name.split(' ')[0].length > 3 ? 3 : 1)] || barberRevenue[b.name.split(' ')[0]] || 0
                    const bRev = APPOINTMENTS.filter(a => a.barber === b.name.split(' ')[0]).reduce((s, a) => s + a.value, 0)
                    return (
                      <div key={b.id} className="flex items-center gap-3">
                        <span style={{ color: P.sand, fontSize: 11, width: 50, flexShrink: 0 }}>{b.name.split(' ')[0]}</span>
                        <div style={{ flex: 1, height: 5, background: P.bg3, borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ width: `${(bRev / projected) * 100}%`, background: b.color, height: '100%', borderRadius: 3 }} />
                        </div>
                        <span style={{ color: P.smoke, fontSize: 11, width: 48, textAlign: 'right', fontFamily: 'monospace', flexShrink: 0 }}>R$ {bRev}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Popular services */}
              <div style={{ background: P.bg1, border: `1px solid ${P.bg3}` }} className="rounded-2xl p-5">
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", color: P.cream, fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Serviços Populares</h2>
                <div className="space-y-3">
                  {[
                    { name: 'Combo Corte + Barba', count: 4, pct: 33 },
                    { name: 'Degradê',             count: 3, pct: 25 },
                    { name: 'Corte Clássico',      count: 3, pct: 25 },
                    { name: 'Barba Completa',      count: 2, pct: 17 },
                  ].map(({ name, count, pct }) => (
                    <div key={name}>
                      <div className="flex justify-between mb-1.5">
                        <span style={{ color: P.sand, fontSize: 12 }}>{name}</span>
                        <span style={{ color: P.smoke, fontSize: 11, fontFamily: 'monospace' }}>{count}×</span>
                      </div>
                      <div style={{ height: 5, background: P.bg3, borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, background: `${P.accent}70`, height: '100%', borderRadius: 3 }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* AI Chat overlay */}
      {chatOpen && (
        <>
          <div
            style={{ background: `${P.bg0}99`, backdropFilter: 'blur(4px)' }}
            className="fixed inset-0 z-40"
            onClick={() => setChatOpen(false)}
          />
          <ChatPanel onClose={() => setChatOpen(false)} />
        </>
      )}
    </div>
  )
}

export const Route = createFileRoute('/')({
  component: Home,
})
