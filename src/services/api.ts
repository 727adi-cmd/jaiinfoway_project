import { Client, Pet, Vaccination, Grooming, Booking } from '@/types'

const API_BASE = 'http://localhost:4000'

export const api = {
  // Clients
  getClients: async (): Promise<Client[]> => {
    const response = await fetch(`${API_BASE}/clients`)
    if (!response.ok) throw new Error('Failed to fetch clients')
    return response.json()
  },

  // Pets
  getPets: async (clientId?: number): Promise<Pet[]> => {
    const url = clientId ? `${API_BASE}/pets?clientId=${clientId}` : `${API_BASE}/pets`
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to fetch pets')
    return response.json()
  },

  getPet: async (id: number): Promise<Pet> => {
    const response = await fetch(`${API_BASE}/pets/${id}`)
    if (!response.ok) throw new Error('Failed to fetch pet')
    return response.json()
  },

  updatePet: async (id: number, data: Partial<Pet>): Promise<Pet> => {
    const response = await fetch(`${API_BASE}/pets/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to update pet')
    return response.json()
  },

  deletePet: async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE}/pets/${id}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete pet')
  },

  // Vaccinations
  getVaccinations: async (petId: number): Promise<Vaccination[]> => {
    const response = await fetch(`${API_BASE}/vaccinations?petId=${petId}`)
    if (!response.ok) throw new Error('Failed to fetch vaccinations')
    return response.json()
  },

  addVaccination: async (data: Omit<Vaccination, 'id'>): Promise<Vaccination> => {
    const response = await fetch(`${API_BASE}/vaccinations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to add vaccination')
    return response.json()
  },

  deleteVaccination: async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE}/vaccinations/${id}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete vaccination')
  },

  // Grooming
  getGrooming: async (petId: number): Promise<Grooming[]> => {
    const response = await fetch(`${API_BASE}/grooming?petId=${petId}`)
    if (!response.ok) throw new Error('Failed to fetch grooming')
    return response.json()
  },

  // Bookings
  getBookings: async (petId: number): Promise<Booking[]> => {
    const response = await fetch(`${API_BASE}/bookings?petId=${petId}`)
    if (!response.ok) throw new Error('Failed to fetch bookings')
    return response.json()
  }
}