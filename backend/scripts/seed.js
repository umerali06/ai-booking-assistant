import { db, initSchema } from '../src/db.js'

async function run() {
  await initSchema()
  const services = [
    { key: 'haircut', name_en: 'Haircut', name_tw: 'Ti twata', name_ha: 'Yanke gashi', name_sw: 'Kunyoa', base_price: 25 },
    { key: 'spa', name_en: 'Spa', name_tw: 'Spa', name_ha: 'Spa', name_sw: 'Spa', base_price: 60 },
    { key: 'table', name_en: 'Restaurant Table', name_tw: 'Pono', name_ha: 'Teburi', name_sw: 'Meza', base_price: 0 },
  ]
  for (const s of services) {
    const exists = await db('services').where({ key: s.key }).first()
    if (!exists) await db('services').insert(s)
  }

  const fake = [
    { name: 'Alice', contact: 'alice@example.com', serviceType: 'haircut', date: '2025-12-01', time: '10:00', people: 1 },
    { name: 'Bob', contact: '555-0101', serviceType: 'spa', date: '2025-12-02', time: '14:30', people: 1 },
    { name: 'Carol', contact: 'carol@example.com', serviceType: 'table', date: '2025-12-03', time: '19:00', people: 4 },
    { name: 'Dan', contact: 'dan@example.com', serviceType: 'haircut', date: '2025-12-04', time: '09:00', people: 1 },
  ]
  for (const b of fake) {
    await db('bookings').insert({ ...b, status: 'active', updatedAt: db.fn.now() })
  }
  console.log('Seeded services and bookings.')
  process.exit(0)
}

run().catch((e) => { console.error(e); process.exit(1) })