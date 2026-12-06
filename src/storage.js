const STORAGE_KEY = 'quiz-frequencia-v1'

export function emptyProfile() {
  return { history: [], wrongIds: [] }
}

export function loadProfile() {
  try {
    const profile = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (Array.isArray(profile?.history) && Array.isArray(profile.wrongIds)) {
      return { profile, available: true }
    }
    return { profile: emptyProfile(), available: true }
  } catch {
    return { profile: emptyProfile(), available: false }
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
    return true
  } catch {
    return false
  }
}
