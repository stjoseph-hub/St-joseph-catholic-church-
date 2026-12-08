import type {
  ParishAnnouncement,
  ParishContent,
  ParishEnquiry,
  ParishEvent,
  ParishMinistry,
  PrayerRequest,
} from '../src/types/parish.ts';

export const DEFAULT_PARISH_CONTENT: ParishContent = {
  parishName: 'St. Joseph Guardian of the Redeemer Catholic Church',
  shortName: 'St. Joseph Catholic Church',
  tagline: 'A Community of Faith, Prayer, Worship, and Service',
  logoUrl: '',
  heroImageUrl: '/src/assets/images/hero_nigerian_catholic_mass_1796539138930.jpg',
  heroHeadline: 'Come and Encounter Christ.',
  heroSubtext:
    'Welcome to St. Joseph Guardian of the Redeemer Catholic Church. A community of faith, prayer, love, worship, and service, united in Christ and guided by the Catholic tradition.',
  welcomeImageUrl: '/src/assets/images/parish_community_welcome_1796539138746.jpg',
  welcomeText:
    'At St. Joseph Guardian of the Redeemer Catholic Church, we are a family united by faith in Jesus Christ, nourished by the Eucharist, strengthened by prayer, and committed to living the Gospel.\n\nWhether you are visiting for the first time, seeking spiritual nourishment, returning to the faith, or looking for a place to worship and grow, you are welcome here.',
  aboutIntro:
    'St. Joseph Guardian of the Redeemer Catholic Church is a Catholic community committed to worshipping God, proclaiming the Gospel of Jesus Christ, nurturing faith, building fellowship, and serving our neighbours.\n\nRooted in the teachings and traditions of the Catholic Church, we seek to grow in holiness, deepen our relationship with Christ, and reflect His love in our families, community, and society.',
  mission:
    "Our mission is to proclaim Jesus Christ, nurture Catholic faith and spirituality, celebrate the sacraments, foster unity among God's people, and serve our community through love, prayer, evangelisation, and charity.",
  vision:
    'To become a vibrant, prayerful, Christ-centred Catholic community where individuals and families encounter God, grow in holiness, and become witnesses of the Gospel.',
  patronImageUrl: '/src/assets/images/saint_joseph_guardian_art_1796539139371.jpg',
  patronDescription:
    'Saint Joseph, spouse of the Blessed Virgin Mary and foster-father of Jesus Christ, stands as the quiet, steadfast Guardian of the Redeemer and Patron of the Universal Church. In his humility, prompt obedience to God’s word, fidelity to family life, and dignified daily labour, our parish finds a living model of Christian discipleship and paternal care.',
  parishHistory:
    '[Parish History Placeholder — Editable in Admin Dashboard] Here the Parish Administrator can record the founding story of St. Joseph Guardian of the Redeemer Catholic Church, its diocesan establishment, early outstation milestones, and the growth of our parish family over the years.',
  priest: {
    name: 'Rev. Fr. [Parish Priest Name]',
    title: 'Parish Priest',
    photoUrl: '/src/assets/images/parish_priest_portrait_1796539139903.jpg',
    biography:
      '[Editable Priest Biography] Update this profile from the Parish Admin Dashboard with our Parish Priest’s ordination anniversary, pastoral ministry background, and parish leadership vision.',
    messageToParishioners:
      'Beloved brothers and sisters in Christ, may the peace of our Lord dwell richly in your homes. Like Saint Joseph who guarded the Holy Family with quiet faithfulness, let us welcome one another in charity, gather faithfully around the Eucharistic altar, and bring Christ’s light into every corner of our neighbourhood.',
  },
  massSchedules: [
    {
      id: 'mass-sun-1',
      label: 'First Sunday Mass',
      dayOrFrequency: 'Sundays',
      time: '7:00 AM',
      notes: 'English & Liturgical Choir',
    },
    {
      id: 'mass-sun-2',
      label: 'Second Sunday Mass',
      dayOrFrequency: 'Sundays',
      time: '9:00 AM',
      notes: 'Family & Youth Participation',
    },
    {
      id: 'mass-weekday',
      label: 'Weekday Morning Mass',
      dayOrFrequency: 'Monday – Friday',
      time: '6:00 AM',
      notes: 'Morning Prayer & Holy Mass',
    },
    {
      id: 'mass-sat',
      label: 'Saturday Morning Mass',
      dayOrFrequency: 'Saturdays',
      time: '6:00 AM',
      notes: 'Devotion to Our Lady follows Mass',
    },
  ],
  adorationSchedules: [
    {
      id: 'ador-thu',
      label: 'Weekly Eucharistic Adoration',
      dayOrFrequency: 'Thursdays',
      time: '5:00 PM – 6:30 PM',
      notes: 'Exposition, Rosary, and Benediction',
    },
    {
      id: 'ador-first-fri',
      label: 'First Friday Vigil & Adoration',
      dayOrFrequency: 'First Friday of the Month',
      time: '8:00 PM – 11:00 PM',
      notes: 'Sacred Heart Devotion & Night Adoration',
    },
  ],
  adorationDescription:
    'Spend time in the presence of Jesus Christ in the Blessed Sacrament. Through Eucharistic Adoration, we encounter the love, peace, and presence of our Lord.',
  confessionSchedules: [
    {
      id: 'conf-sat',
      label: 'Saturday Evening Confessions',
      dayOrFrequency: 'Saturdays',
      time: '4:30 PM – 6:00 PM',
      notes: 'Main Church Confessional',
    },
    {
      id: 'conf-first-fri',
      label: 'First Friday Confessions',
      dayOrFrequency: 'First Fridays',
      time: '5:00 PM – 6:00 PM',
      notes: 'Or by appointment with the Parish Priest',
    },
  ],
  confessionGuide:
    'Experience the healing grace and forgiveness of Christ through the Sacrament of Reconciliation. Come with an open heart and encounter the mercy of God. Before entering the confessional, pause for a quiet Examination of Conscience, express sincere sorrow for sins, and pray the Act of Contrition.',
  sacramentDetails: {
    baptism:
      'Infant and adult Baptism preparations are coordinated through the Parish Catechism Office. Parents and godparents attend a short preparatory session prior to the celebration. Kindly submit an enquiry below to confirm parish dates and registration requirements.',
    firstCommunion:
      'Children and candidates preparing to receive Jesus in the Holy Eucharist for the first time attend weekly Catechism classes and parent orientation meetings. Please contact the Catechism Coordinator for enrollment windows.',
    confirmation:
      'Confirmation strengthens the baptised with the gifts of the Holy Spirit for mature Christian witness. Candidates complete sacramental preparation, retreat participation, and parish service.',
    marriage:
      'Couples preparing for Holy Matrimony are encouraged to contact the Parish Office at least six months before their intended wedding date to begin canonical preparation, Pre-Cana marriage counselling, and banns publication.',
    anointingOfSick:
      'The Sacrament of the Anointing of the Sick brings Christ’s spiritual strength, peace, and healing to parishioners facing serious illness, surgery, or advanced age. Please reach the Parish Office or emergency pastoral line anytime to arrange a priest visit at home or hospital.',
  },
  dailyReflection: {
    dateLabel: 'Parish Spiritual Reflection (Editable Sample)',
    verseReference: 'Matthew 1:24 · Parish Devotional Sample',
    verseText:
      'When Joseph awoke from sleep, he did as the angel of the Lord commanded him.',
    reflection:
      'Saint Joseph teaches us that true holiness is often forged in quiet trust and faithful action. Even when the path ahead requires courage and sacrifice, listening intently to God in prayer enables us to protect what has been entrusted to us—our families, our parish community, and the vulnerable around us.',
    prayerOfTheDay:
      'Lord Jesus Christ, through the intercession of Saint Joseph, Guardian of the Redeemer, grant our families steady faith, humble hearts, and joyful charity in all we do today. Amen.',
    note: 'Sample parish devotional reflection — editable by the Parish Administrator from the Admin Dashboard.',
  },
  supportHeading: 'Help Us Build a Community of Faith',
  supportDescription:
    'Your prayers, generosity, and support help us continue our mission of worship, evangelisation, service, and building a vibrant Catholic community.',
  givingInstructions:
    'Official parish account details and harvest/project giving channels can be added or updated directly by the Parish Administrator in the Admin Dashboard. For immediate verified parish giving details, please reach the Parish Office or message us via WhatsApp.',
  donationProjects: [
    {
      id: 'proj-1',
      title: 'Parish Sanctuary & Liturgical Upkeep',
      description:
        'Supporting altar linens, sacred vessels, vestments, choir resources, and peaceful worship spaces for daily Mass and Adoration.',
      statusNote: 'Ongoing Parish Support',
    },
    {
      id: 'proj-2',
      title: 'Society of St. Vincent de Paul Charity Outreach',
      description:
        'Providing food assistance, school support, and pastoral relief for vulnerable families and elderly parishioners in our neighbourhood.',
      statusNote: 'Monthly Parish Outreach',
    },
    {
      id: 'proj-3',
      title: 'Parish Hall & Youth Formation Centre',
      description:
        'Equipping catechism classrooms, youth ministry spaces, and community gathering rooms for growing parish programmes.',
      statusNote: 'Parish Development Fund',
    },
  ],
  contact: {
    address: '[Parish Street Address, Town/City, State, Nigeria — Editable in Admin]',
    dioceseNote: '[Catholic Diocese Name — Editable in Admin]',
    officeHours: 'Tuesday – Friday: 9:00 AM – 3:00 PM · Saturday: 9:00 AM – 1:00 PM',
    phone: '+234 800 000 0000',
    whatsappNumber: '2348000000000',
    email: 'stjosephguardianoftheredeemerc@gmail.com',
    facebookUrl: '',
    instagramUrl: '',
    youtubeUrl: '',
  },
};

