import { calculateAge } from '@/utils/dateUtils'

// Mock the current date to ensure consistent test results
const mockDate = new Date('2024-01-15')
jest.useFakeTimers().setSystemTime(mockDate)

describe('calculateAge', () => {
  afterAll(() => {
    jest.useRealTimers()
  })

  it('calculates age in months for pets under 1 year', () => {
    const dob = '2023-07-15' // 6 months old
    expect(calculateAge(dob)).toBe('6 months')
  })

  it('calculates age in years for pets over 1 year with no remaining months', () => {
    const dob = '2022-01-15' // exactly 2 years old
    expect(calculateAge(dob)).toBe('2 years')
  })

  it('calculates age in years and months', () => {
    const dob = '2021-10-15' // 2 years, 3 months old
    expect(calculateAge(dob)).toBe('2 years, 3 months')
  })

  it('handles singular forms correctly', () => {
    const dob = '2023-12-15' // 1 month old
    expect(calculateAge(dob)).toBe('1 month')
    
    const dob2 = '2023-01-15' // 1 year old
    expect(calculateAge(dob2)).toBe('1 year')
  })

  it('handles leap year correctly', () => {
    jest.setSystemTime(new Date('2024-03-01')) // 2024 is a leap year
    const dob = '2023-02-28'
    expect(calculateAge(dob)).toBe('1 year, 1 month')
  })
})