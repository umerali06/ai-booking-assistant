import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'
import { db, initSchema } from './db.js'
import { detectIntent, extractEntities, getResponse, serviceSynonyms } from './nlu.js'

dotenv.config({ path: process.env.ENV_PATH || './backend/.env' })

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'

const app = express()
app.use(cors())
app.use(express.json())

function authMiddleware(req, res, next) {
  const hdr = req.headers.authorization || ''
  const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Unauthorized' })
  try {
    jwt.verify(token, JWT_SECRET)
    next()
  } catch (e) {
    res.status(401).json({ error: 'Invalid token' })
  }
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {}
  if ((username || '') === 'admin' && (password || '') === 'admin') {
    const token = jwt.sign({ sub: 'admin' }, JWT_SECRET, { expiresIn: '1d' })
    res.json({ token })
  } else {
    res.status(401).json({ error: 'Invalid credentials' })
  }
})

app.get('/api/services', async (req, res) => {
  const services = await db('services').select('*')
  res.json(services)
})

app.post('/api/bookings', async (req, res) => {
  const { name, contact, date, time, people, serviceType } = req.body || {}
  if (!date || !time || !people || !serviceType) return res.status(400).json({ error: 'Missing fields' })
  const [id] = await db('bookings').insert({ name, contact, date, time, people, serviceType, status: 'active', updatedAt: db.fn.now() })
  res.json({ id })
})

app.get('/api/bookings', async (req, res) => {
  const { status, serviceType, date } = req.query
  let q = db('bookings').select('*')
  if (status) q = q.where({ status })
  if (serviceType) q = q.where({ serviceType })
  if (date) q = q.where({ date })
  const rows = await q.orderBy('createdAt', 'desc')
  res.json(rows)
})

app.patch('/api/bookings/:id', async (req, res) => {
  const id = Number(req.params.id)
  const patch = {}
  ;['date','time','people','status'].forEach(k => { if (req.body && req.body[k] !== undefined) patch[k] = req.body[k] })
  if (Object.keys(patch).length === 0) return res.status(400).json({ error: 'No changes' })
  patch.updatedAt = db.fn.now()
  await db('bookings').where({ id }).update(patch)
  res.json({ id })
})

app.post('/api/conversations', async (req, res) => {
  const { language } = req.body || {}
  const lang = ['en','tw','ha','sw'].includes(language) ? language : 'en'
  const [id] = await db('conversations').insert({ language: lang, status: 'active', state_json: JSON.stringify({ step: 0 }) })
  await db('messages').insert({ conversationId: id, sender: 'bot', text: getResponse(lang, 'greeting') })
  res.json({ id, greeting: getResponse(lang, 'greeting') })
})

app.get('/api/conversations', authMiddleware, async (req, res) => {
  const convos = await db('conversations').select('*').orderBy('startedAt', 'desc')
  res.json(convos)
})

app.get('/api/conversations/:id/messages', authMiddleware, async (req, res) => {
  const id = Number(req.params.id)
  const msgs = await db('messages').where({ conversationId: id }).orderBy('timestamp', 'asc')
  res.json(msgs)
})

app.post('/api/admin/conversations/:id/message', authMiddleware, async (req, res) => {
  const id = Number(req.params.id)
  const { text } = req.body || {}
  if (!text) return res.status(400).json({ error: 'text required' })
  await db('messages').insert({ conversationId: id, sender: 'admin', text })
  res.json({ ok: true })
})

async function getConversation(id) {
  const convo = await db('conversations').where({ id }).first()
  if (!convo) return null
  let state = {}
  try { state = convo.state_json ? JSON.parse(convo.state_json) : {} } catch {}
  return { convo, state }
}

function advanceState(state, entities) {
  state.booking = state.booking || {}
  if (!state.booking.serviceType && entities.serviceType) state.booking.serviceType = entities.serviceType
  if (!state.booking.date && entities.date) state.booking.date = entities.date
  if (!state.booking.time && entities.time) state.booking.time = entities.time
  if (!state.booking.people && entities.people) state.booking.people = entities.people
  return state
}

