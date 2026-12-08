export interface ScheduleItem {
  id: string;
  label: string;
  dayOrFrequency: string;
  time: string;
  notes?: string;
}

export interface ParishPriestInfo {
  name: string;
  title: string;
  photoUrl: string;
  biography: string;
  messageToParishioners: string;
}

export interface DailyReflection {
  dateLabel: string;
  verseReference: string;
  verseText: string;
  reflection: string;
  prayerOfTheDay: string;
  note: string;
}

export interface DonationProject {
  id: string;
  title: string;
  description: string;
  statusNote: string;
}

export interface ParishContent {
  parishName: string;
  shortName: string;
  tagline: string;
  logoUrl: string;
  heroImageUrl: string;
  heroHeadline: string;
  heroSubtext: string;
  welcomeImageUrl: string;
  welcomeText: string;
  aboutIntro: string;
  mission: string;
  vision: string;
  patronImageUrl: string;
  patronDescription: string;
  parishHistory: string;
  priest: ParishPriestInfo;
  massSchedules: ScheduleItem[];
  adorationSchedules: ScheduleItem[];
  adorationDescription: string;
  confessionSchedules: ScheduleItem[];
  confessionGuide: string;
  sacramentDetails: {
    baptism: string;
    firstCommunion: string;
    confirmation: string;
    marriage: string;
    anointingOfSick: string;
  };
  dailyReflection: DailyReflection;
  supportHeading: string;
  supportDescription: string;
  givingInstructions: string;
  donationProjects: DonationProject[];
  contact: {
    address: string;
    dioceseNote: string;
    officeHours: string;
    phone: string;
    whatsappNumber: string;
    email: string;
    facebookUrl: string;
    instagramUrl: string;
    youtubeUrl: string;
  };
}

export interface ParishEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  category: string;
  description: string;
  imageUrl: string;
  published: boolean;
}

export interface ParishAnnouncement {
  id: string;
  title: string;
  category: string;
  publishedDate: string;
  summary: string;
  body: string;
  isUrgent: boolean;
  published: boolean;
}

export interface ParishMinistry {
  id: string;
  name: string;
  category: 'Liturgical' | 'Pious Society & Devotion' | 'Parish Organisation' | 'Formation & Charity';
  meetingSchedule: string;
  coordinator: string;
  description: string;
  contactInfo: string;
}

export interface PrayerRequest {
  id: string;
  name: string;
  email: string;
  category: string;
  intention: string;
  isAnonymous: boolean;
  status: 'Received' | 'Prayed For' | 'Archived';
  createdAt: string;
}

export interface ParishEnquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  enquiryType: string;
  subject: string;
  message: string;
  status: 'Pending' | 'Reviewed' | 'Responded';
  createdAt: string;
}

export interface PublicParishPayload {
  content: ParishContent;
  events: ParishEvent[];
  announcements: ParishAnnouncement[];
  ministries: ParishMinistry[];
  supabaseConnected: boolean;
}
