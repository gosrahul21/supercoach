import { Clock } from 'lucide-react';
import { Batch } from '../types';

const BatchTimingDisplay = ({ timing }: { timing: Batch['timing'] }) => {
  // Sort days in order
  const sorter = { "Monday": 1, "Tuesday": 2, "Wednesday": 3, "Thursday": 4, "Friday": 5, "Saturday": 6, "Sunday": 7 };
  const sortedDays = Object.keys(timing).sort((a, b) => (sorter[a as keyof typeof sorter] || 0) - (sorter[b as keyof typeof sorter] || 0));

  return (
    <div className="flex flex-wrap gap-2">
      {sortedDays.map((day) => (
        <div key={day} className="flex flex-col bg-gray-50 border border-gray-200 rounded p-2 min-w-[100px]">
          <span className="text-xs font-bold text-gray-500 uppercase mb-1">{day.slice(0, 3)}</span>
          <div className="flex items-center gap-1 text-sm font-medium text-indigo-700">
            <Clock size={12} />
            {timing[day].startTime}
          </div>
        </div>
      ))}
    </div>
  );
};

export default BatchTimingDisplay;