export const DEFAULT_EVENTS: ParishEvent[] = [
  {
    id: 'evt-1',
    title: 'Solemnity of St. Joseph & Parish Harvest Preparation',
    date: 'Sunday, Next Parish Feast',
    time: '9:00 AM',
    venue: 'Main Parish Sanctuary & Courtyard',
    category: 'Feast Day & Liturgy',
    description:
      'Join our entire parish family for a thanksgiving Holy Mass, procession, and community fellowship celebrating our patron saint, St. Joseph Guardian of the Redeemer.',
    imageUrl: '/src/assets/images/catholic_youth_choir_nigeria_1796539140565.jpg',
    published: true,
  },
  {
    id: 'evt-2',
    title: 'First Friday Night of Eucharistic Adoration & Mercy',
    date: 'First Friday of the Month',
    time: '8:00 PM – 11:00 PM',
    venue: 'Blessed Sacrament Sanctuary',
    category: 'Adoration & Prayer',
    description:
      'An evening of silent adoration before the Blessed Sacrament, Confessions, Rosary of Mercy, and Sacred Heart benediction.',
    imageUrl: '/src/assets/images/eucharistic_adoration_monstrance_1796539139172.jpg',
    published: true,
  },
  {
    id: 'evt-3',
    title: 'Parish Family & Youth Outreach Fellowship',
    date: 'Last Saturday of the Month',
    time: '10:00 AM',
    venue: 'Parish Hall & Courtyard',
    category: 'Youth & Community',
    description:
      'Faith formation, choir rehearsal, sports fellowship, and charity outreach planning led by the Catholic Youth Organisation and parish elders.',
    imageUrl: '/src/assets/images/parish_community_welcome_1796539138746.jpg',
    published: true,
  },
];

