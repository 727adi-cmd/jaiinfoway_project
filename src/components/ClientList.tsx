import { useState, useMemo } from 'react'
import { useQuery } from 'react-query'
import { api } from '@/services/api'
import { Client, Pet } from '@/types'
import { useDebounce } from '@/hooks/useDebounce'

interface ClientListProps {
  onPetSelect: (petId: number) => void
}

export function ClientList({ onPetSelect }: ClientListProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [includeInactive, setIncludeInactive] = useState(false)
  const debouncedSearch = useDebounce(searchTerm, 300)

  const { data: clients = [], isLoading: clientsLoading } = useQuery(
    'clients',
    api.getClients
  )

  const { data: pets = [], isLoading: petsLoading } = useQuery(
    'pets',
    () => api.getPets()
  )

  const filteredData = useMemo(() => {
    let filtered = clients.filter(client => 
      includeInactive || client.status === 'Active'
    )

    if (debouncedSearch) {
      const search = debouncedSearch.toLowerCase()
      filtered = filtered.filter(client => {
        const clientMatch = client.name.toLowerCase().includes(search) ||
                           client.email.toLowerCase().includes(search)
        
        const petMatch = pets.some(pet => 
          pet.clientId === client.id && 
          pet.name.toLowerCase().includes(search)
        )
        
        return clientMatch || petMatch
      })
    }

    return filtered.map(client => ({
      client,
      pets: pets.filter(pet => pet.clientId === client.id)
    }))
  }, [clients, pets, debouncedSearch, includeInactive])

  const isLoading = clientsLoading || petsLoading

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <input
          type="text"
          placeholder="Search clients or pets..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        
        <label className="flex items-center mt-3">
          <input
            type="checkbox"
            checked={includeInactive}
            onChange={(e) => setIncludeInactive(e.target.checked)}
            className="mr-2"
          />
          Include Inactive
        </label>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredData.length === 0 ? (
          <div className="p-4 text-gray-500 text-center">
            No clients found
          </div>
        ) : (
          filteredData.map(({ client, pets: clientPets }) => (
            <div key={client.id} className="border-b border-gray-100">
              <div 
                className="p-4 cursor-pointer hover:bg-gray-50"
                onClick={() => {
                  if (clientPets.length > 0) {
                    onPetSelect(clientPets[0].id)
                  }
                }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{client.name}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    client.status === 'Active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {client.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{client.email}</p>
                
                {clientPets.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {clientPets.map(pet => (
                      <button
                        key={pet.id}
                        onClick={(e) => {
                          e.stopPropagation()
                          onPetSelect(pet.id)
                        }}
                        className="w-full text-left p-2 rounded hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="text-lg">
                              {pet.type === 'Dog' ? '🐕' : 
                               pet.type === 'Cat' ? '🐱' : 
                               pet.type === 'Bird' ? '🦜' : 
                               pet.type === 'Rabbit' ? '🐰' : '🐾'}
                            </span>
                            <span className="text-sm font-medium">{pet.name}</span>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            pet.status === 'Active' 
                              ? 'bg-blue-100 text-blue-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {pet.status}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500">
                          {pet.type} • {pet.breed}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}