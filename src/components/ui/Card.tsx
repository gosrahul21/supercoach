export const Card = ({ children, className = "", onClick }: any) => (
    <div 
      onClick={onClick}
      className={`bg-surface p-4 rounded-xl shadow-sm border border-slate-100 active:scale-[0.98] transition-transform ${className}`}
    >
      {children}
    </div>
  );