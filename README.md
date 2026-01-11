# Pet Profile Drawer

A production-quality Pet Profile Drawer application built with Next.js, TypeScript, and TailwindCSS. This application allows veterinary staff to manage client and pet information with a searchable interface and detailed pet profiles.

## Features

### Core Functionality
- **Searchable Client/Pet List**: Search by client name, email, or pet name with debounced input
- **Include Inactive Toggle**: Filter to show/hide inactive clients and pets
- **Pet Profile Drawer**: Detailed pet information with tabbed interface
- **Status Badges**: Visual indicators for client and pet status
- **Risk Warnings**: Special alerts for pets with "Escaper" attribute

### Pet Profile Tabs
1. **Pet Details**: Complete pet information including age calculation, attributes, and notes
2. **Photos**: Photo management (upload/remove functionality ready for implementation)
3. **Vaccinations**: Vaccination history with "Due Soon" indicators for vaccines due within 30 days
4. **Grooming**: Grooming service history
5. **Bookings**: Booking history with date ranges and status indicators

### Technical Features
- **TypeScript**: Full type safety throughout the application
- **React Query**: Efficient data fetching and caching
- **Responsive Design**: Works on desktop (1280px+) and tablet (768px+)
- **Accessibility**: Keyboard navigation, ARIA roles, and focus management
- **Loading States**: Skeleton loaders and proper loading indicators
- **Error Handling**: Graceful error states and user feedback

## Tech Stack

- **Framework**: Next.js 14 with TypeScript
- **Styling**: TailwindCSS
- **State Management**: React Query for server state
- **Date Handling**: date-fns
- **Testing**: Jest + React Testing Library + Cypress
- **API**: json-server for mock backend
- **Linting**: ESLint + Prettier

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pet-profile-drawer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the mock API server**
   ```bash
   npm run api
   ```
   This starts json-server on port 4000 with the seed data.

4. **Start the development server**
   ```bash
   npm run dev
   ```
   The application will be available at http://localhost:3000

### Running Tests

**Unit and Component Tests**
```bash
npm test
```

**E2E Tests**
```bash
# Start the app and API first
npm run dev
npm run api

# In another terminal
npm run e2e
```

## Architecture Decisions

### Component Structure
- **Pages**: Next.js pages in `/src/pages`
- **Components**: Reusable UI components in `/src/components`
- **Services**: API layer abstraction in `/src/services`
- **Types**: TypeScript interfaces in `/src/types`
- **Utils**: Helper functions in `/src/utils`
- **Hooks**: Custom React hooks in `/src/hooks`

### State Management
- **React Query**: Used for server state management, caching, and data synchronization
- **Local State**: React useState for UI state (search terms, active tabs, etc.)
- **No Global State**: Kept simple with prop drilling and React Query for data

### Data Flow
1. Components use React Query hooks to fetch data
2. API service layer abstracts HTTP calls
3. TypeScript interfaces ensure type safety
4. Optimistic updates planned for edit operations

### Styling Approach
- **TailwindCSS**: Utility-first CSS framework for rapid development
- **Component-based**: Styles co-located with components
- **Responsive**: Mobile-first approach with breakpoint utilities
- **Accessibility**: Focus states, proper contrast, and semantic HTML

## API Endpoints

The mock API (json-server) provides these endpoints:

- `GET /clients` - List all clients
- `GET /pets` - List all pets
- `GET /pets?clientId=X` - Get pets for specific client
- `GET /pets/:id` - Get specific pet details
- `PUT /pets/:id` - Update pet details
- `GET /vaccinations?petId=X` - Get pet vaccinations
- `POST /vaccinations` - Add new vaccination
- `GET /grooming?petId=X` - Get pet grooming history
- `GET /bookings?petId=X` - Get pet bookings

## Change Request Implemented

**Risk Warning for Escaper Pets**: When a pet has the "Escaper" attribute, a yellow warning banner is displayed in the Pet Details tab to alert staff of the potential risk.

## Testing Strategy

### Unit Tests
- **Date Utilities**: Age calculation with edge cases including leap years
- **Component Logic**: Individual component behavior and state management

### Component Tests  
- **ClientList**: Search functionality, filtering, and pet selection
- **Integration**: Component interaction with React Query

### E2E Tests
- **Happy Path**: Search → Select Pet → View Details → Navigate Tabs
- **User Workflow**: Complete user journey from search to pet profile viewing

## Performance Considerations

- **Debounced Search**: 300ms delay to prevent excessive API calls
- **React Query Caching**: Automatic caching and background refetching
- **Lazy Loading**: Components loaded only when needed
- **Optimized Re-renders**: Proper memoization where beneficial

## Future Enhancements

### Planned Features
- **Edit Mode**: Inline editing of pet details with validation
- **Photo Upload**: Drag-and-drop photo management
- **Quick Add Vaccination**: Inline vaccination entry
- **Deactivate Pet Flow**: Status management with reason tracking

### Technical Improvements
- **Virtualized Lists**: For large datasets using react-window
- **Offline Support**: PWA capabilities with service workers
- **Real-time Updates**: WebSocket integration for live data
- **Advanced Search**: Filters by pet type, status, etc.

## Development Commands

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Testing
npm test             # Run unit tests
npm run test:watch   # Run tests in watch mode
npm run e2e          # Run E2E tests
npm run e2e:headless # Run E2E tests headlessly

# Code Quality
npm run lint         # Run ESLint
npm run format       # Format code with Prettier

# API
npm run api          # Start mock API server
```

## Project Structure

```
src/
├── components/          # React components
│   ├── ClientList.tsx
│   ├── PetDrawer.tsx
│   ├── PetDetails.tsx
│   ├── PetPhotos.tsx
│   ├── PetVaccinations.tsx
│   ├── PetGrooming.tsx
│   └── PetBookings.tsx
├── hooks/              # Custom React hooks
│   └── useDebounce.ts
├── pages/              # Next.js pages
│   ├── _app.tsx
│   └── index.tsx
├── services/           # API services
│   └── api.ts
├── styles/             # Global styles
│   └── globals.css
├── types/              # TypeScript definitions
│   └── index.ts
├── utils/              # Utility functions
│   └── dateUtils.ts
└── __tests__/          # Test files
    ├── components/
    └── utils/
```

This application demonstrates modern React development practices with a focus on type safety, user experience, and maintainable code architecture.