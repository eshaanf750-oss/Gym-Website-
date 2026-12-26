// Every static page: its address, search text, structured data and content.
import { workouts } from './content.js'
import { contactEmail } from './config.js'
import { groups } from './exercises.js'
import { guides } from './guides.js'
import { Contact, GuideIndex, GuidePage, Privacy } from './components/Pages.jsx'

const crumbs = (site, list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${site}${path}` })) })
const faq = (list) => ({ '@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })
const count = (key) => new Set([...groups[key].gym, ...groups[key].home]).size

export const pages = [
  {
    path: '/exercises/', title: 'Exercise Guides for Every Muscle, Gym and Home | BODYNEX',
    description: 'Photo guides for chest, back, shoulders, arms, forearms, legs, calves, glutes, core and cardio. Each one has gym and home exercises with steps, sets and reps.',
    data: (site) => [crumbs(site, [['Home', '/'], ['Exercises', '/exercises/']])], node: <GuideIndex />,
  },
  ...workouts.map((w) => ({
    path: `/exercises/${w.key}/`, title: `${w.noun} Exercises for Gym and Home, with Photos | BODYNEX`,
    description: `${count(w.key)} ${w.noun.toLowerCase()} exercises for the gym and home, with photos, step-by-step instructions, sets and reps, common mistakes and answers for beginners.`,
    data: (site) => [crumbs(site, [['Home', '/'], ['Exercises', '/exercises/'], [w.name, `/exercises/${w.key}/`]]), faq(guides[w.key].faqs)],
    node: <GuidePage w={w} />,
  })),
  { path: '/privacy/', title: 'Privacy Policy | BODYNEX', description: 'What BODYNEX saves, where it is kept, and how you can delete it.', data: () => [], node: <Privacy /> },
  // Published only once there is an address to write to.
  ...(contactEmail ? [{ path: '/contact/', title: 'Contact | BODYNEX', description: 'Send BODYNEX a question, a problem or an idea.', data: () => [], node: <Contact /> }] : []),
]
