export const TRAITS = [
  { id: "socialCharm", name: "Social Charm" },
  { id: "heartfeltResilience", name: "Heartfelt Resilience" },
  { id: "vitalityQuotient", name: "Vitality Quotient" },
  { id: "mentalAcumen", name: "Mental Acumen" },
  { id: "desireMatrix", name: "Desire Matrix" }
];

export const quiz = [
  {
    id: "q1",
    type: "swipe",
    prompt: "When meeting someone new, does your dog…",
    cards: [
      { text: "Rush in with excitement", emoji: "\ud83d\udc15", rightW: { socialCharm: 1, vitalityQuotient: 2 }, leftW: {} },
      { text: "Approach calmly and check in", emoji: "\ud83d\udc3e", rightW: { socialCharm: 2, heartfeltResilience: 1 }, leftW: {} },
      { text: "Jump up on the person", emoji: "\ud83e\udd2a", rightW: { vitalityQuotient: 1, desireMatrix: 1 }, leftW: { heartfeltResilience: 1 } },
      { text: "Hang back and observe first", emoji: "\ud83d\udc40", rightW: { mentalAcumen: 1 }, leftW: { socialCharm: 1 } },
      { text: "Bring a toy as a gift", emoji: "\ud83e\uddf8", rightW: { socialCharm: 1, desireMatrix: 1 }, leftW: {} }
    ]
  },
  {
    id: "q2",
    type: "slider",
    prompt: "After a sudden noise, how fast does your dog recover?",
    minLabel: "Slow recovery",
    maxLabel: "Fast recovery",
    sliderMap: (v) => ({ heartfeltResilience: Math.round((v - 50) / 25) })
  },
  {
    id: "q3",
    type: "yesno",
    prompt: "Does your dog enjoy learning new tasks?",
    yes: { mentalAcumen: 2 },
    no: { mentalAcumen: -1 }
  },
  {
    id: "q4",
    type: "mcq",
    prompt: "Food motivation is best described as…",
    options: [
      { label: "Will work hard for food", w: { desireMatrix: 2, mentalAcumen: 1 } },
      { label: "Interested sometimes", w: { desireMatrix: 1 } },
      { label: "Low interest / picky", w: { desireMatrix: -1 } },
      { label: "Not food-motivated at all", w: { desireMatrix: -2 } }
    ]
  },
  {
    id: "q5",
    type: "swipe",
    prompt: "Which energy traits match your dog?",
    cards: [
      { text: "Zooms around the house randomly", emoji: "\ud83d\udca8", rightW: { vitalityQuotient: 2 }, leftW: { vitalityQuotient: -1 } },
      { text: "Naps most of the day", emoji: "\ud83d\ude34", rightW: { vitalityQuotient: -2, heartfeltResilience: 1 }, leftW: { vitalityQuotient: 1 } },
      { text: "Always ready for a walk", emoji: "\ud83e\uddae", rightW: { vitalityQuotient: 1, desireMatrix: 1 }, leftW: {} },
      { text: "Gets the zoomies after baths", emoji: "\ud83d\udca6", rightW: { vitalityQuotient: 2 }, leftW: {} },
      { text: "Settles quickly after playtime", emoji: "\ud83d\ude0c", rightW: { heartfeltResilience: 1 }, leftW: { vitalityQuotient: 1 } }
    ]
  },
  {
    id: "q6",
    type: "mcq",
    prompt: "Around other dogs your dog is usually…",
    options: [
      { label: "Neutral, can coexist", w: { socialCharm: 2, heartfeltResilience: 1 } },
      { label: "Friendly and social", w: { socialCharm: 2 } },
      { label: "Selective", w: { socialCharm: 0, mentalAcumen: 1 } },
      { label: "Reactive / overwhelmed", w: { heartfeltResilience: -2 } }
    ]
  },
  {
    id: "q7",
    type: "slider",
    prompt: "How quickly does your dog pick up a new routine?",
    minLabel: "Slow",
    maxLabel: "Fast",
    sliderMap: (v) => ({ mentalAcumen: Math.round((v - 50) / 25) })
  },
  {
    id: "q8",
    type: "mcq",
    prompt: "Toy/ball drive is…",
    options: [
      { label: "Very high", w: { desireMatrix: 2, vitalityQuotient: 1 } },
      { label: "Moderate", w: { desireMatrix: 1 } },
      { label: "Low", w: { desireMatrix: -1 } },
      { label: "No interest", w: { desireMatrix: -2 } }
    ]
  },
  {
    id: "q9",
    type: "swipe",
    prompt: "In a brand-new environment, your dog…",
    cards: [
      { text: "Explores every corner", emoji: "\ud83d\udd0d", rightW: { mentalAcumen: 1, vitalityQuotient: 1 }, leftW: {} },
      { text: "Sticks close to you", emoji: "\ud83e\uddf2", rightW: { heartfeltResilience: 1 }, leftW: { vitalityQuotient: 1 } },
      { text: "Sniffs everything intensely", emoji: "\ud83d\udc43", rightW: { desireMatrix: 2, mentalAcumen: 1 }, leftW: {} },
      { text: "Gets overwhelmed easily", emoji: "\ud83d\ude30", rightW: { heartfeltResilience: -2 }, leftW: { heartfeltResilience: 1 } },
      { text: "Adapts within minutes", emoji: "\u2728", rightW: { heartfeltResilience: 2, mentalAcumen: 1 }, leftW: {} }
    ]
  },
  {
    id: "q10",
    type: "yesno",
    prompt: "Can your dog settle quietly when guests are present?",
    yes: { socialCharm: 1, heartfeltResilience: 1 },
    no: { vitalityQuotient: 1, heartfeltResilience: -1 }
  },
  {
    id: "q11",
    type: "image",
    prompt: "Pick the scene that looks most like your dog on a walk:",
    choices: [
      { img: "/img/calm.jpg", label: "Calm, steady pace", w: { heartfeltResilience: 1, vitalityQuotient: 0 } },
      { img: "/img/pull.jpg", label: "Pulling / charging", w: { vitalityQuotient: 2, desireMatrix: 1 } },
      { img: "/img/sniff.jpg", label: "Sniffing everything", w: { desireMatrix: 2, mentalAcumen: 1 } }
    ]
  },
  {
    id: "q12",
    type: "mcq",
    prompt: "How does your dog respond to clear rules/structure?",
    options: [
      { label: "Thrives—becomes calmer", w: { mentalAcumen: 2, heartfeltResilience: 1 } },
      { label: "Improves with consistency", w: { mentalAcumen: 1 } },
      { label: "Resists rules / pushes limits", w: { desireMatrix: 1, vitalityQuotient: 1 } },
      { label: "Seems confused easily", w: { mentalAcumen: -1 } }
    ]
  },
  {
    id: "q13",
    type: "mcq",
    prompt: "When something goes wrong (missed cue, mistake), your dog…",
    options: [
      { label: "Resets quickly", w: { heartfeltResilience: 2 } },
      { label: "Recovers with a brief pause", w: { heartfeltResilience: 1 } },
      { label: "Gets frustrated / vocal", w: { vitalityQuotient: 1, heartfeltResilience: -1 } },
      { label: "Shuts down", w: { heartfeltResilience: -2 } }
    ]
  },
  {
    id: "q14",
    type: "slider",
    prompt: "How strong is your dog’s ‘need to do something’ indoors?",
    minLabel: "Content doing nothing",
    maxLabel: "Needs constant activity",
    sliderMap: (v) => ({
      vitalityQuotient: Math.round((v - 50) / 25),
      desireMatrix: Math.round((v - 50) / 50)
    })
  },
  {
    id: "q15",
    type: "mcq",
    prompt: "If a stranger talks to you, your dog…",
    options: [
      { label: "Stays neutral", w: { socialCharm: 2, heartfeltResilience: 1 } },
      { label: "Seeks attention", w: { socialCharm: 2 } },
      { label: "Guards / blocks", w: { socialCharm: -1, heartfeltResilience: -1 } },
      { label: "Avoids", w: { heartfeltResilience: -1 } }
    ]
  },
  {
    id: "q16",
    type: "yesno",
    prompt: "Does your dog offer behaviors (problem-solve) to get rewards?",
    yes: { mentalAcumen: 2, desireMatrix: 1 },
    no: { mentalAcumen: -1 }
  },
  {
    id: "q17",
    type: "image",
    prompt: "Pick the closest recovery style after something surprising:",
    choices: [
      { img: "/img/recover-fast.jpg", label: "Startles, then resets fast", w: { heartfeltResilience: 2 } },
      { img: "/img/recover-slow.jpg", label: "Takes time to feel safe again", w: { heartfeltResilience: -2 } },
      { img: "/img/sniff.jpg", label: "Redirects into sniffing/doing", w: { desireMatrix: 1, heartfeltResilience: 0 } }
    ]
  },
  {
    id: "q18",
    type: "mcq",
    prompt: "Impulse control is…",
    options: [
      { label: "Strong—can wait and hold position", w: { mentalAcumen: 1, heartfeltResilience: 1 } },
      { label: "Okay with reminders", w: { mentalAcumen: 0 } },
      { label: "Weak—breaks positions easily", w: { vitalityQuotient: 1 } },
      { label: "Very weak—struggles to pause at all", w: { vitalityQuotient: 2 } }
    ]
  },
  {
    id: "q19",
    type: "mcq",
    prompt: "What does your dog prefer most?",
    options: [
      { label: "Engaging with me / training games", w: { desireMatrix: 2, mentalAcumen: 1 } },
      { label: "Chasing / physical play", w: { vitalityQuotient: 2, desireMatrix: 1 } },
      { label: "Exploring environments", w: { desireMatrix: 2, heartfeltResilience: 1 } },
      { label: "Rest / calm companionship", w: { heartfeltResilience: 1, vitalityQuotient: -1 } }
    ]
  },
  {
    id: "q20",
    type: "slider",
    prompt: "How much does your dog seek social interaction (people)?",
    minLabel: "Not much",
    maxLabel: "Constantly",
    sliderMap: (v) => ({ socialCharm: Math.round((v - 50) / 25) })
  },
  {
    id: "q21",
    type: "mcq",
    prompt: "In training your dog prefers…",
    options: [
      { label: "Short, fast sessions", w: { vitalityQuotient: 1, mentalAcumen: 1 } },
      { label: "Longer focused sessions", w: { mentalAcumen: 2, heartfeltResilience: 1 } },
      { label: "Novelty—gets bored quickly", w: { vitalityQuotient: 1, desireMatrix: 1 } },
      { label: "Avoids training", w: { mentalAcumen: -1, desireMatrix: -1 } }
    ]
  },
  {
    id: "q22",
    type: "yesno",
    prompt: "Can your dog relax in a busy environment (patio, store, event)?",
    yes: { heartfeltResilience: 2, socialCharm: 1 },
    no: { heartfeltResilience: -2 }
  }
];
