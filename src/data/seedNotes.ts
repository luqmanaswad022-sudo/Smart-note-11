import { Note } from '../types/note';

const DAY_MS = 24 * 60 * 60 * 1000;

export function createSeedNotes(): Note[] {
  const now = new Date();

  const todayAt = (hours: number, minutes: number): number => {
    const d = new Date(now);
    d.setHours(hours, minutes, 0, 0);
    return Math.min(d.getTime(), now.getTime());
  };

  const daysAgoAt = (days: number, hours = 14, minutes = 0): number => {
    const d = new Date(now.getTime() - days * DAY_MS);
    d.setHours(hours, minutes, 0, 0);
    return d.getTime();
  };

  return [
    {
      id: 'note-q4-roadmap',
      title: 'Q4 Product Roadmap',
      content: `Finalize mobile sync milestones, offline cache strategy, and design review dates before Friday.

Key deliverables for December:
• Complete Smart Notes 5-screen mobile prototype
• Verify offline conflict resolution on iOS and Android
• Run accessibility contrast audit across all category badges

Checklist:
[x] Lock in color tokens and 16px card radius
[x] Review masonry grid spacing on 390px viewport
[ ] Schedule engineering handoff session for Monday`,
      category: 'Work',
      pinned: true,
      favorited: true,
      trashed: false,
      createdAt: daysAgoAt(4, 10, 15),
      updatedAt: todayAt(14, 57),
      deletedAt: null,
    },
    {
      id: 'note-kyoto-packing',
      title: 'Kyoto Trip Packing',
      content:
        'JR Pass voucher, portable Wi-Fi pickup at Kansai Terminal 1, compact umbrella, and walking shoes.',
      category: 'Personal',
      pinned: true,
      favorited: false,
      trashed: false,
      createdAt: daysAgoAt(5, 9, 0),
      updatedAt: daysAgoAt(2, 16, 40),
      deletedAt: null,
    },
    {
      id: 'note-voice-to-task',
      title: 'Voice-to-Task App Concept',
      content:
        'Whisper-powered morning brain dump that splits errands, calendar reminders, and reading links automatically.',
      category: 'Ideas',
      pinned: false,
      favorited: true,
      trashed: false,
      createdAt: daysAgoAt(2, 8, 30),
      updatedAt: todayAt(11, 20),
      deletedAt: null,
    },
    {
      id: 'note-bio-204',
      title: 'Bio 204 Lecture',
      content:
        'CRISPR-Cas9 guide RNA specificity and off-target repair pathways covered in Chapter 7.',
      category: 'School',
      pinned: false,
      favorited: false,
      trashed: false,
      createdAt: daysAgoAt(1, 13, 0),
      updatedAt: daysAgoAt(1, 15, 15),
      deletedAt: null,
    },
    {
      id: 'note-farmers-market',
      title: 'Weekend Farmers Market',
      content:
        'Sourdough loaf, Honeycrisp apples, rosemary olive oil, and oat milk for Sunday brunch.',
      category: 'Personal',
      pinned: false,
      favorited: false,
      trashed: false,
      createdAt: daysAgoAt(3, 11, 0),
      updatedAt: daysAgoAt(3, 18, 20),
      deletedAt: null,
    },
    {
      id: 'note-design-critique',
      title: 'Design Critique Notes',
      content:
        'Simplify onboarding steps from 5 screens to 3, increase card padding on 390px viewports, and test contrast.',
      category: 'Work',
      pinned: false,
      favorited: true,
      trashed: false,
      createdAt: daysAgoAt(4, 15, 0),
      updatedAt: daysAgoAt(4, 17, 10),
      deletedAt: null,
    },
    {
      id: 'note-thesis-outline',
      title: 'Thesis Outline',
      content:
        'Abstract draft, methodology comparison table, and bibliography citations for advisor review.',
      category: 'School',
      pinned: false,
      favorited: true,
      trashed: false,
      createdAt: daysAgoAt(6, 10, 0),
      updatedAt: daysAgoAt(6, 19, 45),
      deletedAt: null,
    },
    {
      id: 'note-podcast-guests',
      title: 'Podcast Guest List',
      content:
        'Reach out to indie toolmakers, typography historians, and local coffee roasters for Season 2.',
      category: 'Ideas',
      pinned: false,
      favorited: false,
      trashed: false,
      createdAt: daysAgoAt(9, 14, 0),
      updatedAt: daysAgoAt(9, 14, 30),
      deletedAt: null,
    },
    {
      id: 'note-reading-goals',
      title: '2027 Reading Goals',
      content:
        'The Design of Everyday Things, Designing Data-Intensive Applications, and Four Thousand Weeks.',
      category: 'Personal',
      pinned: false,
      favorited: true,
      trashed: false,
      createdAt: daysAgoAt(14, 20, 0),
      updatedAt: daysAgoAt(14, 20, 15),
      deletedAt: null,
    },
    {
      id: 'note-old-sprint-retro',
      title: 'Old Sprint Retro',
      content:
        'Action items from the October sprint review, deployment checklist, and velocity notes.',
      category: 'Work',
      pinned: false,
      favorited: false,
      trashed: true,
      createdAt: daysAgoAt(32, 9, 0),
      updatedAt: daysAgoAt(18, 16, 0),
      deletedAt: daysAgoAt(2, 12, 0),
    },
    {
      id: 'note-draft-newsletter',
      title: 'Draft Newsletter Intro',
      content:
        'Early opening paragraph ideas for the November community update and feature highlights.',
      category: 'Ideas',
      pinned: false,
      favorited: false,
      trashed: true,
      createdAt: daysAgoAt(25, 11, 0),
      updatedAt: daysAgoAt(14, 11, 30),
      deletedAt: daysAgoAt(5, 12, 0),
    },
    {
      id: 'note-chem-lab-prep',
      title: 'Chem Lab Prep Notes',
      content:
        'Titration molarity calculations and safety sheet reminders for Thursday afternoon lab.',
      category: 'School',
      pinned: false,
      favorited: false,
      trashed: true,
      createdAt: daysAgoAt(28, 8, 0),
      updatedAt: daysAgoAt(20, 15, 45),
      deletedAt: daysAgoAt(12, 12, 0),
    },
  ];
}
