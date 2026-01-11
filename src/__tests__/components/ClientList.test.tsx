import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from 'react-query'
import { ClientList } from '@/components/ClientList'
import { api } from '@/services/api'

// Mock the API
jest.mock('@/services/api')
const mockApi = api as jest.Mocked<typeof api>

const mockClients = [
  { id: 1, name: 'John Doe', email: 'john@example.com', status: 'Active' as const },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', status: 'Inactive' as const }
]

const mockPets = [
  { id: 101, clientId: 1, name: 'Buddy', status: 'Active' as const, type: 'Dog', breed: 'Golden Retriever' },
  { id: 102, clientId: 2, name: 'Whiskers', status: 'Active' as const, type: 'Cat', breed: 'Persian' }
]

const renderWithQuery = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })
  return render(
    <QueryClientProvider client={queryClient}>
      {component}
    </QueryClientProvider>
  )
}

describe('ClientList', () => {
  beforeEach(() => {
    mockApi.getClients.mockResolvedValue(mockClients)
    mockApi.getPets.mockResolvedValue(mockPets as any)
  })

  it('renders client list with pets', async () => {
    const onPetSelect = jest.fn()
    renderWithQuery(<ClientList onPetSelect={onPetSelect} />)

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
      expect(screen.getByText('Buddy')).toBeInTheDocument()
    })
  })

  it('filters out inactive clients by default', async () => {
    const onPetSelect = jest.fn()
    renderWithQuery(<ClientList onPetSelect={onPetSelect} />)

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })

    // Jane Smith should not be visible initially (inactive)
    expect(screen.queryByText('Jane Smith')).not.toBeInTheDocument()
  })

  it('shows inactive clients when toggle is checked', async () => {
    const onPetSelect = jest.fn()
    renderWithQuery(<ClientList onPetSelect={onPetSelect} />)

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument()
    })

    const includeInactiveToggle = screen.getByLabelText('Include Inactive')
    fireEvent.click(includeInactiveToggle)

    await waitFor(() => {
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })
  })

  it('calls onPetSelect when pet is clicked', async () => {
    const onPetSelect = jest.fn()
    renderWithQuery(<ClientList onPetSelect={onPetSelect} />)

    await waitFor(() => {
      expect(screen.getByText('Buddy')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText('Buddy'))
    expect(onPetSelect).toHaveBeenCalledWith(101)
  })
})