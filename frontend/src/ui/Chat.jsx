import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

const API = 'http://localhost:4000/api'

export default function Chat({ language }) {
  const { t } = useTranslation()
  const [conversationId, setConversationId] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [ttsEnabled, setTtsEnabled] = useState(true)
  const [recording, setRecording] = useState(false)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const [recognizing, setRecognizing] = useState(false)
  const recognitionRef = useRef(null)

  useEffect(() => {
    if (!conversationId) return
    const last = messages[messages.length - 1]
    if (ttsEnabled && last && last.sender==='bot' && window.speechSynthesis) {
      const utter = new SpeechSynthesisUtterance(last.text)
      speechSynthesis.speak(utter)
    }
  }, [messages, conversationId, ttsEnabled])

  async function startConversation() {
    const res = await fetch(`${API}/conversations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language }) })
    const data = await res.json()
    setConversationId(data.id)
    setMessages([{ conversationId: data.id, sender: 'bot', text: data.greeting }])
  }

  async function send() {
    if (!text.trim() || !conversationId) return
    const res = await fetch(`${API}/chat/send`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ conversationId, text }) })
    const data = await res.json()
    setMessages(m => [...m, { conversationId, sender: 'user', text }, { conversationId, sender: 'bot', text: data.reply }])
    setText('')
  }

  function quick(msg) {
    setText(msg)
  }

  function token() { return btoa('demo') }

  async function toggleRecording() {
    if (recording) {
      mediaRecorderRef.current?.stop()
      setRecording(false)
    } else {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      mediaRecorderRef.current = mr
      chunksRef.current = []
      mr.ondataavailable = (e) => chunksRef.current.push(e.data)
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        console.log('Recorded audio blob', blob)
      }
      mr.start()
      setRecording(true)
    }
  }

  function toggleRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { alert('SpeechRecognition not supported'); return }
    if (recognizing) {
      recognitionRef.current?.stop()
      setRecognizing(false)
    } else {
      const rec = new SR()
      recognitionRef.current = rec
      rec.lang = language
      rec.onresult = (e) => {
        const t = Array.from(e.results).map(r=>r[0].transcript).join(' ')
        setText(t)
      }
      rec.onend = () => setRecognizing(false)
      rec.start()
      setRecognizing(true)
    }
  }

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 card p-6">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <button onClick={startConversation} className="btn btn-primary">{t('start_chat')}</button>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={ttsEnabled} onChange={(e)=>setTtsEnabled(e.target.checked)} /> TTS
          </label>
          <button onClick={toggleRecording} className={`btn ${recording?'bg-red-600 text-white hover:bg-red-700':'btn-secondary'}`}>{recording?'Stop Recording':'Record Voice'}</button>
          <button onClick={toggleRecognition} className={`btn ${recognizing?'bg-purple-600 text-white hover:bg-purple-700':'btn-secondary'}`}>{recognizing?'Stop STT':'Start STT'}</button>
        </div>
        <div className="rounded-2xl bg-slate-50 h-[520px] overflow-y-auto p-4">
          {messages.map((m, i) => (
            <div key={i} className={`mb-3 flex ${m.sender==='user'?'justify-end':'justify-start'}`}>
              <div className={`max-w-[75%] px-4 py-2 rounded-2xl shadow ${m.sender==='user'?'bg-gradient-to-r from-indigo-600 to-purple-600 text-white':'bg-white ring-1 ring-slate-200'}`}>
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3">
          <input className="input" value={text} onChange={(e)=>setText(e.target.value)} placeholder={t('input_placeholder')} />
          <button className="btn btn-primary" onClick={send}>{t('send')}</button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="chip" onClick={()=>quick('change date')}>{t('quick_change_date')}</button>
          <button className="chip" onClick={()=>quick('cancel booking id 1')}>{t('quick_cancel')}</button>
          <button className="chip" onClick={()=>quick('check availability')}>{t('quick_availability')}</button>
        </div>
      </div>
      <div className="card p-6">
        <div className="text-lg font-semibold mb-3">Services</div>
        <ul className="space-y-2 text-sm">
          <li className="flex items-center justify-between"><span>Haircut</span><span className="text-slate-500">~$25</span></li>
          <li className="flex items-center justify-between"><span>Spa</span><span className="text-slate-500">~$60</span></li>
          <li className="flex items-center justify-between"><span>Table</span><span className="text-slate-500">Reservation</span></li>
        </ul>
      </div>
    </div>
  )
}