import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export default function NotFound() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-(--color-primary)">404</h1>
        <p className="mt-4 text-lg text-(--color-text-secondary)">
          Page not found
        </p>
        <Link to="/dashboard">
          <Button className="mt-6">Go to Dashboard</Button>
        </Link>
      </div>
    </div>
  )
}
