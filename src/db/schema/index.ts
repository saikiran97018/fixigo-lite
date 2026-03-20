import { pgTable, serial, text, varchar, timestamp, integer, decimal, pgEnum, boolean } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

export const roleEnum = pgEnum('role', ['user', 'technician', 'admin'])
export const bookingStatusEnum = pgEnum('booking_status', ['pending', 'accepted', 'rejected', 'completed', 'cancelled'])
export const serviceCategoryEnum = pgEnum('service_category', ['electrician', 'plumber', 'appliance_repair', 'carpenter', 'painter', 'cleaner'])

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: roleEnum('role').notNull().default('user'),
  phone: varchar('phone', { length: 20 }),
  address: text('address'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const technicianProfiles = pgTable('technician_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  bio: text('bio'),
  experience: integer('experience').default(0),
  rating: decimal('rating', { precision: 3, scale: 2 }).default('0'),
  totalReviews: integer('total_reviews').default(0),
  isVerified: boolean('is_verified').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  technicianId: integer('technician_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  category: serviceCategoryEnum('category').notNull(),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
  duration: integer('duration').notNull().default(60),
  isAvailable: boolean('is_available').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  serviceId: integer('service_id').notNull().references(() => services.id, { onDelete: 'cascade' }),
  technicianId: integer('technician_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  scheduledDate: timestamp('scheduled_date').notNull(),
  status: bookingStatusEnum('status').notNull().default('pending'),
  notes: text('notes'),
  address: text('address').notNull(),
  totalPrice: decimal('total_price', { precision: 10, scale: 2 }).notNull(),
  technicianNote: text('technician_note'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const usersRelations = relations(users, ({ one, many }) => ({
  technicianProfile: one(technicianProfiles, { fields: [users.id], references: [technicianProfiles.userId] }),
  services: many(services, { relationName: 'technicianServices' }),
  bookingsAsUser: many(bookings, { relationName: 'userBookings' }),
  bookingsAsTechnician: many(bookings, { relationName: 'technicianBookings' }),
}))

export const technicianProfilesRelations = relations(technicianProfiles, ({ one }) => ({
  user: one(users, { fields: [technicianProfiles.userId], references: [users.id] }),
}))

export const servicesRelations = relations(services, ({ one, many }) => ({
  technician: one(users, { fields: [services.technicianId], references: [users.id], relationName: 'technicianServices' }),
  bookings: many(bookings),
}))

export const bookingsRelations = relations(bookings, ({ one }) => ({
  user: one(users, { fields: [bookings.userId], references: [users.id], relationName: 'userBookings' }),
  service: one(services, { fields: [bookings.serviceId], references: [services.id] }),
  technician: one(users, { fields: [bookings.technicianId], references: [users.id], relationName: 'technicianBookings' }),
}))

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  subject: varchar('subject', { length: 255 }).notNull(),
  message: text('message').notNull(),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Service = typeof services.$inferSelect
export type Booking = typeof bookings.$inferSelect
