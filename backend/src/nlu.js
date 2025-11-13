const locales = ['en', 'tw', 'ha', 'sw']

export const serviceSynonyms = {
  en: {
    haircut: ['haircut', 'cut hair', 'barber'],
    spa: ['spa', 'massage', 'relax'],
    table: ['table', 'reservation', 'restaurant'],
  },
  tw: {
    haircut: ['ti twata', 'barber', 'twɛ me ti'],
    spa: ['spa', 'massage'],
    table: ['pono', 'resɛvɛshɛn', 'adididie'],
  },
  ha: {
    haircut: ['aske gashi', 'salon', 'yanke gashi'],
    spa: ['spa', 'shakatawa', 'massage'],
    table: ['teburi', 'ajiya', 'restaurant'],
  },
  sw: {
    haircut: ['kunyoa', 'saluni', 'haircut'],
    spa: ['spa', 'massage'],
    table: ['meza', 'hifadhi meza', 'reservation'],
  },
}

function matchService(locale, text) {
  const dict = serviceSynonyms[locale] || {}
  for (const key of Object.keys(dict)) {
    for (const term of dict[key]) {
      const re = new RegExp(`\\b${term.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i')
      if (re.test(text)) return key
    }
  }
  return null
}

function extractPeople(text) {
  const m = text.match(/(\b|\s)(\d{1,2})\s*(people|persons|ppl|mutane|watu)?/i)
  return m ? parseInt(m[2], 10) : null
}

function extractDate(text) {
  const m = text.match(/(\d{4}-\d{2}-\d{2})|(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/)
  return m ? m[0] : null
}

function extractTime(text) {
  const m = text.match(/(\d{1,2}:\d{2}\s*(am|pm)?)|(\d{1,2}\s*(am|pm))/i)
  return m ? m[0] : null
}

export function detectIntent(locale, text) {
  const s = text.toLowerCase()
  const intents = {
    en: {
      greet: /(hello|hi|hey|good\s+(morning|afternoon|evening))/,
      book_new: /(book|reserve|appointment|schedule)/,
      modify_booking: /(change|reschedule|move)/,
      cancel_booking: /(cancel|drop)/,
      ask_availability: /(availability|available|free\s+slot)/,
      ask_price: /(price|cost|how much)/,
      goodbye: /(bye|goodbye|see you)/,
    },
    tw: {
      greet: /(ete sen|maakye|maaha|maadwo)/,
      book_new: /(bɔ(\s*)booking|pɛ(\s*)berɛ|resɛvɛ)/,
      modify_booking: /(sesã|sesan|kyɛ berɛ)/,
      cancel_booking: /(twa|bɔ\s*ka|cancel)/,
      ask_availability: /(bere\s*wɔ\s*ho|available)/,
      ask_price: /(sika|bo\s*no|price)/,
      goodbye: /(bye|nante yie)/,
    },
    ha: {
      greet: /(sannu|ina\s*kwana|barka)/,
      book_new: /(ajiya|yi\s*rajista|yi\s*reservation)/,
      modify_booking: /(canza|sake\s*shirya|reschedule)/,
      cancel_booking: /(soke|soke\s*ajiya|cancel)/,
      ask_availability: /(wurin\s*yana\s*samu|availability)/,
      ask_price: /(farashi|nawa|price)/,
      goodbye: /(sai\s*an\s*jima|bye)/,
    },
    sw: {
      greet: /(habari|jambo|shalom|salamu|mambo)/,
      book_new: /(weka\s*nafasi|hifadhi|book|reservation)/,
      modify_booking: /(badilisha|badili|reschedule)/,
      cancel_booking: /(ghairi|futa|batilisha)/,
      ask_availability: /(upatikanaji|inapatikana|available)/,
      ask_price: /(bei|gharama|how\s*much)/,
      goodbye: /(kwaheri|baadaye|bye)/,
    },
  }
  const rules = intents[locale] || intents.en
  for (const [intent, re] of Object.entries(rules)) {
    if (re.test(s)) return intent
  }
  
  if (matchService(locale, s) && (extractDate(s) || extractTime(s))) return 'book_new'
  return 'unknown'
}

export function extractEntities(locale, text) {
  return {
    serviceType: matchService(locale, text),
    people: extractPeople(text),
    date: extractDate(text),
    time: extractTime(text),
  }
}

export const responses = {
  en: {
    greeting: 'Hello! What service do you need today?',
    askService: 'Please choose a service: haircut, spa, or table.',
    askDate: 'What date? Use YYYY-MM-DD.',
    askTime: 'What time?',
    askPeople: 'For how many people?',
    askName: 'What is your name? (optional)',
    askContact: 'Phone or email? (optional)',
    confirm: (b) => `Confirm: ${b.serviceType} on ${b.date} at ${b.time} for ${b.people}.`,
    booked: (id) => `Booked! Your ID is ${id}.`,
    changed: (id) => `Updated booking ${id}.`,
    canceled: (id) => `Canceled booking ${id}.`,
    availability: 'We have availability. Which date/time?',
    price: (svc, price) => `Approx price for ${svc} is $${price}.`,
    goodbye: 'Goodbye!'
  },
  tw: {
    greeting: 'Agoo! Wopɛ dɛn asɛsɛm nnɛ?',
    askService: 'Paw asɛsɛm: ti twata, spa, anaa pono.',
    askDate: 'Bɛyɛɛ da bɛn? Fa YYYY-MM-DD.',
    askTime: 'Berɛ bɛn?',
    askPeople: 'Ɛdɛn dodow nkurɔfo?',
    askName: 'Yɛfrɛ wo sɛn? (mpɛnsɛmpɛnsɛ)',
    askContact: 'Fɔne anaa email? (mpɛnsɛmpɛnsɛ)',
    confirm: (b) => `Sɛdeɛ: ${b.serviceType} ${b.date} ${b.time} ma ${b.people}.`,
    booked: (id) => `Wawɔ booking! ID: ${id}.`,
    changed: (id) => `Wasesa booking ${id}.`,
    canceled: (id) => `Waatwa booking ${id}.`,
    availability: 'Ɛwɔ bere. Da/he? ',
    price: (svc, price) => `${svc} bo no: $${price}.`,
    goodbye: 'Nante yie!'
  },
  ha: {
    greeting: 'Sannu! Wane sabis kuke so yau?',
    askService: 'Zaɓi sabis: haircut, spa, ko teburi.',
    askDate: 'Wane kwanan wata? Rubuta YYYY-MM-DD.',
    askTime: 'Wane lokaci?',
    askPeople: 'Mutane nawa?',
    askName: 'Sunan ka/ki? (zabi)',
    askContact: 'Lambar waya ko imel? (zabi)',
    confirm: (b) => `Tabbatarwa: ${b.serviceType} ${b.date} ${b.time} ga mutane ${b.people}.`,
    booked: (id) => `An yi rajista! ID: ${id}.`,
    changed: (id) => `An sabunta booking ${id}.`,
    canceled: (id) => `An soke booking ${id}.`,
    availability: 'Akwai wuri. Wane kwanan wane lokaci?',
    price: (svc, price) => `Farashin ${svc} kusan $${price}.`,
    goodbye: 'Sai anjima!'
  },
  sw: {
    greeting: 'Habari! Unahitaji huduma gani leo?',
    askService: 'Chagua: haircut, spa, au meza.',
    askDate: 'Tarehe gani? Andika YYYY-MM-DD.',
    askTime: 'Saa ngapi?',
    askPeople: 'Watu wangapi?',
    askName: 'Jina lako? (hiari)',
    askContact: 'Simu au barua pepe? (hiari)',
    confirm: (b) => `Thibitisha: ${b.serviceType} ${b.date} ${b.time} kwa watu ${b.people}.`,
    booked: (id) => `Imehifadhiwa! ID: ${id}.`,
    changed: (id) => `Imesasishwa booking ${id}.`,
    canceled: (id) => `Imeghairiwa booking ${id}.`,
    availability: 'Kuna nafasi. Tarehe/saa gani?',
    price: (svc, price) => `Bei ya ${svc} karibu $${price}.`,
    goodbye: 'Kwaheri!'
  },
}

export function getResponse(locale, key, ...args) {
  const loc = responses[locale] ? locale : 'en'
  const val = responses[loc][key]
  return typeof val === 'function' ? val(...args) : val
}