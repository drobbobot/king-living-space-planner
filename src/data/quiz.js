export const quizQuestions = [
  {
    id: 'vibe', title: "What's your vibe?",
    options: [
      { id: 'coastal', label: 'Coastal', emoji: '🌊', description: 'Light, breezy, natural materials' },
      { id: 'minimalist', label: 'Minimalist', emoji: '🏛️', description: 'Clean lines, less is more' },
      { id: 'classic', label: 'Classic', emoji: '✨', description: 'Timeless, warm, layered' },
      { id: 'modern', label: 'Modern', emoji: '🖤', description: 'Bold, contemporary, statement' },
    ],
  },
  {
    id: 'household', title: 'Who shares your space?',
    options: [
      { id: 'just-me', label: 'Just Me', emoji: '🧘', description: 'Solo living, my sanctuary' },
      { id: 'partner', label: 'Partner', emoji: '💑', description: 'Couple living' },
      { id: 'family', label: 'Young Family', emoji: '👨‍👩‍👧‍👦', description: 'Kids, toys, activity' },
      { id: 'pets', label: 'Pets', emoji: '🐾', description: 'Fur babies welcome' },
    ],
  },
  {
    id: 'usage', title: 'How do you use your living room?',
    options: [
      { id: 'relax', label: 'Relax', emoji: '📖', description: 'Unwinding and downtime' },
      { id: 'entertain', label: 'Entertain', emoji: '🎉', description: 'Friends, family, gatherings' },
      { id: 'wfh', label: 'Work From Home', emoji: '💻', description: 'Multi-functional space' },
      { id: 'everything', label: 'All of the Above', emoji: '🏠', description: 'It does it all' },
    ],
  },
  {
    id: 'priority', title: 'What matters most in your sofa?',
    options: [
      { id: 'comfort', label: 'Comfort', emoji: '☁️', description: 'Sink-in, stay-all-day feel' },
      { id: 'style', label: 'Style', emoji: '🎨', description: 'A centrepiece that impresses' },
      { id: 'durability', label: 'Durability', emoji: '💪', description: 'Built to last decades' },
      { id: 'flexibility', label: 'Flexibility', emoji: '🔧', description: 'Reconfigure as life changes' },
    ],
  },
]

export function generateProfile(answers) {
  const vibe = answers.vibe || 'coastal'
  const household = answers.household || 'partner'
  const usage = answers.usage || 'relax'
  const priority = answers.priority || 'comfort'

  const profiles = {
    coastal: { name: 'Coastal Retreat', emoji: '🌊', fabric: 'zenith-white-sand', finish: 'timber-oak', pkg: 'package-1a' },
    minimalist: { name: 'Modern Minimalist', emoji: '🏛️', fabric: 'quinn-basalt', finish: 'timber-black', pkg: 'package-13' },
    classic: { name: 'Timeless Classic', emoji: '✨', fabric: 'richmond-natural', finish: 'timber-walnut', pkg: 'package-9' },
    modern: { name: 'Contemporary Bold', emoji: '🖤', fabric: 'richmond-ink', finish: 'timber-black', pkg: 'package-c2' },
  }

  const base = profiles[vibe] || profiles.coastal
  const houseLabel = { 'just-me': 'Personal', partner: 'Couple', family: 'Family', pets: 'Pet-Friendly' }[household] || ''

  return {
    name: `${houseLabel} ${base.name}`.trim(),
    emoji: base.emoji,
    description: `A ${houseLabel.toLowerCase()} space focused on ${priority} — perfect for ${usage === 'everything' ? 'everyday living' : usage}.`,
    recommendedFabric: base.fabric,
    recommendedFinish: base.finish,
    recommendedPackage: base.pkg,
  }
}
