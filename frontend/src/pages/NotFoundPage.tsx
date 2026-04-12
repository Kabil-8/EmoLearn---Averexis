import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-base">
      <div className="text-center animate-fade-in">
        <div className="font-display font-bold text-9xl text-white/5 select-none mb-4">404</div>
        <h1 className="font-display font-bold text-3xl text-white mb-3">Page Not Found</h1>
        <p className="text-white/50 font-body mb-8">The page you're looking for doesn't exist or was moved.</p>
        <Link to="/dashboard" className="btn-primary">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
