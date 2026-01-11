import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { api } from '@/services/api'
import { PetDetails } from './PetDetails'
import { PetPhotos } from './PetPhotos'
import { PetVaccinations } from './PetVaccinations'
import { PetGrooming } from './PetGrooming'
import { PetBookings } from './PetBookings'
import { calculateAge } from '@/utils/dateUtils'

interface PetDrawerProps {
  petId: number
  onClose: () => void
}

type TabType = 'details' | 'photos' | 'vaccinations' | 'grooming' | 'bookings'

export function PetDrawer({ petId, onClose }: PetDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('details')
  const [showActionsMenu, setShowActionsMenu] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const queryClient = useQueryClient()

  const { data: pet, isLoading, error } = useQuery(
    ['pet', petId],
    () => api.getPet(petId)
  )

  const updatePetMutation = useMutation(
    (data: { status: 'Active' | 'Inactive' }) => api.updatePet(petId, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['pet', petId])
        queryClient.invalidateQueries('pets')
        queryClient.invalidateQueries('clients')
        setShowActionsMenu(false)
      }
    }
  )

  const deletePetMutation = useMutation(
    () => api.deletePet(petId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('pets')
        queryClient.invalidateQueries('clients')
        onClose()
      }
    }
  )

  const handleEdit = () => {
    setIsEditing(true)
    setShowActionsMenu(false)
  }

  const handleDeactivate = () => {
    if (pet && window.confirm(`Are you sure you want to ${pet.status === 'Active' ? 'deactivate' : 'activate'} ${pet.name}?`)) {
      updatePetMutation.mutate({
        status: pet.status === 'Active' ? 'Inactive' : 'Active'
      })
    }
  }

  const handleDelete = () => {
    if (pet && window.confirm(`Are you sure you want to delete ${pet.name}? This action cannot be undone.`)) {
      deletePetMutation.mutate()
    }
  }

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error || !pet) {
    return (
      <div className="h-full flex items-center justify-center text-red-600">
        Failed to load pet details
      </div>
    )
  }

  const age = calculateAge(pet.dob)

  const tabs = [
    { id: 'details', label: 'Pet Details' },
    { id: 'photos', label: 'Photos' },
    { id: 'vaccinations', label: 'Vaccinations' },
    { id: 'grooming', label: 'Grooming' },
    { id: 'bookings', label: 'Bookings' }
  ] as const

  return (
    <div className="h-full flex flex-col bg-white relative" onClick={() => setShowActionsMenu(false)}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <span className="text-3xl">
                {pet.type === 'Dog' ? '🐕' : 
                 pet.type === 'Cat' ? '🐱' : 
                 pet.type === 'Bird' ? '🦜' : 
                 pet.type === 'Rabbit' ? '🐰' : '🐾'}
              </span>
            </div>
            
            <div>
              <div className="flex items-center space-x-2">
                <h1 id="pet-drawer-title" className="text-2xl font-bold">{pet.name}</h1>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  pet.status === 'Active' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {pet.status}
                </span>
              </div>
              <p className="text-gray-600">{pet.type} • {pet.breed} • {age}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setShowActionsMenu(!showActionsMenu)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Actions
              </button>
              
              {showActionsMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-30">
                  <button 
                    onClick={handleEdit}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 border-b border-gray-100"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={handleDeactivate}
                    disabled={updatePetMutation.isLoading}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 text-orange-600 disabled:opacity-50 border-b border-gray-100"
                  >
                    {pet?.status === 'Active' ? 'Deactivate' : 'Activate'}
                  </button>
                  <button 
                    onClick={handleDelete}
                    disabled={deletePetMutation.isLoading}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-600 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
            
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 text-xl"
            >
              ✕
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 bg-white">
        <nav className="flex space-x-8 px-6" role="tablist" aria-label="Pet information tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`${tab.id}-panel`}
              tabIndex={activeTab === tab.id ? 0 : -1}
              className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto bg-white">
        {activeTab === 'details' && (
          <div id="details-panel" role="tabpanel" aria-labelledby="details-tab">
            <PetDetails pet={pet} isEditing={isEditing} onEditToggle={() => setIsEditing(!isEditing)} />
          </div>
        )}
        {activeTab === 'photos' && (
          <div id="photos-panel" role="tabpanel" aria-labelledby="photos-tab">
            <PetPhotos pet={pet} />
          </div>
        )}
        {activeTab === 'vaccinations' && (
          <div id="vaccinations-panel" role="tabpanel" aria-labelledby="vaccinations-tab">
            <PetVaccinations petId={pet.id} />
          </div>
        )}
        {activeTab === 'grooming' && (
          <div id="grooming-panel" role="tabpanel" aria-labelledby="grooming-tab">
            <PetGrooming petId={pet.id} />
          </div>
        )}
        {activeTab === 'bookings' && (
          <div id="bookings-panel" role="tabpanel" aria-labelledby="bookings-tab">
            <PetBookings petId={pet.id} />
          </div>
        )}
      </div>
    </div>
  )
}