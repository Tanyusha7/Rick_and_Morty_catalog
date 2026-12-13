export function Loader() {
  return (
    <div role="status" className="flex flex-col items-center gap-4 py-24 text-gray-600 dark:text-gray-400">
      <div
        aria-hidden="true"
        className="h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-green-500 dark:border-gray-700 dark:border-t-green-500"
      />
      <span>Loading…</span>
    </div>
  )
}
