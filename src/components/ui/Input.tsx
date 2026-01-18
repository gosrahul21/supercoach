export const Input = ({ label, ...props }: any) => (
    <div className="flex flex-col space-y-1 mb-4">
      {label && <label className="text-sm font-medium text-slate-600">{label}</label>}
      <input 
        className="p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 text-slate-900"
        {...props} 
      />
    </div>
  );