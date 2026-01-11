import { differenceInYears, differenceInMonths, parseISO } from 'date-fns'

export function calculateAge(dob: string): string {
  const birthDate = parseISO(dob)
  const now = new Date()
  
  const years = differenceInYears(now, birthDate)
  const months = differenceInMonths(now, birthDate) % 12
  
  if (years === 0) {
    return `${months} month${months !== 1 ? 's' : ''}`
  } else if (months === 0) {
    return `${years} year${years !== 1 ? 's' : ''}`
  } else {
    return `${years} year${years !== 1 ? 's' : ''}, ${months} month${months !== 1 ? 's' : ''}`
  }
}