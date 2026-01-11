import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { api } from '@/services/api'
import { format, parseISO, isBefore, addDays } from 'date-fns'

interface PetVaccinationsProps {
  petId: number
}

export function PetVaccinations({ petId }: PetVaccinationsProps) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState({
    vaccine: '',
    date: '',
    due: ''
  })
  const queryClient = useQueryClient()

  const { data: vaccinations = [], isLoading } = useQuery(
    ['vaccinations', petId],
    () => api.getVaccinations(petId)
  )

  const addVaccinationMutation = useMutation(
    (data: { vaccine: string; date: string; due: string }) => 
      api.addVaccination({ ...data, petId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['vaccinations', petId])
        setShowAddForm(false)
        setFormData({ vaccine: '', date: '', due: '' })
      }
    }
  )

  const deleteVaccinationMutation = useMutation(
    (id: number) => api.deleteVaccination(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['vaccinations', petId])
      }
    }
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.vaccine && formData.date && formData.due) {
      addVaccinationMutation.mutate(formData)
    }
  }

  const handleDelete = (id: number, vaccine: string) => {
    if (window.confirm(`Are you sure you want to delete the ${vaccine} vaccination record?`)) {
      deleteVaccinationMutation.mutate(id)
    }
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  const isDueSoon = (dueDate: string) => {
    const due = parseISO(dueDate)
    const thirtyDaysFromNow = addDays(new Date(), 30)
    return isBefore(due, thirtyDaysFromNow)
  }

  const sortedVaccinations = vaccinations
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return (
    <div className="p-6">
      <div className="mb-4 flex justify-between items-center">
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {showAddForm ? 'Cancel' : 'Add Vaccination'}
        </button>
      </div>

      {showAddForm && (
        <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <h3 className="text-lg font-medium mb-4">Add New Vaccination</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vaccine *
                </label>
                <input
                  type="text"
                  value={formData.vaccine}
                  onChange={(e) => setFormData(prev => ({ ...prev, vaccine: e.target.value }))}
                  placeholder="e.g., Rabies, DHPP, FVRCP"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date Given *
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date *
                </label>
                <input
                  type="date"
                  value={formData.due}
                  onChange={(e) => setFormData(prev => ({ ...prev, due: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={addVaccinationMutation.isLoading}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
              >
                {addVaccinationMutation.isLoading ? 'Adding...' : 'Add Vaccination'}
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {vaccinations.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">💉</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No vaccinations recorded</h3>
          <p className="text-gray-500">Add vaccination records to track health</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedVaccinations.map(vaccination => (
            <div key={vaccination.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="font-medium text-gray-900">{vaccination.vaccine}</h3>
                    {isDueSoon(vaccination.due) && (
                      <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                        Due Soon
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    Given: {format(parseISO(vaccination.date), 'MMM dd, yyyy')}
                  </p>
                  <p className="text-sm text-gray-600">
                    Due: {format(parseISO(vaccination.due), 'MMM dd, yyyy')}
                  </p>
                </div>
                
                <button
                  onClick={() => handleDelete(vaccination.id, vaccination.vaccine)}
                  disabled={deleteVaccinationMutation.isLoading}
                  className="text-red-600 hover:text-red-800 p-2 rounded-md hover:bg-red-50 disabled:opacity-50"
                  title="Delete vaccination record"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}