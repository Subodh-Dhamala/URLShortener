export default function DashboardSkeleton() {
  return (
    <div className="flex flex-col items-center gap-8 p-6 animate-pulse">
    
      <div className="h-9 w-44 rounded bg-gray-200" />

      <div className="w-full max-w-4xl overflow-hidden rounded-xl border border-gray-200 shadow-md">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              {Array.from({ length: 5 }).map((_, i) => (
                <th key={i} className="p-3">
                  <div className="h-5 w-20 rounded bg-gray-200" />
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {Array.from({ length: 5 }).map((_, row) => (
              <tr key={row} className="border-t">
                <td className="p-3">
                  <div className="h-5 w-24 rounded bg-gray-200" />
                </td>

                <td className="p-3">
                  <div className="h-5 w-full rounded bg-gray-200" />
                </td>

                <td className="p-3">
                  <div className="h-5 w-20 rounded bg-gray-200" />
                </td>

                <td className="p-3">
                  <div className="h-5 w-10 rounded-full bg-gray-200" />
                </td>

                <td className="p-3">
                  <div className="h-5 w-36 rounded bg-gray-200" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

  
      <div className="h-5 w-28 rounded bg-gray-200" />
    </div>
  );
}