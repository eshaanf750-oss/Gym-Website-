import { loginOn } from './config.js'

export const nav = [['Home', '/'], ['How it works', '/how-it-works/'], ['Programs', '/programs/'], ['Exercises', '/workouts/'], ['FAQ', '/faq/']]

export const workouts = [
  { key: 'chest', name: 'Chest', noun: 'Chest', safe: 'Stop short of any pinching at the front of the shoulder. Use a spotter for heavy bench press.' },
  { key: 'back', name: 'Back', noun: 'Back', safe: 'Keep your spine long. Reduce the weight if you need to swing.' },
  { key: 'lower-back', name: 'Lower back', noun: 'Lower back', safe: 'Keep your back flat and start light. Stop if you feel sharp pain or pain down the leg.' },
  { key: 'shoulders', name: 'Shoulders', noun: 'Shoulder', safe: 'Warm up with arm circles and a light set first.' },
  { key: 'traps', name: 'Traps and neck', noun: 'Trap and neck', safe: 'Move your neck slowly and press gently. Never jerk or load it heavily.' },
  { key: 'biceps', name: 'Biceps', noun: 'Biceps', safe: 'If your body rocks, the weight is too heavy.' },
  { key: 'triceps', name: 'Triceps', noun: 'Triceps', safe: 'Choose another move if your elbows ache.' },
  { key: 'forearms', name: 'Forearms', noun: 'Forearm', safe: 'Use light weights and slow reps. Rest if your wrist or elbow aches.' },
  { key: 'legs', name: 'Legs', noun: 'Leg', safe: 'Let your knees follow the direction of your toes. Use safety bars for heavy squats.' },
  { key: 'calves', name: 'Calves', noun: 'Calf', safe: 'Hold something steady for balance and lower your heels slowly.' },
  { key: 'glutes', name: 'Glutes', noun: 'Glute', safe: 'Push through your heels and avoid arching your lower back at the top.' },
  { key: 'hips', name: 'Hips and inner thighs', noun: 'Hip and inner thigh', safe: 'Work in a range that feels comfortable. Stop if you feel a pull in the groin.' },
  { key: 'core', name: 'Core', noun: 'Core', safe: 'Keep breathing. Do not hold your breath to brace.' },
  { key: 'cardio', name: 'Cardio', noun: 'Cardio', safe: 'Stop and get help for chest pain, faintness or unusual breathlessness.' },
  { key: 'full-body', name: 'Full body', noun: 'Full-body', safe: 'Learn the movement with light weight first. Rest long enough to keep every rep tidy.' },
]

export const faqs = [
  ['How does the 6-month plan work?', 'You choose your goal, level, gym or home, and training days. BODYNEX builds 180 days in six phases. Each day has a checklist that you tick off.'],
  ['Do I need an account?', loginOn
    ? 'No. Your plan is saved in the browser on your own device. If you want the same plan on your phone and computer, log in with Google. It is free.'
    : 'No. Your plan is saved in the browser on your own device. Download a backup if you want to move it to another phone or computer, because clearing browser data removes it.'],
  ['Can I train at home?', 'Yes. Every muscle group has a home list as well as a gym list. Many moves need no equipment, and some use dumbbells, a chair or a pull-up bar.'],
  ['Can I add my own goals?', 'Yes. Choose which daily habits you want and add your own, such as reading, prayer or no late-night snacks.'],
  ['What if I get sick or travel?', 'Pause the plan. When you resume, you continue from the same day.'],
  ['Is it suitable for beginners?', 'Yes. Choose "New to training" and the plan keeps the sets lower. If you have a medical condition, an injury or are pregnant, speak to a doctor before you start.'],
  ['Are plans for men and women different?', 'Both get the same features and quality. Your goal, level, age and training place shape the plan.'],
]