export const DEFAULT_ANNOUNCEMENTS: ParishAnnouncement[] = [
  {
    id: 'ann-1',
    title: 'Catechism & Sacramental Preparation Enrollment Open',
    category: 'Sacraments & Formation',
    publishedDate: 'Parish Notice · Current Term',
    summary:
      'Registration is open for Infant Baptism classes, First Holy Communion, Confirmation, and RCIA adult faith formation.',
    body:
      'Parents and parishioners seeking sacramental preparation for their children or themselves are invited to register at the Parish Catechism Desk after Sunday Masses or submit an online enquiry through our Mass & Sacraments page.',
    isUrgent: true,
    published: true,
  },
  {
    id: 'ann-2',
    title: 'Weekly Stations of the Cross, Rosary & Bible Study',
    category: 'Devotions & Spiritual Life',
    publishedDate: 'Weekly Schedule',
    summary:
      'Join parishioners every Wednesday at 5:30 PM for Scripture sharing and every Friday for communal Rosary and devotional prayers.',
    body:
      'All societies and parishioners are encouraged to participate in our mid-week spiritual programmes. During Lent and special liturgical seasons, Stations of the Cross are observed on Wednesdays and Fridays at 5:30 PM.',
    isUrgent: false,
    published: true,
  },
  {
    id: 'ann-3',
    title: 'Society of St. Vincent de Paul Monthly Charity Collection',
    category: 'Charity & Outreach',
    publishedDate: 'Monthly Appeal',
    summary:
      'Support our parish poor box and food pantry helping families and elderly neighbours in need.',
    body:
      'Donations of dry food items, clothing, and financial support for hospital and school assistance are gratefully received every second Sunday after all Masses.',
    isUrgent: false,
    published: true,
  },
];

