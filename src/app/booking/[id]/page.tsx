import { notFound } from 'next/navigation'
import { db } from '@/db'
import { services, users, technicianProfiles } from '@/db/schema'
import { eq } from 'drizzle-orm'
import Navbar from '@/components/shared/Navbar'
import BookingForm from '@/components/shared/BookingForm'
import { CATEGORY_ICONS, CATEGORY_LABELS, formatPrice } from '@/lib/utils'

export default async function BookingPage({ params }: { params: { id: string } }) {
  const id = parseInt(params.id)
  if (isNaN(id)) notFound()

  const [service] = await db
    .select({
      id: services.id, title: services.title, description: services.description,
      category: services.category, price: services.price, duration: services.duration,
      isAvailable: services.isAvailable,
      technician: { id: users.id, name: users.name, email: users.email, phone: users.phone },
      technicianProfile: {
        bio: technicianProfiles.bio, rating: technicianProfiles.rating,
        experience: technicianProfiles.experience, isVerified: technicianProfiles.isVerified,
      },
    })
    .from(services)
    .leftJoin(users, eq(services.technicianId, users.id))
    .leftJoin(technicianProfiles, eq(technicianProfiles.userId, users.id))
    .where(eq(services.id, id))
    .limit(1)

  if (!service) notFound()

  const icon = CATEGORY_ICONS[service.category] ?? '🔧'
  const label = CATEGORY_LABELS[service.category] ?? service.category

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-5xl mx-auto">
          <nav className="flex items-center gap-2 text-sm text-slate-500 mb-8">
            <a href="/services" className="hover:text-white transition-colors">Services</a>
            <span>/</span>
            <span className="text-slate-300">{service.title}</span>
          </nav>

          <div className="grid lg:grid-cols-2 gap-8 items-start">
            {/* Service info */}
            <div className="space-y-6">
              <div className="glass rounded-3xl p-8 border border-white/8">
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500/20 to-amber-500/10 border border-orange-500/20 flex items-center justify-center text-4xl flex-shrink-0">
                    {icon}
                  </div>
                  <div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-orange-500/10 text-orange-400 border border-orange-500/20">{label}</span>
                    <h1 className="font-display font-bold text-2xl text-white mt-2">{service.title}</h1>
                  </div>
                </div>
                <p className="text-slate-400 leading-relaxed mb-6">{service.description}</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass rounded-xl p-4 border border-white/5">
                    <p className="text-slate-500 text-xs mb-1">Price</p>
                    <p className="font-display font-bold text-xl gradient-text">{formatPrice(service.price)}</p>
                  </div>
                  <div className="glass rounded-xl p-4 border border-white/5">
                    <p className="text-slate-500 text-xs mb-1">Duration</p>
                    <p className="font-display font-bold text-xl text-white">{service.duration} min</p>
                  </div>
                </div>
              </div>

              {service.technician && (
                <div className="glass rounded-3xl p-6 border border-white/8">
                  <h3 className="font-display font-semibold text-white mb-4">Your Technician</h3>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-xl">{service.technician.name[0].toUpperCase()}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-white">{service.technician.name}</p>
                        {service.technicianProfile?.isVerified && (
                          <span className="px-1.5 py-0.5 rounded-full text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20">✓ Verified</span>
                        )}
                      </div>
                      {service.technicianProfile?.experience && (
                        <p className="text-slate-400 text-sm">{service.technicianProfile.experience} years experience</p>
                      )}
                      {service.technicianProfile?.rating && Number(service.technicianProfile.rating) > 0 && (
                        <p className="text-amber-400 text-sm">⭐ {Number(service.technicianProfile.rating).toFixed(1)}</p>
                      )}
                    </div>
                  </div>
                  {service.technicianProfile?.bio && (
                    <p className="mt-4 text-slate-400 text-sm leading-relaxed">{service.technicianProfile.bio}</p>
                  )}
                </div>
              )}
            </div>

            {/* Booking form */}
            <div className="glass rounded-3xl p-8 border border-white/8 sticky top-24">
              <h2 className="font-display font-bold text-xl text-white mb-6">Book this Service</h2>
              {service.isAvailable ? (
                <BookingForm service={{ id: service.id, title: service.title, price: service.price, duration: service.duration, category: service.category }} />
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">😔</div>
                  <p className="text-white font-semibold mb-2">Service Unavailable</p>
                  <p className="text-slate-400 text-sm">This service is temporarily unavailable.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
