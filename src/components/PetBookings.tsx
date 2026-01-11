import { useQuery } from 'react-query'
import { api } from '@/services/api'
import { format, parseISO } from 'date-fns'

interface PetBookingsProps {
  petId: number
}

export function PetBookings({ petId }: PetBookingsProps) {
  const { data: bookings = [], isLoading } = useQuery(
    ['bookings', petId],
    () => api.getBookings(petId)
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
      {bookings.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📅</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
          <p className="text-gray-500">Future bookings will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings
            .sort((a, b) => new Date(b.start).getTime() - new Date(a.start).getTime())
            .map(booking => (
              <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{booking.type}</h3>
                    <p className="text-sm text-gray-600">
                      {format(parseISO(booking.start), 'MMM dd, yyyy')}
                      {booking.start !== booking.end && (
                        <> - {format(parseISO(booking.end), 'MMM dd, yyyy')}</>
                      )}
                    </p>
                  </div>
                  
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    booking.status === 'Confirmed' 
                      ? 'bg-green-100 text-green-800'
                      : booking.status === 'Pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {booking.status}
                  </span>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}