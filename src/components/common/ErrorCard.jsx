/**
 * src/components/common/ErrorCard.jsx
 */
import { AlertCircle } from 'lucide-react'

export default function ErrorCard({ message = 'Something went wrong.' }) {
  return (
    <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-5 py-4 flex items-center gap-3 shadow-sm mb-6">
      <AlertCircle size={20} className="text-red-500 flex-shrink-0" />
      <span className="text-red-500 font-medium text-[15px]">{message}</span>
    </div>
  )
}
