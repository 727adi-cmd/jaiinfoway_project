import { useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import { Pet } from '@/types'
import { api } from '@/services/api'
import { calculateAge } from '@/utils/dateUtils'

interface PetDetailsProps {
  pet: Pet
  isEditing?: boolean
  onEditToggle?: () => void
}

const ATTRIBUTE_OPTIONS = [
  'Barks', 'Blind', 'Escaper', 'Indoor', 'Friendly', 'Energetic', 
  'Good with kids', 'Playful', 'Vocal', 'Gentle', 'Quiet', 
  'Litter trained', 'Social', 'Whistles', 'Protective', 'Loyal', 'Trained'
]

const TYPE_OPTIONS = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other']
const SIZE_OPTIONS = ['Small', 'Medium', 'Large']
const TEMPER_OPTIONS = ['Excellent', 'Good', 'Fair', 'Needs Work']

export function PetDetails({ pet, isEditing = false, onEditToggle }: PetDetailsProps) {
  const [formData, setFormData] = useState({
    name: pet.name || '',
    type: pet.type || '',
    breed: pet.breed || '',
    size: pet.size || '',
    gender: pet.gender || '',
    weightKg: pet.weightKg != null ? pet.weightKg.toString() : '',
    dob: pet.dob || '',
    color: pet.color || '',
    temper: pet.temper || '',
    attributes: pet.attributes || [],
    notes: pet.notes || '',
    customerNotes: pet.customerNotes || ''
  })
  
  const [errors, setErrors] = useState<Record<string, string>>({})
  const queryClient = useQueryClient()

  const updatePetMutation = useMutation(
    (data: Partial<Pet>) => api.updatePet(pet.id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['pet', pet.id])
        queryClient.invalidateQueries('pets')
        onEditToggle?.()
      },
      onError: (error) => {
        console.error('Failed to update pet:', error)
      }
    }
  )

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.type) newErrors.type = 'Type is required'
    if (!formData.breed.trim()) newErrors.breed = 'Breed is required'
    if (!formData.gender) newErrors.gender = 'Gender is required'
    if (!formData.size) newErrors.size = 'Size is required'
    
    const weight = parseFloat(formData.weightKg)
    if (formData.weightKg && (isNaN(weight) || weight < 0 || weight > 200)) {
      newErrors.weightKg = 'Weight must be between 0 and 200 kg'
    }
    
    const dobDate = new Date(formData.dob)
    if (dobDate > new Date()) {
      newErrors.dob = 'Date of birth cannot be in the future'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (!validateForm()) return
    
    const updatedData = {
      ...formData,
      weightKg: formData.weightKg ? parseFloat(formData.weightKg) : null,
      notes: formData.notes || null
    }
    
    updatePetMutation.mutate(updatedData)
  }

  const handleCancel = () => {
    setFormData({
      name: pet.name || '',
      type: pet.type || '',
      breed: pet.breed || '',
      size: pet.size || '',
      gender: pet.gender || '',
      weightKg: pet.weightKg != null ? pet.weightKg.toString() : '',
      dob: pet.dob || '',
      color: pet.color || '',
      temper: pet.temper || '',
      attributes: pet.attributes || [],
      notes: pet.notes || '',
      customerNotes: pet.customerNotes || ''
    })
    setErrors({})
    onEditToggle?.()
  }

  const handleAttributeToggle = (attribute: string) => {
    setFormData(prev => ({
      ...prev,
      attributes: prev.attributes.includes(attribute)
        ? prev.attributes.filter(a => a !== attribute)
        : [...prev.attributes, attribute]
    }))
  }

  const age = calculateAge(pet.dob)

  if (isEditing) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium">Edit Pet Details</h3>
          <div className="space-x-2">
            <button
              onClick={handleCancel}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={updatePetMutation.isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {updatePetMutation.isLoading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.name ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type *
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.type ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select type</option>
              {TYPE_OPTIONS.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Breed *
            </label>
            <input
              type="text"
              value={formData.breed}
              onChange={(e) => setFormData(prev => ({ ...prev, breed: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.breed ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.breed && <p className="text-red-500 text-xs mt-1">{errors.breed}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Size *
            </label>
            <select
              value={formData.size}
              onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.size ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select size</option>
              {SIZE_OPTIONS.map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
            {errors.size && <p className="text-red-500 text-xs mt-1">{errors.size}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Gender *
            </label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.gender ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Neutered - Male">Neutered - Male</option>
              <option value="Spayed - Female">Spayed - Female</option>
            </select>
            {errors.gender && <p className="text-red-500 text-xs mt-1">{errors.gender}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Weight (kg) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="200"
              value={formData.weightKg}
              onChange={(e) => setFormData(prev => ({ ...prev, weightKg: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.weightKg ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.weightKg && <p className="text-red-500 text-xs mt-1">{errors.weightKg}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date of Birth *
            </label>
            <input
              type="date"
              value={formData.dob}
              onChange={(e) => setFormData(prev => ({ ...prev, dob: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.dob ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Color
            </label>
            <input
              type="text"
              value={formData.color}
              onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Temper
            </label>
            <select
              value={formData.temper}
              onChange={(e) => setFormData(prev => ({ ...prev, temper: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {TEMPER_OPTIONS.map(temper => (
                <option key={temper} value={temper}>{temper}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Attributes
          </label>
          <div className="flex flex-wrap gap-2">
            {ATTRIBUTE_OPTIONS.map(attribute => (
              <button
                key={attribute}
                type="button"
                onClick={() => handleAttributeToggle(attribute)}
                className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                  formData.attributes.includes(attribute)
                    ? 'bg-blue-100 text-blue-800 border-blue-300'
                    : 'bg-gray-50 text-gray-600 border-gray-300 hover:bg-gray-100'
                }`}
              >
                {attribute}
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Customer Notes
          </label>
          <textarea
            value={formData.customerNotes}
            onChange={(e) => setFormData(prev => ({ ...prev, customerNotes: e.target.value }))}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Name
          </label>
          <div className="text-sm text-gray-900">{pet.name}</div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Type
          </label>
          <div className="text-sm text-gray-900">{pet.type}</div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Breed
          </label>
          <div className="text-sm text-gray-900">{pet.breed}</div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Size
          </label>
          <div className="text-sm text-gray-900">{pet.size}</div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Gender
          </label>
          <div className="text-sm text-gray-900">{pet.gender}</div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Weight (kg)
          </label>
          <div className="text-sm text-gray-900">{pet.weightKg != null ? pet.weightKg : 'Not specified'}</div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date of Birth
          </label>
          <div className="text-sm text-gray-900">{pet.dob}</div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Age
          </label>
          <div className="text-sm text-gray-900">{age}</div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Color
          </label>
          <div className="text-sm text-gray-900">{pet.color}</div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Temper
          </label>
          <div className="text-sm text-gray-900">{pet.temper}</div>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Attributes
        </label>
        <div className="flex flex-wrap gap-2">
          {(pet.attributes || []).map((attribute, index) => (
            <span
              key={index}
              className={`px-3 py-1 text-xs rounded-full ${
                attribute === 'Escaper' 
                  ? 'bg-red-100 text-red-800' 
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {attribute}
            </span>
          ))}
        </div>
      </div>
      
      {(pet.attributes || []).includes('Escaper') && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-yellow-400">⚠️</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Risk Warning
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                This pet has been marked as an escaper. Please take extra precautions.
              </div>
            </div>
          </div>
        </div>
      )}
      
      {pet.notes && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes
          </label>
          <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
            {pet.notes}
          </div>
        </div>
      )}
      
      {pet.customerNotes && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Customer Notes
          </label>
          <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
            {pet.customerNotes}
          </div>
        </div>
      )}
    </div>
  )
}