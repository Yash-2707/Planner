import React, { useState } from 'react';
import { 
  Inbox, 
  Trash2, 
  Plus, 
  ArrowRight, 
  Calendar, 
  CheckSquare, 
  Clock,
  Sparkles,
  Command
} from 'lucide-react';
import { useInbox, useCreateInboxItem, useConvertInboxToDaily, useConvertInboxToTask, useDeleteInboxItem } from '@/hooks/useInbox';
import { useUIStore } from '@/store/uiStore';
import { format } from 'date-fns';

const InboxPage = () => {
  const { selectedDate } = useUIStore();
  const { data: items = [], isLoading } = useInbox(false);
  const createMutation = useCreateInboxItem();
  const toDailyMutation = useConvertInboxToDaily();
  const toTaskMutation = useConvertInboxToTask();
  const deleteMutation = useDeleteInboxItem();

  const [newItemTitle, setNewItemTitle] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;
    createMutation.mutate({ title: newItemTitle, source: 'api' });
    setNewItemTitle('');
  };

  const handleToDaily = (id: number) => {
    toDailyMutation.mutate({ id, date: selectedDate });
  };

  const handleToTask = (id: number) => {
    toTaskMutation.mutate({ id, status: 'todo' });
  };

  if (isLoading) {
     return (
       <div className="flex flex-col items-center justify-center py-40 opacity-50">
         <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mb-4" />
         <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Synchronizing Inbox...</p>
       </div>
     );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full text-[10px] font-black text-blue-600 uppercase tracking-widest border border-blue-100">
            <Command className="w-3 h-3" />
            <span>Executive Input</span>
          </div>
          <h1 className="text-5xl font-black text-slate-950 tracking-tightest leading-tight">
            The <span className="text-blue-600">Inbox</span>
          </h1>
          <p className="text-slate-400 font-bold max-w-md uppercase tracking-tight text-xs leading-relaxed">
            Raw thought capture station. Process items to the daily agenda or long-term task board.
          </p>
        </div>

        <div className="bg-slate-50/50 p-6 rounded-[32px] border border-slate-100 flex items-center gap-6">
           <div className="text-center">
              <p className="text-3xl font-black text-slate-900 leading-none">{items.length}</p>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-2">Unprocessed</p>
           </div>
           <div className="w-px h-10 bg-slate-200" />
           <div className="text-center">
              <p className="text-3xl font-black text-blue-600 leading-none">{format(new Date(), 'HH:mm')}</p>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-2">Local Time</p>
           </div>
        </div>
      </header>

      {/* Input Section */}
      <section>
        <form onSubmit={handleCreate} className="relative group">
           <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
              <Plus className={`w-5 h-5 transition-colors ${newItemTitle ? 'text-blue-600' : 'text-slate-300'}`} />
           </div>
           <input 
             value={newItemTitle}
             onChange={(e) => setNewItemTitle(e.target.value)}
             placeholder="Capture raw thought (Press Enter to log)..."
             className="w-full bg-slate-50 border-2 border-slate-100 rounded-[32px] py-6 pl-16 pr-8 text-lg font-bold text-slate-900 placeholder:text-slate-200 focus:bg-white focus:border-blue-600/50 focus:ring-8 focus:ring-blue-600/5 outline-none transition-all shadow-inner"
           />
           {newItemTitle && (
              <button 
                type="submit"
                className="absolute right-3 top-3 bottom-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-blue-900/20 active:scale-95 transition-all"
              >
                Log Input
              </button>
           )}
        </form>
      </section>

      {/* Items List */}
      <section className="space-y-4">
        {items.length === 0 ? (
          <div className="py-32 flex flex-col items-center justify-center text-center space-y-6">
             <div className="w-20 h-20 bg-slate-50 rounded-[30px] flex items-center justify-center border border-slate-100">
                <Sparkles className="w-8 h-8 text-slate-200" />
             </div>
             <div>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">System Clear</h3>
                <p className="text-sm font-bold text-slate-300 max-w-xs mx-auto mt-2">All captured thoughts have been processed into strategic actions.</p>
             </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {items.map((item) => (
              <div 
                key={item.id}
                className="group bg-white border border-slate-100 p-6 rounded-[32px] flex items-center justify-between hover:shadow-2xl hover:shadow-slate-900/5 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-center gap-6 flex-1 min-w-0">
                   <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-200 group-hover:bg-blue-50 group-hover:text-blue-400 transition-colors shrink-0">
                      <Clock className="w-6 h-6" />
                   </div>
                   <div className="min-w-0">
                      <h4 className="text-xl font-black text-slate-900 tracking-tight truncate leading-none mb-2">{item.title}</h4>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        Logged {format(new Date(item.created_at), 'MMM d, HH:mm')} • Source: {item.source}
                      </p>
                   </div>
                </div>

                <div className="flex items-center gap-3">
                   <button 
                     onClick={() => handleToDaily(item.id)}
                     className="flex items-center gap-2 px-5 py-3 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-blue-950/5 shadow-lg active:scale-95"
                   >
                     <Calendar className="w-4 h-4" />
                     <span>To Daily</span>
                   </button>
                   <button 
                     onClick={() => handleToTask(item.id)}
                     className="flex items-center gap-2 px-5 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-950/20 active:scale-95"
                   >
                     <CheckSquare className="w-4 h-4" />
                     <span>To Tasks</span>
                   </button>
                   <button 
                     onClick={() => deleteMutation.mutate(item.id)}
                     className="p-3 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                   >
                     <Trash2 className="w-5 h-5" />
                   </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default InboxPage;
