import { useState } from 'react';
import { X, Mail, MessageSquare, Phone, MessageCircle, Save } from 'lucide-react';

interface NotificationSettingsProps {
  onClose: () => void;
}

export const NotificationSettingsModal = ({ onClose }: NotificationSettingsProps) => {
  // Mock initial state - in real app, fetch from DB
  const [settings, setSettings] = useState({
    email: { enabled: true, template: "Dear {student}, your fee of ${amount} is due on {date}. Please pay to avoid late fees." },
    sms: { enabled: true, template: "Alert: Fee due ${amount} for {student}. Pay by {date}." },
    whatsapp: { enabled: false, template: "Hi {student}, friendly reminder to clear your dues of ${amount} by {date}." },
    call: { enabled: false, script: "Hello, this is a call from CoachSync regarding fee dues for {student}..." }
  });

  const [activeTab, setActiveTab] = useState<'email' | 'sms' | 'whatsapp' | 'call'>('email');

  const handleToggle = (channel: keyof typeof settings) => {
    setSettings(prev => ({
      ...prev,
      [channel]: { ...prev[channel], enabled: !prev[channel].enabled }
    }));
  };

  const handleTemplateChange = (channel: keyof typeof settings, val: string) => {
    setSettings(prev => ({
      ...prev,
      [channel]: { ...prev[channel], template: val, script: val } // simpler logic for demo
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Notification Configuration</h3>
            <p className="text-xs text-gray-500">Manage automated fee reminders.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors"><X size={20}/></button>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* Sidebar Tabs */}
          <div className="w-48 bg-gray-50 border-r border-gray-100 p-4 space-y-2">
            {[
              { id: 'email', label: 'Email', icon: Mail },
              { id: 'sms', label: 'SMS', icon: MessageSquare },
              { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
              { id: 'call', label: 'Voice Call', icon: Phone },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                  activeTab === item.id 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                    : 'text-gray-600 hover:bg-white hover:shadow-sm'
                }`}
              >
                <item.icon size={16} />
                {item.label}
                {/* Status Dot */}
                <span className={`ml-auto w-2 h-2 rounded-full ${settings[item.id as keyof typeof settings].enabled ? 'bg-green-400' : 'bg-gray-300'}`}></span>
              </button>
            ))}
          </div>

          {/* Main Config Area */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
               <h4 className="text-lg font-bold capitalize flex items-center gap-2">
                 {activeTab === 'call' ? 'Outbound Call Script' : `${activeTab} Template`}
               </h4>
               
               {/* Toggle Switch */}
               <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer"
                    checked={settings[activeTab].enabled}
                    onChange={() => handleToggle(activeTab)}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  <span className="ml-3 text-sm font-medium text-gray-700">{settings[activeTab].enabled ? 'Enabled' : 'Disabled'}</span>
                </label>
            </div>

            <div className="space-y-4">
               <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Message Content</label>
                  <textarea 
                    className="w-full h-40 p-4 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none bg-gray-50"
                    // @ts-ignore
                    value={activeTab === 'call' ? settings.call.script : settings[activeTab].template}
                    onChange={(e) => handleTemplateChange(activeTab, e.target.value)}
                    disabled={!settings[activeTab].enabled}
                  />
                  <p className="text-xs text-gray-400 mt-2">
                    Variables available: <span className="font-mono bg-gray-100 px-1 rounded">{`{student}`}</span>, <span className="font-mono bg-gray-100 px-1 rounded">{`{amount}`}</span>, <span className="font-mono bg-gray-100 px-1 rounded">{`{date}`}</span>
                  </p>
               </div>

               {activeTab === 'call' && (
                 <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 flex gap-3 text-orange-700 text-sm">
                   <Phone size={20} className="shrink-0" />
                   <p>Voice calls use an automated Text-to-Speech engine. Ensure the script is clear and concise.</p>
                 </div>
               )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 flex justify-end">
           <button onClick={onClose} className="px-6 py-2.5 bg-gray-900 text-white font-bold rounded-xl flex items-center gap-2 hover:bg-black transition-colors">
             <Save size={16} /> Save Settings
           </button>
        </div>
      </div>
    </div>
  );
};