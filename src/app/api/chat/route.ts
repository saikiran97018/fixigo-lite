import { NextRequest } from 'next/server'
import { successResponse, errorResponse } from '@/lib/api'

type Locale = 'en' | 'hi' | 'te'

const responses: Record<Locale, Record<string, string>> = {
  en: {
    book: "To book a service: 1) Browse to /services, 2) Click 'Book Now' on any service card, 3) Pick your date & time, 4) Enter your address, 5) Confirm! You'll need to be logged in. Need help finding a specific service?",
    cancel: "To cancel a booking: Go to your Dashboard → find the booking → click 'Cancel'. You can only cancel bookings that are 'Pending' or 'Accepted'. Once completed, cancellation is not possible.",
    services: "We offer 6 categories of services:\n⚡ Electrician – wiring, repairs, motor installation\n🔧 Plumber – leaks, fixtures, drain cleaning\n🔌 Appliance Repair – AC, fridge, washing machine\n🪚 Carpenter – furniture, flooring, modular kitchen\n🎨 Painter – interior, exterior, waterproofing\n🧹 Cleaner – deep clean, sofa, post-construction\n\nVisit /services to browse all!",
    price: "Service prices vary by type. You can see the exact price on each service card before booking. Payment is collected after the service is completed. No hidden charges!",
    technician: "Our technicians are verified professionals with years of experience. Each profile shows their rating, years of experience, and bio. To become a technician, register with the 'Technician' role at /register.",
    contact: "You can reach us at:\n📞 +91 98765 43210\n✉️ support@fixigo.in\n📍 Banjara Hills, Hyderabad\n⏰ Mon–Sat: 8 AM – 8 PM\n\nOr visit our /contact page to send a message!",
    register: "To create an account, visit /register. Choose 'Homeowner' to book services or 'Technician' to offer services. It's completely free!",
    login: "Visit /login to sign in. If you don't have an account yet, go to /register to create one for free.",
    payment: "Fixigo uses transparent pricing. The price shown on the service card is what you pay — no hidden fees. Payment details are arranged with the technician directly.",
    rating: "After a service is completed, you can view the technician's rating on their profile. Our technicians maintain high standards with an average rating of 4.8★.",
    dashboard: "Your dashboard at /dashboard/user shows all your bookings, their status, and history. You can also cancel pending bookings from there.",
    default: "I'm here to help with anything about Fixigo! You can ask me about:\n• How to book a service\n• Available service categories\n• Cancelling a booking\n• Prices and payments\n• Contacting support\n• Registering as a technician\n\nWhat would you like to know?",
  },
  hi: {
    book: "सेवा बुक करने के लिए: 1) /services पर जाएं, 2) किसी भी सेवा कार्ड पर 'अभी बुक करें' क्लिक करें, 3) तारीख और समय चुनें, 4) पता दर्ज करें, 5) पुष्टि करें! लॉगिन होना जरूरी है।",
    cancel: "बुकिंग रद्द करने के लिए: डैशबोर्ड पर जाएं → बुकिंग खोजें → 'रद्द करें' पर क्लिक करें। केवल 'प्रतीक्षारत' या 'स्वीकृत' बुकिंग रद्द की जा सकती है।",
    services: "हम 6 श्रेणियों की सेवाएं प्रदान करते हैं:\n⚡ इलेक्ट्रीशियन\n🔧 प्लम्बर\n🔌 उपकरण मरम्मत\n🪚 बढ़ई\n🎨 पेंटर\n🧹 सफाईकर्मी\n\nसभी देखने के लिए /services पर जाएं!",
    contact: "हमसे संपर्क करें:\n📞 +91 98765 43210\n✉️ support@fixigo.in\n📍 बंजारा हिल्स, हैदराबाद\n⏰ सोम–शनि: सुबह 8 – रात 8\n\nया /contact पेज पर संदेश भेजें!",
    default: "मैं Fixigo के बारे में आपकी मदद करने के लिए यहाँ हूं! आप पूछ सकते हैं:\n• सेवा कैसे बुक करें\n• उपलब्ध सेवा श्रेणियां\n• बुकिंग रद्द करना\n• कीमतें और भुगतान\n• सहायता से संपर्क\n\nआप क्या जानना चाहते हैं?",
    price: "सेवा की कीमतें सेवा कार्ड पर स्पष्ट रूप से दिखाई जाती हैं। बुकिंग से पहले सटीक कीमत देखें। कोई छुपी हुई फीस नहीं!",
    technician: "हमारे तकनीशियन अनुभवी और सत्यापित पेशेवर हैं। तकनीशियन बनने के लिए /register पर 'तकनीशियन' भूमिका के साथ पंजीकरण करें।",
    register: "खाता बनाने के लिए /register पर जाएं। यह बिल्कुल मुफ्त है!",
    login: "साइन इन करने के लिए /login पर जाएं।",
    rating: "हमारे तकनीशियनों की औसत रेटिंग 4.8★ है।",
    dashboard: "आपका डैशबोर्ड /dashboard/user पर सभी बुकिंग और उनकी स्थिति दिखाता है।",
    payment: "सेवा कार्ड पर दिखाई गई कीमत ही आप देते हैं। कोई छुपी हुई फीस नहीं।",
  },
  te: {
    book: "సేవను బుక్ చేయడానికి: 1) /services కి వెళ్ళండి, 2) 'ఇప్పుడు బుక్ చేయండి' క్లిక్ చేయండి, 3) తేదీ & సమయం ఎంచుకోండి, 4) చిరునామా నమోదు చేయండి, 5) నిర్ధారించండి!",
    cancel: "బుకింగ్ రద్దు చేయడానికి: డాష్‌బోర్డ్ కి వెళ్ళండి → బుకింగ్ కనుగొనండి → 'రద్దు చేయండి' క్లిక్ చేయండి।",
    services: "మేము 6 వర్గాల సేవలు అందిస్తాము:\n⚡ ఎలక్ట్రీషియన్\n🔧 ప్లంబర్\n🔌 అప్లయన్స్ రిపేర్\n🪚 వడ్రంగి\n🎨 పెయింటర్\n🧹 క్లీనర్\n\n/services లో అన్నీ చూడండి!",
    contact: "మమ్మల్ని సంప్రదించండి:\n📞 +91 98765 43210\n✉️ support@fixigo.in\n📍 బంజారా హిల్స్, హైదరాబాద్\n⏰ సోమ–శని: ఉదయం 8 – రాత్రి 8",
    default: "నేను Fixigo గురించి మీకు సహాయం చేయడానికి ఇక్కడ ఉన్నాను! మీరు అడగవచ్చు:\n• సేవను ఎలా బుక్ చేయాలి\n• అందుబాటులో ఉన్న సేవా వర్గాలు\n• బుకింగ్ రద్దు చేయడం\n• ధరలు మరియు చెల్లింపులు\n• సహాయం కోసం సంప్రదించడం",
    price: "ప్రతి సేవా కార్డ్‌లో ధర స్పష్టంగా చూపబడుతుంది. దాచిన రుసుములు ఏవీ లేవు!",
    technician: "మా టెక్నీషియన్లు ధృవీకరించిన నిపుణులు. టెక్నీషియన్‌గా నమోదు చేయడానికి /register కి వెళ్ళండి.",
    register: "ఖాతా సృష్టించడానికి /register కి వెళ్ళండి. ఇది పూర్తిగా ఉచితం!",
    login: "సైన్ ఇన్ చేయడానికి /login కి వెళ్ళండి.",
    rating: "మా టెక్నీషియన్లకు సగటు రేటింగ్ 4.8★.",
    dashboard: "/dashboard/user లో మీ అన్ని బుకింగ్‌లు చూడవచ్చు.",
    payment: "సేవా కార్డ్‌లో చూపిన ధరే మీరు చెల్లించేది. దాచిన రుసుములు లేవు.",
  },
}

