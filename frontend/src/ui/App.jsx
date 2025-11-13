import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Chat from './Chat.jsx'
import Admin from './Admin.jsx'

export default function App() {
  const { t, i18n } = useTranslation()
  const [tab, setTab] = useState('chat')
  const [language, setLanguage] = useState('en')

  function changeLang(l) {
    setLanguage(l)
    i18n.changeLanguage(l)
  }

  return (
    <div className="min-h-full flex flex-col">
      <header className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="text-2xl font-semibold tracking-tight">{t('app_title')}</div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-sm/none opacity-90">{t('language')}</span>
              <select className="rounded-full bg-white/20 backdrop-blur px-3 py-1 text-white focus:outline-none focus:ring-2 focus:ring-white/60" value={language} onChange={(e)=>changeLang(e.target.value)}>
                <option value="en">English</option>
                <option value="tw">Twi</option>
                <option value="ha">Hausa</option>
                <option value="sw">Swahili</option>
              </select>
            </div>
            <nav className="flex gap-2 bg-white/10 rounded-full p-1">
              <button onClick={()=>setTab('chat')} className={`px-4 py-1 rounded-full ${tab==='chat'?'bg-white text-slate-900':'text-white/90'}`}>{t('chat_tab')}</button>
              <button onClick={()=>setTab('admin')} className={`px-4 py-1 rounded-full ${tab==='admin'?'bg-white text-slate-900':'text-white/90'}`}>{t('admin_tab')}</button>
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1 py-6">
        <div className="max-w-6xl mx-auto px-4">
          {tab==='chat' ? <Chat language={language} /> : <Admin />}
        </div>
      </main>
    </div>
  )
}