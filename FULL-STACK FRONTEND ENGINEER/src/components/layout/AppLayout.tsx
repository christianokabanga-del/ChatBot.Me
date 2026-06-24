import { Outlet, useNavigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Navbar } from './Navbar'
import { useSocket } from '../../hooks/useSocket'
import { useConversations } from '../../hooks/useConversations'
import { useCurrentUser } from '../../hooks/useAuth'
import { Spinner } from '../ui/Spinner'

export function AppLayout() {
  const navigate = useNavigate()
  const { isLoading } = useCurrentUser()
  const { isLoading: conversationsLoading } = useConversations()
  useSocket()

  const handleNewChat = () => {
    navigate('/chat')
  }

  if (isLoading || conversationsLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-(--color-bg)">
      <Sidebar onNewChat={handleNewChat} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