function nextPrompt(lang, state) {
  const b = state.booking || {}
  if (!b.serviceType) return getResponse(lang, 'askService')
  if (!b.date) return getResponse(lang, 'askDate')
  if (!b.time) return getResponse(lang, 'askTime')
  if (!b.people) return getResponse(lang, 'askPeople')
  return getResponse(lang, 'confirm', b)
}

app.post('/api/chat/send', async (req, res) => {
  const { conversationId, text } = req.body || {}
  const { convo, state } = await getConversation(conversationId) || {}
  if (!convo) return res.status(404).json({ error: 'conversation not found' })
  const lang = convo.language
  await db('messages').insert({ conversationId, sender: 'user', text })

  const intent = detectIntent(lang, text)
  const entities = extractEntities(lang, text)
  let reply = ''
  let updatedState = advanceState(state, entities)

  if (intent === 'greet') {
    reply = getResponse(lang, 'greeting')
  } else if (intent === 'ask_availability') {
    reply = getResponse(lang, 'availability')
  } else if (intent === 'ask_price') {
    const svc = updatedState.booking?.serviceType || entities.serviceType || 'haircut'
    const service = await db('services').where({ key: svc }).first()
    const price = service?.base_price ?? 20
    reply = getResponse(lang, 'price', svc, price)
  } else if (intent === 'cancel_booking') {
    const m = text.match(/(id|booking)\s*(\d+)/i)
    const id = m ? Number(m[2]) : null
    if (!id) reply = 'Please provide booking ID to cancel.'
    else {
      await db('bookings').where({ id }).update({ status: 'canceled', updatedAt: db.fn.now() })
      reply = getResponse(lang, 'canceled', id)
    }
  } else if (intent === 'modify_booking') {
    const m = text.match(/(id|booking)\s*(\d+)/i)
    const id = m ? Number(m[2]) : null
    const patch = {}
    if (entities.date) patch.date = entities.date
    if (entities.time) patch.time = entities.time
    if (entities.people) patch.people = entities.people
    if (!id || Object.keys(patch).length === 0) {
      reply = 'Provide booking ID and new date/time/people.'
    } else {
      await db('bookings').where({ id }).update({ ...patch, updatedAt: db.fn.now() })
      reply = getResponse(lang, 'changed', id)
    }
  } else if (intent === 'book_new' || intent === 'unknown') {
    const b = updatedState.booking || {}
    if (b.serviceType && b.date && b.time && b.people && !updatedState.confirmed) {
      const [id] = await db('bookings').insert({ name: b.name || null, contact: b.contact || null, serviceType: b.serviceType, date: b.date, time: b.time, people: b.people, status: 'active', updatedAt: db.fn.now() })
      updatedState.confirmed = true
      reply = getResponse(lang, 'booked', id)
    } else {
      reply = nextPrompt(lang, updatedState)
    }
  } else if (intent === 'goodbye') {
    reply = getResponse(lang, 'goodbye')
  }

  await db('messages').insert({ conversationId, sender: 'bot', text: reply })
  await db('conversations').where({ id: conversationId }).update({ state_json: JSON.stringify(updatedState) })
  res.json({ reply, intent, entities, state: updatedState })
})

app.get('/api/admin/analytics/summary', authMiddleware, async (req, res) => {
  const convosByLang = await db('conversations').select('language').count({ count: '*' }).groupBy('language')
  const bookingsBySvc = await db('bookings').select('serviceType').count({ count: '*' }).groupBy('serviceType')
  const totalConvos = await db('conversations').count({ c: '*' }).first()
  const totalBookings = await db('bookings').count({ c: '*' }).first()
  const completionRate = totalConvos && totalConvos.c ? (Number(totalBookings.c) / Number(totalConvos.c)) : 0
  res.json({ convosByLang, bookingsBySvc, completionRate })
})

initSchema().then(() => {
  app.listen(PORT, () => {
    console.log(`Backend listening on http://localhost:${PORT}`)
  })
})