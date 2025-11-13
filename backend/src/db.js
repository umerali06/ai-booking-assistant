import knex from 'knex'
import path from 'path'
import fs from 'fs'

const dbFile = path.join(process.cwd(), 'backend', 'data.db')

if (!fs.existsSync(path.dirname(dbFile))) {
  fs.mkdirSync(path.dirname(dbFile), { recursive: true })
}

export const db = knex({
  client: 'sqlite3',
  connection: {
    filename: dbFile,
  },
  useNullAsDefault: true,
})

export async function initSchema() {
  const hasServices = await db.schema.hasTable('services')
  if (!hasServices) {
    await db.schema.createTable('services', (t) => {
      t.increments('id').primary()
      t.string('key').notNullable().unique()
      t.string('name_en').notNullable()
      t.string('name_tw').notNullable()
      t.string('name_ha').notNullable()
      t.string('name_sw').notNullable()
      t.integer('base_price').notNullable().defaultTo(0)
    })
  }

  const hasBookings = await db.schema.hasTable('bookings')
  if (!hasBookings) {
    await db.schema.createTable('bookings', (t) => {
      t.increments('id').primary()
      t.string('name')
      t.string('contact')
      t.string('serviceType').notNullable()
      t.string('date').notNullable()
      t.string('time').notNullable()
      t.integer('people').notNullable().defaultTo(1)
      t.string('status').notNullable().defaultTo('active')
      t.timestamp('createdAt').defaultTo(db.fn.now())
      t.timestamp('updatedAt').defaultTo(db.fn.now())
    })
  }

  const hasConversations = await db.schema.hasTable('conversations')
  if (!hasConversations) {
    await db.schema.createTable('conversations', (t) => {
      t.increments('id').primary()
      t.string('language').notNullable().defaultTo('en')
      t.string('status').notNullable().defaultTo('active')
      t.text('state_json')
      t.timestamp('startedAt').defaultTo(db.fn.now())
    })
  }

  const hasMessages = await db.schema.hasTable('messages')
  if (!hasMessages) {
    await db.schema.createTable('messages', (t) => {
      t.increments('id').primary()
      t.integer('conversationId').notNullable().references('id').inTable('conversations').onDelete('CASCADE')
      t.string('sender').notNullable()
      t.text('text').notNullable()
      t.timestamp('timestamp').defaultTo(db.fn.now())
    })
  }
}