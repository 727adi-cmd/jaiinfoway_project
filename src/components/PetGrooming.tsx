import { useQuery } from 'react-query'
import { api } from '@/services/api'
import { format, parseISO } from 'date-fns'

interface PetGroomingProps {
  petId: number
}

export function PetGrooming({ petId }: PetGroomingProps) {
  const { data: grooming = [], isLoading } = useQuery(
    ['grooming', petId],
    () => api.getGrooming(petId)
  )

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

  return (
    <div className="p-6">
      {grooming.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">✂️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No grooming history</h3>
          <p className="text-gray-500">Grooming appointments will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {grooming
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .map(session => (
              <div key={session.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{session.service}</h3>
                    <p className="text-sm text-gray-600">
                      {format(parseISO(session.date), 'MMM dd, yyyy')}
                    </p>
                    {session.notes && (
                      <p className="text-sm text-gray-500 mt-1">{session.notes}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}