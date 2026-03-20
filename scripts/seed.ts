// Load .env manually - no dotenv dependency, works on all versions
import * as fs from 'fs'
import * as path from 'path'

const envPath = path.resolve(process.cwd(), '.env')
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n')
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx === -1) continue
    const key = trimmed.slice(0, idx).trim()
    const val = trimmed.slice(idx + 1).trim()
    if (!process.env[key]) process.env[key] = val
  }
}

import { db } from '../src/db'
import { users, technicianProfiles, services, bookings } from '../src/db/schema'
import bcrypt from 'bcryptjs'

async function seed() {
  console.log('🌱 Seeding database...')

  await db.delete(bookings)
  await db.delete(services)
  await db.delete(technicianProfiles)
  await db.delete(users)
  console.log('🗑️  Cleared existing data')

  const hash = (p: string) => bcrypt.hash(p, 12)

  // Admin
  const [admin] = await db.insert(users).values({
    name: 'Admin User', email: 'admin@demo.com',
    passwordHash: await hash('demo1234'), role: 'admin', phone: '+91 98000 00001',
  }).returning()
  console.log('👑 Admin:', admin.email)

  // Users
  const [user1] = await db.insert(users).values({
    name: 'Priya Sharma', email: 'user@demo.com',
    passwordHash: await hash('demo1234'), role: 'user',
    phone: '+91 98765 43210', address: 'Banjara Hills, Hyderabad',
  }).returning()

  const [user2] = await db.insert(users).values({
    name: 'Rahul Mehta', email: 'rahul@demo.com',
    passwordHash: await hash('demo1234'), role: 'user',
    phone: '+91 91234 56789', address: 'Jubilee Hills, Hyderabad',
  }).returning()
  console.log('👤 Users:', user1.email, user2.email)

  // Technicians
  const techData = [
    { name: 'Ravi Kumar', email: 'tech@demo.com', phone: '+91 99887 65432', bio: 'Certified electrician with 8+ years of experience. Specializes in home wiring, circuit breaker repair, and electrical safety audits.', experience: 8 },
    { name: 'Suresh Reddy', email: 'suresh@demo.com', phone: '+91 98123 45678', bio: 'Expert plumber and appliance repair technician. Handles everything from leaky pipes to washing machine repairs.', experience: 6 },
    { name: 'Anil Verma', email: 'anil@demo.com', phone: '+91 97654 32109', bio: 'Skilled carpenter and painter. Transforms spaces with quality craftsmanship and attention to detail.', experience: 10 },
  ]

  const techs = []
  for (const t of techData) {
    const [tech] = await db.insert(users).values({
      name: t.name, email: t.email, passwordHash: await hash('demo1234'), role: 'technician', phone: t.phone,
    }).returning()
    await db.insert(technicianProfiles).values({
      userId: tech.id, bio: t.bio, experience: t.experience,
      rating: (4 + Math.random()).toFixed(1) as unknown as string,
      totalReviews: Math.floor(Math.random() * 80) + 20, isVerified: true,
    })
    techs.push(tech)
  }
  const [ravi, suresh, anil] = techs
  console.log('🔧 Technicians:', techs.map(t => t.email).join(', '))

  // Services
  const svcData = [
    // ── Electrician (Ravi Kumar) ──────────────────────────────
    { technicianId: ravi.id, title: 'Electrical Wiring & Rewiring', description: 'Complete home electrical wiring and rewiring service. Includes safety inspection, wiring replacement, and testing. Suitable for new installations and full upgrades.', category: 'electrician' as const, price: '1500', duration: 180 },
    { technicianId: ravi.id, title: 'Circuit Breaker & Fuse Box Repair', description: 'Diagnose and repair tripping circuit breakers, blown fuses, and electrical panel issues. Includes complete panel inspection and safety certification.', category: 'electrician' as const, price: '800', duration: 90 },
    { technicianId: ravi.id, title: 'Fan & Light Fixture Installation', description: 'Professional installation of ceiling fans, chandeliers, and light fixtures. Includes wiring, mounting, and testing. All fixture types supported.', category: 'electrician' as const, price: '400', duration: 60 },
    { technicianId: ravi.id, title: 'Power Socket & Switch Replacement', description: 'Safe replacement of faulty power sockets, switches, and modular plates. Supports all brands including Legrand, Havells, and Anchor. Same-day service.', category: 'electrician' as const, price: '250', duration: 45 },
    { technicianId: ravi.id, title: 'Home Electrical Safety Audit', description: 'Comprehensive inspection of your entire home electrical system. Identifies hazards, overloaded circuits, and outdated wiring. Includes detailed safety report.', category: 'electrician' as const, price: '1200', duration: 120 },
    { technicianId: ravi.id, title: 'Inverter & UPS Installation', description: 'Installation and configuration of home inverters, UPS systems, and battery banks. Covers all major brands. Includes load calculation and wiring.', category: 'electrician' as const, price: '700', duration: 90 },
    { technicianId: ravi.id, title: 'CCTV & Security System Wiring', description: 'Professional wiring and installation of CCTV cameras, video doorbells, and security alarms. Concealed wiring with neat cable management.', category: 'electrician' as const, price: '2000', duration: 240 },
    { technicianId: ravi.id, title: 'Solar Panel Wiring & Setup', description: 'End-to-end solar panel wiring, inverter connection, and net metering setup. Includes system testing and documentation for subsidy applications.', category: 'electrician' as const, price: '3500', duration: 300 },

    // ── Electrical Motors (Ravi Kumar) ────────────────────────
    { technicianId: ravi.id, title: 'Water Pump Motor Installation', description: 'Professional installation of submersible and surface water pump motors for home, borewell, and sump applications. Includes pipe fitting, wiring, and test run.', category: 'electrician' as const, price: '1800', duration: 150 },
    { technicianId: ravi.id, title: 'Water Pump Motor Repair', description: 'Diagnose and repair all types of water pump motors — burnt coils, capacitor failure, shaft jamming, and impeller damage. All brands serviced on-site.', category: 'electrician' as const, price: '900', duration: 120 },
    { technicianId: ravi.id, title: 'Submersible Motor Replacement', description: 'Safe removal and replacement of submersible borewell motors. Includes pipe pulling, motor fitting, wiring, and pressure testing. Depth up to 500 ft supported.', category: 'electrician' as const, price: '2500', duration: 240 },
    { technicianId: ravi.id, title: 'Motor Starter & Control Panel Wiring', description: 'Installation and wiring of DOL starters, star-delta starters, and VFD control panels for single and three-phase motors. Includes overload relay setting.', category: 'electrician' as const, price: '2000', duration: 180 },
    { technicianId: ravi.id, title: 'Motor Rewinding Service', description: 'Complete rewinding of burnt-out single-phase and three-phase electric motors. Includes insulation testing, varnish treatment, and load testing before delivery.', category: 'electrician' as const, price: '1500', duration: 300 },
    { technicianId: ravi.id, title: 'Three-Phase Motor Installation', description: 'Installation of industrial and agricultural three-phase motors with proper earthing, phase balancing, and overload protection. Includes trial run and handover.', category: 'electrician' as const, price: '3000', duration: 240 },
    { technicianId: ravi.id, title: 'Sump & Sewage Pump Service', description: 'Servicing and repair of sump pumps and sewage ejector pumps. Covers float switch replacement, seal kit change, impeller cleaning, and motor bearing service.', category: 'electrician' as const, price: '1200', duration: 120 },
    { technicianId: ravi.id, title: 'Automatic Motor Controller Installation', description: 'Install automatic water level controllers and motor protection relays. Prevents dry run, overflow, and voltage fluctuation damage. All brands supported.', category: 'electrician' as const, price: '1100', duration: 90 },

    // ── Plumber (Suresh Reddy) ────────────────────────────────
    { technicianId: suresh.id, title: 'Pipe Leak Detection & Repair', description: 'Expert leak detection using advanced tools. Repairs all types of pipe leaks including hidden wall leaks, joint leaks, and burst pipes. Same-day service.', category: 'plumber' as const, price: '600', duration: 90 },
    { technicianId: suresh.id, title: 'Bathroom Fixture Installation', description: 'Installation of toilets, showers, bathtubs, sinks, and taps. Includes old fixture removal, new fixture mounting, and complete plumbing connections.', category: 'plumber' as const, price: '1200', duration: 150 },
    { technicianId: suresh.id, title: 'Drain Cleaning & Unclogging', description: 'High-pressure water jetting to clear blocked drains, sinks, toilets, and sewer lines. Handles kitchen grease buildup, hair clogs, and tree root intrusions.', category: 'plumber' as const, price: '500', duration: 60 },
    { technicianId: suresh.id, title: 'Water Tank Cleaning', description: 'Professional cleaning and disinfection of overhead and underground water tanks. Removes sediment, algae, and bacterial contamination. Health certificate provided.', category: 'plumber' as const, price: '800', duration: 120 },
    { technicianId: suresh.id, title: 'Water Heater Installation & Repair', description: 'Installation and repair of electric geysers, gas water heaters, and solar water systems. Covers all brands including Racold, AO Smith, and Bajaj.', category: 'plumber' as const, price: '650', duration: 90 },
    { technicianId: suresh.id, title: 'Water Purifier Service', description: 'Complete service of RO, UV, and UF water purifiers. Includes filter replacement, membrane cleaning, TDS calibration, and sanitisation.', category: 'plumber' as const, price: '450', duration: 60 },
    { technicianId: suresh.id, title: 'Sewage Line Inspection & Repair', description: 'CCTV-based sewage pipe inspection and repair. Identifies cracks, blockages, and misaligned joints. Trenchless repair options available.', category: 'plumber' as const, price: '1800', duration: 180 },

    // ── Appliance Repair (Suresh Reddy) ───────────────────────
    { technicianId: suresh.id, title: 'Washing Machine Repair', description: 'Repair all brands of washing machines. Covers drum issues, motor problems, water leaks, electrical faults, PCB failures, and software resets.', category: 'appliance_repair' as const, price: '500', duration: 75 },
    { technicianId: suresh.id, title: 'Air Conditioner Service & Repair', description: 'Complete AC servicing including gas refill, coil cleaning, filter replacement, and compressor check. All window and split AC units supported.', category: 'appliance_repair' as const, price: '900', duration: 120 },
    { technicianId: suresh.id, title: 'Refrigerator Repair', description: 'Diagnose and repair all refrigerator issues — cooling problems, compressor failure, gas leakage, ice maker faults, and door seal replacement.', category: 'appliance_repair' as const, price: '600', duration: 90 },
    { technicianId: suresh.id, title: 'Microwave Oven Repair', description: 'Repair of all microwave oven brands. Covers magnetron replacement, turntable motor, control board issues, door latch, and heating element faults.', category: 'appliance_repair' as const, price: '400', duration: 60 },
    { technicianId: suresh.id, title: 'TV & Home Theatre Repair', description: 'Repair of LED, OLED, and QLED TVs and home theatre systems. Covers screen issues, backlight failure, HDMI ports, and sound system problems.', category: 'appliance_repair' as const, price: '700', duration: 90 },
    { technicianId: suresh.id, title: 'Dishwasher Installation & Repair', description: 'Installation and repair of all dishwasher brands. Covers drain pump issues, spray arm blockage, heating element, water inlet valve, and control panel.', category: 'appliance_repair' as const, price: '550', duration: 75 },
    { technicianId: suresh.id, title: 'Chimney & Exhaust Hood Cleaning', description: 'Deep cleaning of kitchen chimneys and exhaust hoods. Removes stubborn grease, oil deposits, and carbon buildup. Includes filter wash and motor check.', category: 'appliance_repair' as const, price: '350', duration: 60 },

    // ── Carpenter (Anil Verma) ─────────────────────────────────
    { technicianId: anil.id, title: 'Custom Furniture Making', description: 'Design and build custom wooden furniture including wardrobes, cabinets, beds, and study tables. Premium quality wood with 2-year warranty.', category: 'carpenter' as const, price: '5000', duration: 480 },
    { technicianId: anil.id, title: 'Door & Window Repair', description: 'Repair and replacement of wooden and aluminium doors and windows. Includes hinge replacement, lock fixing, weatherstripping, and frame repairs.', category: 'carpenter' as const, price: '700', duration: 90 },
    { technicianId: anil.id, title: 'Modular Kitchen Installation', description: 'Full modular kitchen cabinet installation including base units, wall units, and loft units. Includes countertop fitting, hinges, and soft-close drawers.', category: 'carpenter' as const, price: '8000', duration: 600 },
    { technicianId: anil.id, title: 'False Ceiling Installation', description: 'Installation of gypsum, POP, and PVC false ceilings with lighting provisions. Includes metal frame, board fixing, and smooth plastering finish.', category: 'carpenter' as const, price: '4500', duration: 420 },
    { technicianId: anil.id, title: 'Wooden Flooring Installation', description: 'Supply and installation of engineered wood, laminate, and vinyl plank flooring. Includes subfloor preparation, underlayment, and finishing trims.', category: 'carpenter' as const, price: '6000', duration: 480 },
    { technicianId: anil.id, title: 'Wardrobe & Shelving Installation', description: 'Custom wardrobe and shelving unit installation. Sliding doors, hinged doors, or open shelving designs. Uses BWR plywood with laminate or veneer finish.', category: 'carpenter' as const, price: '3500', duration: 300 },
    { technicianId: anil.id, title: 'Furniture Polishing & Restoration', description: 'Restore old and worn wooden furniture with professional polishing, French polishing, or lacquer finish. Removes scratches, stains, and fading.', category: 'carpenter' as const, price: '1500', duration: 180 },
    { technicianId: anil.id, title: 'Staircase Railing Installation', description: 'Installation of wooden, steel, and glass stair railings and balusters. Custom designs available. Includes wall anchoring and surface finishing.', category: 'carpenter' as const, price: '4000', duration: 360 },

    // ── Painter (Anil Verma) ──────────────────────────────────
    { technicianId: anil.id, title: 'Interior Wall Painting', description: 'Professional interior painting with premium paints. Includes surface preparation, primer coat, two finish coats, and complete clean-up. Per room pricing.', category: 'painter' as const, price: '3500', duration: 360 },
    { technicianId: anil.id, title: 'Exterior House Painting', description: 'Durable exterior painting with weather-resistant paints. Protects your home from rain, sun, and humidity. Includes surface treatment and 5-year warranty.', category: 'painter' as const, price: '8000', duration: 720 },
    { technicianId: anil.id, title: 'Texture & Designer Wall Finish', description: 'Create stunning textured walls with sand finish, sponge texture, venetian plaster, or 3D wall effects. Adds character and depth to any room.', category: 'painter' as const, price: '5000', duration: 480 },
    { technicianId: anil.id, title: 'Waterproofing & Damp Proofing', description: 'Chemical waterproofing treatment for terraces, bathrooms, and damp walls. Prevents seepage, leakage, and fungal growth. 5-year service guarantee.', category: 'painter' as const, price: '4000', duration: 360 },
    { technicianId: anil.id, title: 'Wood & Metal Painting', description: 'Specialised painting for wooden doors, grills, metal gates, and fences. Uses enamel or epoxy paints for long-lasting protection against rust and weather.', category: 'painter' as const, price: '1500', duration: 180 },
    { technicianId: anil.id, title: 'Wallpaper Installation & Removal', description: 'Professional wallpaper hanging and removal. Supports all types — vinyl, fabric, peel-and-stick, and traditional paper. Wall preparation included.', category: 'painter' as const, price: '2500', duration: 240 },

    // ── Cleaner (extra technician — add as Ravi since cleaner not yet assigned) ──
    { technicianId: ravi.id, title: 'Deep Home Cleaning', description: 'Thorough top-to-bottom cleaning of your entire home. Covers kitchen, bathrooms, bedrooms, and living areas. Uses professional-grade eco-friendly products.', category: 'cleaner' as const, price: '2500', duration: 300 },
    { technicianId: ravi.id, title: 'Kitchen Deep Cleaning', description: 'Intensive cleaning of your kitchen including cabinets inside-out, chimney, countertops, appliances, tiles, and sink. Removes grease, stains, and odours.', category: 'cleaner' as const, price: '1200', duration: 180 },
    { technicianId: ravi.id, title: 'Bathroom & Toilet Cleaning', description: 'Professional bathroom sanitisation including tiles, grout, fixtures, mirrors, and drains. Removes limescale, soap scum, and disinfects all surfaces.', category: 'cleaner' as const, price: '600', duration: 90 },
    { technicianId: anil.id, title: 'Sofa & Carpet Cleaning', description: 'Steam and dry cleaning of sofas, carpets, rugs, and curtains. Removes dust mites, allergens, stains, and pet hair. Sanitisation certificate provided.', category: 'cleaner' as const, price: '1500', duration: 180 },
    { technicianId: anil.id, title: 'Mattress Cleaning & Sanitisation', description: 'Deep UV and steam cleaning of mattresses to eliminate dust mites, bacteria, fungus, and allergens. Includes deodorising and protective spray application.', category: 'cleaner' as const, price: '800', duration: 90 },
    { technicianId: suresh.id, title: 'Post-Construction Cleaning', description: 'Specialised cleaning after renovation or construction work. Removes cement dust, paint splatters, tile grout, and debris. Restores shine to all surfaces.', category: 'cleaner' as const, price: '4000', duration: 480 },
    { technicianId: suresh.id, title: 'Car Interior Cleaning', description: 'Professional car interior detailing including vacuuming, seat cleaning, dashboard polish, glass cleaning, and odour elimination. All car types accepted.', category: 'cleaner' as const, price: '800', duration: 120 },
  ]

  const createdSvcs = []
  for (const s of svcData) {
    const [svc] = await db.insert(services).values(s).returning()
    createdSvcs.push(svc)
  }
  console.log(`🛠️  Created ${createdSvcs.length} services`)

  // Bookings
  const bookingData = [
    { userId: user1.id, serviceId: createdSvcs[0].id, technicianId: ravi.id, scheduledDate: new Date(Date.now() + 2 * 86400000), status: 'accepted' as const, address: 'Flat 302, Sunrise Apartments, Banjara Hills, Hyderabad - 500034', notes: 'Need to rewire the bedroom and living room.', totalPrice: '1500', technicianNote: "I'll arrive at 10 AM. Please have the switchboard accessible." },
    { userId: user1.id, serviceId: createdSvcs[3].id, technicianId: suresh.id, scheduledDate: new Date(Date.now() - 5 * 86400000), status: 'completed' as const, address: 'Flat 302, Sunrise Apartments, Banjara Hills, Hyderabad - 500034', notes: 'Kitchen pipe is leaking under the sink.', totalPrice: '600', technicianNote: 'Fixed the joint leak and replaced the P-trap. All good!' },
    { userId: user2.id, serviceId: createdSvcs[5].id, technicianId: suresh.id, scheduledDate: new Date(Date.now() + 1 * 86400000), status: 'pending' as const, address: 'Villa 12, Palm Grove, Jubilee Hills, Hyderabad - 500033', notes: 'Samsung front-load not spinning. Error code E4.', totalPrice: '500' },
    { userId: user2.id, serviceId: createdSvcs[9].id, technicianId: anil.id, scheduledDate: new Date(Date.now() - 10 * 86400000), status: 'completed' as const, address: 'Villa 12, Palm Grove, Jubilee Hills, Hyderabad - 500033', notes: '3 rooms in off-white, one accent wall in blue.', totalPrice: '3500', technicianNote: 'Work completed. Touch-up paint left with owner.' },
    { userId: user1.id, serviceId: createdSvcs[6].id, technicianId: suresh.id, scheduledDate: new Date(Date.now() + 4 * 86400000), status: 'accepted' as const, address: 'Flat 302, Sunrise Apartments, Banjara Hills, Hyderabad - 500034', notes: '1.5 ton Voltas split AC — annual service.', totalPrice: '900', technicianNote: "Confirmed for 11 AM. Bringing gas and cleaning equipment." },
  ]

  for (const b of bookingData) {
    await db.insert(bookings).values(b)
  }
  console.log(`📋 Created ${bookingData.length} bookings`)

  console.log('\n✅ Seed complete!')
  console.log('\n🔑 Demo Accounts (password: demo1234)')
  console.log('   admin@demo.com  → Admin')
  console.log('   user@demo.com   → User')
  console.log('   tech@demo.com   → Technician')
  console.log('\n🚀 Run: npm run dev → http://localhost:3000\n')

  process.exit(0)
}

seed().catch(err => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})
