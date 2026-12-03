import React from 'react';
import { Inbox } from 'lucide-react';

const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No records found',
  keyField = 'id',
  onRowClick,
}) => {
  if (loading) {
    return (
      <div className="w-full bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-6 space-y-4 animate-pulse">
        <div className="h-10 bg-slate-100 rounded-xl w-full" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 bg-slate-50 rounded-xl w-full flex items-center px-4 space-x-4">
            <div className="w-8 h-8 rounded-full bg-slate-200" />
            <div className="h-4 bg-slate-200 rounded w-1/4" />
            <div className="h-4 bg-slate-200 rounded w-1/3" />
            <div className="h-4 bg-slate-200 rounded w-1/6" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-100">
              {columns.map((col, idx) => (
                <th
                  key={col.header || idx}
                  className={`px-5 py-3.5 text-xs font-semibold tracking-wider text-slate-500 uppercase ${
                    col.className || ''
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {data && data.length > 0 ? (
              data.map((row, rowIdx) => (
                <tr
                  key={row[keyField] ?? rowIdx}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={`transition-colors duration-150 ${
                    onRowClick ? 'cursor-pointer hover:bg-indigo-50/40' : 'hover:bg-slate-50/60'
                  }`}
                >
                  {columns.map((col, colIdx) => {
                    const value = col.accessor ? row[col.accessor] : undefined;
                    return (
                      <td
                        key={colIdx}
                        className={`px-5 py-4 text-slate-700 whitespace-nowrap ${
                          col.className || ''
                        }`}
                      >
                        {col.render ? col.render(row, rowIdx) : value ?? '-'}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Inbox className="w-10 h-10 text-slate-300 stroke-1" />
                    <p className="text-sm font-medium">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
