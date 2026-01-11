import { useState, useRef } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import { Pet } from '@/types'
import { api } from '@/services/api'

interface PetPhotosProps {
  pet: Pet
}

export function PetPhotos({ pet }: PetPhotosProps) {
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()

  const updatePetMutation = useMutation(
    (data: Partial<Pet>) => api.updatePet(pet.id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['pet', pet.id])
        queryClient.invalidateQueries('pets')
      }
    }
  )

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return

    Array.from(files).forEach(file => {
      // Validate file type
      if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
        alert(`${file.name} is not a supported image format. Please use PNG, JPG, or WebP.`)
        return
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} is too large. Please use images smaller than 5MB.`)
        return
      }

      // Create preview URL and simulate upload
      const reader = new FileReader()
      reader.onload = (e) => {
        const newPhotoUrl = e.target?.result as string
        const currentPhotos = pet.photos || []
        const updatedPhotos = [...currentPhotos, newPhotoUrl]
        
        updatePetMutation.mutate({ photos: updatedPhotos })
      }
      reader.readAsDataURL(file)
    })
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    handleFileSelect(e.dataTransfer.files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files)
  }

  const handleDeletePhoto = (photoIndex: number) => {
    if (window.confirm('Are you sure you want to delete this photo?')) {
      const currentPhotos = pet.photos || []
      const updatedPhotos = currentPhotos.filter((_, index) => index !== photoIndex)
      updatePetMutation.mutate({ photos: updatedPhotos })
    }
  }

  const photos = pet.photos || []

  return (
    <div className="p-6">
      <div className="mb-6">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/jpg,image/webp"
          onChange={handleFileInputChange}
          className="hidden"
        />
        
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragOver 
              ? 'border-blue-400 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          <div className="text-gray-400 text-4xl mb-4">📷</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Upload Photos
          </h3>
          <p className="text-gray-500 mb-4">
            Drag and drop images here, or click to select files
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={updatePetMutation.isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {updatePetMutation.isLoading ? 'Uploading...' : 'Choose Files'}
          </button>
          <p className="text-xs text-gray-400 mt-2">
            PNG, JPG, WebP up to 5MB each
          </p>
        </div>
      </div>
      
      {photos.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🖼️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No photos yet</h3>
          <p className="text-gray-500">Upload photos to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {photos.map((photo, index) => (
            <div key={index} className="relative group">
              <img
                src={photo}
                alt={`${pet.name} photo ${index + 1}`}
                className="w-full h-32 object-cover rounded-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlPC90ZXh0Pjwvc3ZnPg=='
                }}
              />
              <button
                onClick={() => handleDeletePhoto(index)}
                className="absolute top-2 right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
                title="Delete photo"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}