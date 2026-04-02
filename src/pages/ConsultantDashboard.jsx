import { useStore } from '../stores/useStore'
import { ArrowLeft, User, Clock, FileText, Eye, Search } from 'lucide-react'

const MOCK_CUSTOMERS = [
  {
    id: 'c1',
    name: 'Sarah Mitchell',
    email: 'sarah.m@gmail.com',
    lastActive: '2 hours ago',
    status: 'Awaiting Quote',
    roomSize: '5m × 4m',
    products: 'Jasper Package 9, Ottoman',
    profile: 'Coastal Family Space',
    total: '$3,475',
  },
  {
    id: 'c2',
    name: 'James & Priya Chen',
    email: 'james.chen@outlook.com',
    lastActive: '1 day ago',
    status: 'In Consultation',
    roomSize: '6m × 5m',
    products: 'Jasper Package 1A',
    profile: 'Modern Minimalist',
    total: '$3,100',
  },
  {
    id: 'c3',
    name: 'Tom Blackwood',
    email: 'tblackwood@me.com',
    lastActive: '3 days ago',
    status: 'Quote Sent',
    roomSize: '4.5m × 3.5m',
    products: 'Jasper Package 13, Left Arm Module',
    profile: 'Urban Entertainer',
    total: '$2,830',
  },
  {
    id: 'c4',
    name: 'Emma Richardson',
    email: 'emma.r@icloud.com',
    lastActive: '5 days ago',
    status: 'Purchased',
    roomSize: '7m × 5m',
    products: 'Jasper Package C2',
    profile: 'Classic Luxe',
    total: '$4,200',
  },
]

const STATUS_COLORS = {
  'Awaiting Quote': 'bg-king-warning/10 text-king-warning',
  'In Consultation': 'bg-king-blue/10 text-king-blue',
  'Quote Sent': 'bg-king-accent/10 text-king-accent',
  'Purchased': 'bg-king-success/10 text-king-success',
}

export default function ConsultantDashboard() {
  const setPage = useStore(s => s.setPage)

  return (
    <div className="h-full overflow-y-auto bg-king-bg">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <button onClick={() => setPage('planner')} className="flex items-center gap-1 text-sm text-king-accent mb-3 hover:text-king-dark cursor-pointer">
              <ArrowLeft size={16} /> Back to Planner
            </button>
            <h1 className="text-2xl font-light text-king-dark">Consultant Dashboard</h1>
            <p className="text-sm text-king-accent mt-1">Sydney — Chatswood Showroom</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-king-dark font-medium">Alex Morgan</p>
            <p className="text-xs text-king-accent">Senior Design Consultant</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { label: 'Active Designs', value: '4' },
            { label: 'Quotes This Week', value: '7' },
            { label: 'Consultations Today', value: '2' },
            { label: 'Conversion Rate', value: '68%' },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-xl border border-king-stone p-4 text-center">
              <p className="text-2xl font-light text-king-dark">{stat.value}</p>
              <p className="text-xs text-king-accent mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 bg-white border border-king-stone rounded-lg px-3 py-2.5 mb-6">
          <Search size={16} className="text-king-warm" />
          <input
            type="text"
            placeholder="Search customers, products, or status..."
            className="flex-1 outline-none text-sm text-king-dark bg-transparent placeholder:text-king-warm"
          />
        </div>

        {/* Customer cards */}
        <div className="grid gap-3">
          {MOCK_CUSTOMERS.map(customer => (
            <div key={customer.id} className="bg-white rounded-xl border border-king-stone p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 rounded-full bg-king-sand flex items-center justify-center shrink-0">
                    <User size={18} className="text-king-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-medium text-king-dark">{customer.name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[customer.status]}`}>
                        {customer.status}
                      </span>
                    </div>
                    <p className="text-xs text-king-accent mt-1">{customer.profile} · {customer.roomSize}</p>
                    <p className="text-xs text-king-warm mt-0.5">{customer.products}</p>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-4">
                  <p className="text-sm font-medium text-king-dark">{customer.total}</p>
                  <p className="text-xs text-king-warm flex items-center gap-1 justify-end mt-1">
                    <Clock size={10} /> {customer.lastActive}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 mt-3 pt-3 border-t border-king-stone">
                <button className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-king-dark bg-king-sand rounded-lg hover:bg-king-stone cursor-pointer">
                  <Eye size={12} /> View Design
                </button>
                <button className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-king-dark bg-king-sand rounded-lg hover:bg-king-stone cursor-pointer">
                  <FileText size={12} /> Generate Quote
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Activity feed */}
        <div className="mt-8">
          <h2 className="text-sm font-medium text-king-dark mb-3">Recent Activity</h2>
          <div className="bg-white rounded-xl border border-king-stone divide-y divide-king-stone">
            {[
              { text: 'Sarah Mitchell updated her living room layout', time: '2 hours ago' },
              { text: 'Quote sent to James & Priya Chen', time: '1 day ago' },
              { text: 'Tom Blackwood added a Left Arm Module', time: '3 days ago' },
              { text: 'Emma Richardson completed purchase — Jasper Package C2', time: '5 days ago' },
            ].map((activity, i) => (
              <div key={i} className="px-4 py-3 flex items-center justify-between">
                <p className="text-sm text-king-charcoal">{activity.text}</p>
                <p className="text-xs text-king-warm shrink-0 ml-4">{activity.time}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
