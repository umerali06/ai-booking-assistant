import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  en: {
    translation: {
      app_title: 'AI Booking Assistant',
      chat_tab: 'Chat',
      admin_tab: 'Admin',
      language: 'Language',
      input_placeholder: 'Type a message... (e.g., "Book a haircut")',
      send: 'Send',
      quick_change_date: 'Change date',
      quick_cancel: 'Cancel booking',
      quick_availability: 'Check availability',
      start_chat: 'Start Conversation',
      login: 'Login',
      username: 'Username',
      password: 'Password',
      conversations: 'Conversations',
      bookings: 'Bookings',
      analytics: 'Analytics',
      take_over: 'Take Over',
    }
  },
  tw: {
    translation: {
      app_title: 'AI Booking Assistant',
      chat_tab: 'Akɔneaba',
      admin_tab: 'Admin',
      language: 'Kasa',
      input_placeholder: 'Kyerɛw asɛm... (e.g., "Bɔ booking")',
      send: 'Mane',
      quick_change_date: 'Sesã da',
      quick_cancel: 'Twa booking',
      quick_availability: 'Hwɛ bere',
      start_chat: 'Fi akɔneaba',
      login: 'Login',
      username: 'Din',
      password: 'Password',
      conversations: 'Nkomɔ',
      bookings: 'Bookings',
      analytics: 'Akonta',
      take_over: 'Fa so',
    }
  },
  ha: {
    translation: {
      app_title: 'AI Booking Assistant',
      chat_tab: 'Tattaunawa',
      admin_tab: 'Admin',
      language: 'Harshe',
      input_placeholder: 'Rubuta saƙo... (misali, "Yi ajiyar haircut")',
      send: 'Aika',
      quick_change_date: 'Canza kwanan wata',
      quick_cancel: 'Soke booking',
      quick_availability: 'Duba wuri',
      start_chat: 'Fara Tattaunawa',
      login: 'Shiga',
      username: 'Suna',
      password: 'Kalmar sirri',
      conversations: 'Hira',
      bookings: 'Bookings',
      analytics: 'Kididdiga',
      take_over: 'Karɓa',
    }
  },
  sw: {
    translation: {
      app_title: 'AI Booking Assistant',
      chat_tab: 'Gumzo',
      admin_tab: 'Admin',
      language: 'Lugha',
      input_placeholder: 'Andika ujumbe... (mf., "Hifadhi kunyoa")',
      send: 'Tuma',
      quick_change_date: 'Badilisha tarehe',
      quick_cancel: 'Ghairi booking',
      quick_availability: 'Angalia nafasi',
      start_chat: 'Anza Mazungumzo',
      login: 'Ingia',
      username: 'Jina',
      password: 'Nenosiri',
      conversations: 'Mazungumzo',
      bookings: 'Bookings',
      analytics: 'Takwimu',
      take_over: 'Chukua udhibiti',
    }
  },
}

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n