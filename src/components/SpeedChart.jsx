import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function SpeedChart({ data }) {
  return (
    <div className="bg-[var(--color-card)] rounded-xl p-6 shadow-sm border border-[var(--color-card-border)] h-full flex flex-col">
      <h3 className="text-xl font-bold mb-4 flex items-center text-black dark:text-white">
        ISS Speed Trend
      </h3>
      {data.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
          Waiting for speed data...
        </div>
      ) : (
        <div className="flex-1 w-full min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSpeed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#e5e7eb" strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="time" tick={{ fill: '#6b7280', fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis domain={['auto', 'auto']} tick={{ fill: '#6b7280', fontSize: 12 }} tickLine={false} axisLine={false} width={45} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-card-border)', borderRadius: '8px', color: 'var(--text-color)', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
              />
              <Area 
                type="monotone" 
                dataKey="speed" 
                stroke="#ef4444" 
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorSpeed)"
                activeDot={{ r: 6, fill: '#ef4444', stroke: '#fff', strokeWidth: 2 }} 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