export const DEFAULT_MINISTRIES: ParishMinistry[] = [
  {
    id: 'min-1',
    name: 'Altar Servers',
    category: 'Liturgical',
    meetingSchedule: 'Saturdays · 9:00 AM',
    coordinator: 'Master of Ceremonies Desk',
    description:
      'Young parishioners trained to serve reverently at the altar during Holy Mass, Adoration, and solemn liturgical celebrations.',
    contactInfo: 'Contact via Parish Office or Sacristy after Mass',
  },
  {
    id: 'min-2',
    name: 'Parish Choir',
    category: 'Liturgical',
    meetingSchedule: 'Thursdays & Saturdays · 5:30 PM',
    coordinator: 'Parish Choirmaster',
    description:
      'Leading the congregation in sacred hymns, Nigerian Catholic liturgical music, and choral praise during Sunday and feast day Masses.',
    contactInfo: 'Choir Loft after 9:00 AM Sunday Mass',
  },
  {
    id: 'min-3',
    name: 'Board of Lectors',
    category: 'Liturgical',
    meetingSchedule: '1st Saturday of the Month · 8:00 AM',
    coordinator: 'Lectors Coordinator',
    description:
      'Proclaiming the Sacred Scriptures with clarity, reverence, and preparation during weekday and Sunday liturgical assemblies.',
    contactInfo: 'Sacristy Desk',
  },
  {
    id: 'min-4',
    name: 'Extraordinary Ministers of Holy Communion',
    category: 'Liturgical',
    meetingSchedule: 'Quarterly Formation Meetings',
    coordinator: 'Parish Priest & Liturgical Committee',
    description:
      'Where appointed and commissioned, assisting the clergy in distributing Holy Communion and bringing the Eucharist to the homebound and sick.',
    contactInfo: 'Parish Office',
  },
  {
    id: 'min-5',
    name: 'Catholic Women Organisation (CWO)',
    category: 'Parish Organisation',
    meetingSchedule: '2nd Sunday of the Month · After 9:00 AM Mass',
    coordinator: 'CWO President',
    description:
      'Uniting Catholic mothers and women in prayer, family apostolate, church cleanliness, hospitality, and charitable works across the parish.',
    contactInfo: 'Parish Hall after Mass',
  },
  {
    id: 'min-6',
    name: 'Catholic Men Organisation (CMO)',
    category: 'Parish Organisation',
    meetingSchedule: '3rd Sunday of the Month · After 9:00 AM Mass',
    coordinator: 'CMO Chairman',
    description:
      'Inspired by St. Joseph, mentoring fathers and men in faith leadership, parish stewardship, security, and support for family life.',
    contactInfo: 'Parish Hall after Mass',
  },
  {
    id: 'min-7',
    name: 'Catholic Youth Organisation of Nigeria (CYON)',
    category: 'Parish Organisation',
    meetingSchedule: 'Sundays · 11:30 AM',
    coordinator: 'CYON President',
    description:
      'Empowering young Catholics through Scripture study, leadership formation, retreats, sports fellowship, and evangelisation.',
    contactInfo: 'Youth Centre / Parish Courtyard',
  },
  {
    id: 'min-8',
    name: 'Legion of Mary',
    category: 'Pious Society & Devotion',
    meetingSchedule: 'Sundays · 4:00 PM',
    coordinator: 'Praesidium President',
    description:
      'Dedicated to Marian devotion, the daily Rosary, home visitations, evangelisation, and spiritual works of mercy.',
    contactInfo: 'Parish Meeting Room',
  },
  {
    id: 'min-9',
    name: 'Society of St. Vincent de Paul',
    category: 'Formation & Charity',
    meetingSchedule: 'Tuesdays · 6:00 PM',
    coordinator: 'Conference President',
    description:
      'Serving the poor, sick, and vulnerable in our parish community through discreet home visits, food relief, and practical compassion.',
    contactInfo: 'Parish Charity Office',
  },
  {
    id: 'min-10',
    name: 'Sacred Heart of Jesus Devotion',
    category: 'Pious Society & Devotion',
    meetingSchedule: 'First Fridays · 5:30 PM',
    coordinator: 'Sacred Heart Promoter',
    description:
      'Promoting reparation, First Friday Adoration, family enthronement to the Sacred Heart, and regular reception of the sacraments.',
    contactInfo: 'Main Church after First Friday Mass',
  },
  {
    id: 'min-11',
    name: 'Prayer & Evangelisation Groups',
    category: 'Pious Society & Devotion',
    meetingSchedule: 'Wednesdays · 5:30 PM',
    coordinator: 'Evangelisation Committee',
    description:
      'Gathering parishioners for intercessory prayer, Catholic Charismatic praise, novenas, and welcoming new neighbours to the faith.',
    contactInfo: 'Parish Chapel',
  },
  {
    id: 'min-12',
    name: 'Catechism & Faith Formation',
    category: 'Formation & Charity',
    meetingSchedule: 'Saturdays & Sundays · 3:30 PM',
    coordinator: 'Head Catechist',
    description:
      'Instructing children, youth, and adults preparing for Baptism, First Holy Communion, Confirmation, and deeper Catholic doctrine.',
    contactInfo: 'Catechism Desk',
  },
];

export const DEFAULT_PRAYER_REQUESTS: PrayerRequest[] = [
  {
    id: 'pr-sample-1',
    name: 'Chidinma O.',
    email: '',
    category: 'Thanksgiving & Family',
    intention: 'Thanksgiving to God for safe delivery and prayers for peace and protection over our young family.',
    isAnonymous: false,
    status: 'Prayed For',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

export const DEFAULT_ENQUIRIES: ParishEnquiry[] = [];
