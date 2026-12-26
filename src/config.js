// Values that are safe to show in the browser. Secret keys never belong in this project.
export const contactEmail = import.meta.env.VITE_CONTACT_EMAIL || ''
export const cloudUrl = import.meta.env.VITE_SUPABASE_URL || ''
export const cloudKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''
export const loginOn = !!(cloudUrl && cloudKey)
