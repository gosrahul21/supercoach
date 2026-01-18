import React, { useState, useEffect, useRef } from 'react';

import { Send, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const StudentChat = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [myBatches, setMyBatches] = useState<any[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState('');
  const [userName, setUserName] = useState('');
  
  const bottomRef = useRef<HTMLDivElement>(null);

  // 1. Initialize: Get User & their Batches
  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      // Get Profile Name
      const { data: profile } = await supabase.from('students').select('name').eq('id', user.id).single();
      setUserName(profile?.name || 'Student');

      // Get Enrolled Batches
      const { data: enrollments } = await supabase
        .from('courseEnrollment')
        .select('batch:batchId(id, batchId, course:courseId(name))')
        .eq('userId', user.id)
        .eq('status', 'Active');
      
      const batches = enrollments?.map((e: any) => e.batch) || [];
      setMyBatches(batches);
      if (batches.length > 0) setSelectedBatchId(batches[0].id);
      
      setLoading(false);
    };
    init();
  }, []);

  // 2. Fetch Messages & Subscribe to Real-time Updates
  useEffect(() => {
    if (!selectedBatchId) return;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('batchId', selectedBatchId)
        .order('created_at', { ascending: true })
        .limit(50); // Pagination in real app
      setMessages(data || []);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    };

    fetchMessages();

    // Real-time Subscription (Magic of Supabase)
    const channel = supabase
      .channel('public:chat_messages')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'chat_messages', 
        filter: `batchId=eq.${selectedBatchId}` 
      }, (payload) => {
        setMessages(prev => [...prev, payload.new]);
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selectedBatchId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const msg = newMessage.trim();
    setNewMessage(''); // Optimistic UI update

    await supabase.from('chat_messages').insert({
      batchId: selectedBatchId,
      userId: userId,
      senderName: userName,
      message: msg
    });
  };

  if (loading) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      
      {/* Header: Batch Selector */}
      <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
        <h2 className="font-bold text-gray-800">Batch Discussion</h2>
        <select 
          className="p-2 text-sm border rounded-lg bg-white outline-none focus:border-indigo-500"
          value={selectedBatchId}
          onChange={e => setSelectedBatchId(e.target.value)}
        >
          {myBatches.map(b => (
            <option key={b.id} value={b.id}>{b.course.name} ({b.batchId})</option>
          ))}
        </select>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-10 text-sm">No messages yet. Say hello! 👋</div>
        )}
        {messages.map((msg) => {
          const isMe = msg.userId === userId;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm shadow-sm ${
                isMe ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'
              }`}>
                {!isMe && <div className="text-[10px] font-bold text-gray-500 mb-0.5">{msg.senderName}</div>}
                {msg.message}
                <div className={`text-[10px] text-right mt-1 opacity-70`}>
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' })}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="p-3 border-t border-gray-100 bg-gray-50 flex gap-2">
        <input 
          className="flex-1 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
          placeholder="Type a message..."
          value={newMessage}
          onChange={e => setNewMessage(e.target.value)}
        />
        <button type="submit" className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200">
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};