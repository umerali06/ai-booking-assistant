import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

const API = 'http://localhost:4000/api'

export default function Admin() {
  const { t } = useTranslation()
  const [token, setToken] = useState('')
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin')
  const [convos, setConvos] = useState([])
  const [bookings, setBookings] = useState([])
  const [summary, setSummary] = useState(null)
  const [selectedConvo, setSelectedConvo] = useState(null)
  const [messages, setMessages] = useState([])
  const [adminText, setAdminText] = useState('')

  async function login() {
    const res = await fetch(`${API}/admin/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) })
    const data = await res.json()
    setToken(data.token)
  }

  useEffect(() => { if (token) refresh() }, [token])

  async function refresh() {
    const convos = await fetch(`${API}/conversations`, { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json())
    const bookings = await fetch(`${API}/bookings`).then(r=>r.json())
    const summary = await fetch(`${API}/admin/analytics/summary`, { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json())
    setConvos(convos)
    setBookings(bookings)
    setSummary(summary)
  }

  useEffect(() => {
    async function loadMsgs() {
      if (!selectedConvo || !token) { setMessages([]); return }
      const msgs = await fetch(`${API}/conversations/${selectedConvo}/messages`, { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json())
      setMessages(msgs)
    }
    loadMsgs()
  }, [selectedConvo, token])

  async function sendAdmin() {
    if (!selectedConvo || !adminText.trim()) return
    await fetch(`${API}/admin/conversations/${selectedConvo}/message`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ text: adminText }) })
    setAdminText('')
    alert('Sent')
  }

  return (
    <div className="grid xl:grid-cols-3 gap-6">
      <div className="card p-6">
        <div className="text-lg font-semibold mb-3">{t('login')}</div>
        <div className="space-y-2">
          <input className="input" placeholder={t('username')} value={username} onChange={(e)=>setUsername(e.target.value)} />
          <input className="input" placeholder={t('password')} value={password} onChange={(e)=>setPassword(e.target.value)} />
          <button className="btn btn-primary w-full" onClick={login}>{t('login')}</button>
        </div>
        <div className="mt-6">
          <div className="text-lg font-semibold mb-2">{t('analytics')}</div>
          {summary && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>Completion</div>
                <div className="text-slate-600">{(summary.completionRate*100).toFixed(0)}%</div>
              </div>
              <div>
                <div className="font-medium mb-1">Conversations by language</div>
                <div className="space-y-2">
                  {summary.convosByLang.map((c,i)=> (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-24">{c.language}</span>
                      <div className="h-2 bg-slate-200 rounded-full flex-1">
                        <div className="h-2 bg-green-600 rounded-full" style={{ width: `${Math.min(100, c.count)}%` }}></div>
                      </div>
                      <span className="w-10 text-right">{c.count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-medium mb-1">Bookings by service</div>
                <div className="space-y-2">
                  {summary.bookingsBySvc.map((b,i)=> (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-24">{b.serviceType}</span>
                      <div className="h-2 bg-slate-200 rounded-full flex-1">
                        <div className="h-2 bg-indigo-600 rounded-full" style={{ width: `${Math.min(100, b.count)}%` }}></div>
                      </div>
                      <span className="w-10 text-right">{b.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card p-6">
        <div className="text-lg font-semibold mb-3">{t('conversations')}</div>
        <ul className="space-y-2">
          {convos.map((c)=> (
            <li key={c.id} className={`p-3 rounded-xl border ${selectedConvo===c.id?'bg-indigo-50 border-indigo-200':'bg-white border-slate-200'} cursor-pointer`} onClick={()=>setSelectedConvo(c.id)}>
              <div className="flex items-center justify-between">
                <div className="font-medium">ID {c.id}</div>
                <div className="text-sm text-slate-600">{c.language} • {c.status}</div>
              </div>
              <div className="text-xs text-slate-500">{new Date(c.startedAt).toLocaleString()}</div>
            </li>
          ))}
        </ul>
        {selectedConvo && (
          <div className="mt-3 max-h-56 overflow-y-auto rounded-xl bg-slate-50 p-3">
            {messages.map(m => (
              <div key={m.id} className={`mb-2 ${m.sender==='user'?'text-right':''}`}>
                <span className={`inline-block px-3 py-1 rounded-xl ${m.sender==='user'?'bg-indigo-600 text-white':'bg-white ring-1 ring-slate-200'}`}>{m.sender}: {m.text}</span>
              </div>
            ))}
          </div>
        )}
        <div className="mt-3">
          <textarea className="w-full rounded-xl border border-slate-300 bg-white p-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" rows={3} value={adminText} onChange={(e)=>setAdminText(e.target.value)} placeholder="Type admin message..."></textarea>
          <button className="mt-2 btn btn-primary w-full" onClick={sendAdmin}>{t('take_over')}</button>
        </div>
      </div>

      <div className="card p-6 xl:col-span-1">
        <div className="text-lg font-semibold mb-3">{t('bookings')}</div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-slate-600">
                <th className="py-2 pr-4">ID</th>
                <th className="py-2 pr-4">Service</th>
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 pr-4">Time</th>
                <th className="py-2 pr-4">People</th>
                <th className="py-2 pr-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id} className="border-t border-slate-200">
                  <td className="py-2 pr-4">{b.id}</td>
                  <td className="py-2 pr-4">{b.serviceType}</td>
                  <td className="py-2 pr-4">{b.date}</td>
                  <td className="py-2 pr-4">{b.time}</td>
                  <td className="py-2 pr-4">{b.people}</td>
                  <td className="py-2 pr-4">{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}