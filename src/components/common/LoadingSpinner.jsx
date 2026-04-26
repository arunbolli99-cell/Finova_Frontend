/**
 * src/components/common/LoadingSpinner.jsx
 */
export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="w-6 h-6 border-2 border-accent-blue/30 border-t-accent-blue rounded-full animate-[spin_0.8s_linear_infinite]" />
      <p className="text-sm font-medium text-text-muted">{text}</p>
    </div>
  )
}
