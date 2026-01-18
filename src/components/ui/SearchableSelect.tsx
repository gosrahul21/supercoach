import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check, User as UserIcon, BookOpen } from 'lucide-react';

interface Option {
  id: string;
  title: string;
  subtitle?: string;
  detail?: string;
  image?: string; // URL or null
  type?: 'user' | 'course'; // To determine fallback icon
}

interface SearchableSelectProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}

export const SearchableSelect = ({ options, value, onChange, placeholder, label }: SearchableSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  // Filter Logic (Search by Title, Subtitle, or Detail)
  const filteredOptions = options.filter(opt => 
    opt.title.toLowerCase().includes(search.toLowerCase()) ||
    opt.subtitle?.toLowerCase().includes(search.toLowerCase()) ||
    opt.detail?.toLowerCase().includes(search.toLowerCase())
  );

  const selectedOption = options.find(o => o.id === value);

  return (
    <div className="relative" ref={wrapperRef}>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      
      {/* Trigger Button (The "Input" lookalike) */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full p-3 border rounded-xl flex items-center justify-between cursor-pointer bg-white transition-all ${
          isOpen ? 'ring-2 ring-indigo-500 border-indigo-500' : 'border-gray-200 hover:border-gray-300'
        }`}
      >
        {selectedOption ? (
          <div className="flex items-center gap-3">
            {/* Avatar Display */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold overflow-hidden shrink-0 ${selectedOption.type === 'user' ? 'bg-indigo-500' : 'bg-orange-500'}`}>
              {selectedOption.image ? (
                <img src={selectedOption.image} alt="" className="w-full h-full object-cover" />
              ) : (
                selectedOption.type === 'user' ? <UserIcon size={14} /> : <BookOpen size={14} />
              )}
            </div>
            <div className="flex flex-col text-left">
              <span className="text-sm font-semibold text-gray-900 leading-tight">{selectedOption.title}</span>
              <span className="text-xs text-gray-500">{selectedOption.subtitle}</span>
            </div>
          </div>
        ) : (
          <span className="text-gray-400 text-sm">{placeholder}</span>
        )}
        <ChevronDown size={18} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-100 rounded-xl shadow-xl max-h-80 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
          
          {/* Search Input */}
          <div className="p-3 border-b border-gray-100 bg-gray-50 sticky top-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                autoFocus
                className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                placeholder="Search name, phone, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* List Options */}
          <div className="overflow-y-auto flex-1 p-1">
            {filteredOptions.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">No results found.</div>
            ) : (
              filteredOptions.map((opt) => (
                <div 
                  key={opt.id}
                  onClick={() => {
                    onChange(opt.id);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                    value === opt.id ? 'bg-indigo-50' : 'hover:bg-gray-50'
                  }`}
                >
                  {/* Avatar */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shrink-0 ${opt.type === 'user' ? 'bg-indigo-100 text-indigo-600' : 'bg-orange-100 text-orange-600'}`}>
                    {opt.image ? (
                      <img src={opt.image} alt="" className="w-full h-full object-cover rounded-full" />
                    ) : (
                      // Show Initials
                      <span className="text-sm">{opt.title.substring(0,2).toUpperCase()}</span>
                    )}
                  </div>
                  
                  {/* Text Details */}
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                       <h4 className="text-sm font-semibold text-gray-900">{opt.title}</h4>
                       {value === opt.id && <Check size={16} className="text-indigo-600" />}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                      <span>{opt.subtitle}</span>
                      {opt.detail && (
                        <>
                          <span className="w-1 h-1 bg-gray-300 rounded-full" />
                          <span>{opt.detail}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};