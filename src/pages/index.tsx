import { useState } from 'react'
import { ClientList } from '@/components/ClientList'
import { PetDrawer } from '@/components/PetDrawer'

export default function Home() {
  const [selectedPetId, setSelectedPetId] = useState<number | null>(null)

  return (
    <div className="flex h-screen bg-gray-50">
      <div className="w-1/3 border-r border-gray-200" role="navigation" aria-label="Client and pet list">
        <ClientList onPetSelect={setSelectedPetId} />
      </div>
      
      <div className="flex-1 relative">
        {!selectedPetId && (
          <div className="flex items-center justify-center h-full text-gray-500">
            Select a pet to view details
          </div>
        )}
        
        {selectedPetId && (
          <>
            <div 
              className="absolute inset-0 bg-black bg-opacity-30 z-10" 
              onClick={() => setSelectedPetId(null)}
              aria-hidden="true"
            />
            <div 
              className="absolute right-0 top-0 h-full w-full bg-white shadow-2xl z-20 transform transition-transform duration-300 ease-in-out translate-x-0"
              role="dialog"
              aria-modal="true"
              aria-labelledby="pet-drawer-title"
            >
              <PetDrawer 
                petId={selectedPetId} 
                onClose={() => setSelectedPetId(null)} 
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}