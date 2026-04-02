import { useStore } from './stores/useStore'
import Welcome from './pages/Welcome'
import RoomSetup from './pages/RoomSetup'
import Quiz from './pages/Quiz'
import Planner from './pages/Planner'
import QuoteSummary from './pages/QuoteSummary'
import BookConsultation from './pages/BookConsultation'
import ConsultantDashboard from './pages/ConsultantDashboard'

export default function App() {
  const currentPage = useStore(s => s.ui.currentPage)

  const pages = {
    welcome: Welcome,
    roomSetup: RoomSetup,
    quiz: Quiz,
    planner: Planner,
    quote: QuoteSummary,
    booking: BookConsultation,
    consultant: ConsultantDashboard,
  }

  const Page = pages[currentPage] || Welcome

  return (
    <div className="h-full w-full overflow-hidden">
      <Page />
    </div>
  )
}