function getReply(message: string, locale: Locale): string {
  const msg = message.toLowerCase()
  const r = responses[locale] ?? responses.en

  if (msg.match(/book|buk|reserve|schedule|अभी बुक|बुक कर|బుక్ చేయ/)) return r.book ?? responses.en.book
  if (msg.match(/cancel|रद्द|రద్దు/)) return r.cancel ?? responses.en.cancel
  if (msg.match(/service|category|available|उपलब्ध|सेवा|సేవ/)) return r.services ?? responses.en.services
  if (msg.match(/price|cost|charge|fee|कीमत|मूल्य|ధర/)) return r.price ?? responses.en.price
  if (msg.match(/technician|expert|professional|तकनीशियन|టెక్నీషియన్/)) return r.technician ?? responses.en.technician
  if (msg.match(/contact|phone|email|address|support|संपर्क|సంప్రదించ/)) return r.contact ?? responses.en.contact
  if (msg.match(/register|signup|create account|पंजीकरण|నమోదు/)) return r.register ?? responses.en.register
  if (msg.match(/login|sign in|लॉगिन|లాగిన్/)) return r.login ?? responses.en.login
  if (msg.match(/pay|payment|charge|bill|भुगतान|చెల్లింపు/)) return r.payment ?? responses.en.payment
  if (msg.match(/rating|review|stars|रेटिंग|రేటింగ్/)) return r.rating ?? responses.en.rating
  if (msg.match(/dashboard|history|booking|डैशबोर्ड|డాష్/)) return r.dashboard ?? responses.en.dashboard
  if (msg.match(/hi|hello|hey|hlo|नमस्ते|నమస్కారం/)) {
    return locale === 'hi' ? 'नमस्ते! मैं Fixigo का सहायक हूं। मैं आपकी कैसे मदद कर सकता हूं?' :
           locale === 'te' ? 'నమస్కారం! నేను Fixigo సహాయకుడిని. ఎలా సహాయం చేయాలి?' :
           "Hello! I'm Fixigo's assistant. How can I help you today?"
  }
  if (msg.match(/thank|thanks|धन्यवाद|ధన్యవాదాలు/)) {
    return locale === 'hi' ? 'आपका स्वागत है! क्या मैं और कुछ मदद कर सकता हूं?' :
           locale === 'te' ? 'స్వాగతం! మరేమైనా సహాయం చేయగలనా?' :
           "You're welcome! Is there anything else I can help you with?"
  }

  return r.default ?? responses.en.default
}

export async function POST(req: NextRequest) {
  try {
    const { message, locale = 'en' } = await req.json()
    if (!message?.trim()) return errorResponse('Message is required')
    const reply = getReply(message, locale as Locale)
    return successResponse({ reply })
  } catch (error) {
    console.error('[CHAT]', error)
    return errorResponse('Internal server error', 500)
  }
}
