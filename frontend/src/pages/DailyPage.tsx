import { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon,
  Zap,
  Inbox,
  History,
  RotateCw
} from 'lucide-react';
import { format, addDays, subDays, parseISO, isSameDay } from 'date-fns';
import { useUIStore } from '@/store/uiStore';
import { 
  usePlans, 
  useTogglePlanItem, 
  useConvertPlanItem, 
  useCreatePlanItem,
  useUpdatePlanItem,
  useDeletePlanItem,
  useBig3,
  useUpdateBig3,
  useRollover
} from '@/hooks/usePlans';
import { useInbox } from '@/hooks/useInbox';
import TimeBlock from '@/components/plans/TimeBlock';
import PlanItemForm from '@/components/plans/PlanItemForm';
import Big3Section from '@/components/plans/Big3Section';
import { DailyPlanItem } from '@/types';

const DailyPage = () => {
  const { selectedDate, setSelectedDate } = useUIStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DailyPlanItem | null>(null);

  const { data: items = [], isLoading } = usePlans(selectedDate);
  const { data: big3 } = useBig3(selectedDate);
  const { data: inboxItems = [] } = useInbox(false);

  const toggleMutation = useTogglePlanItem(selectedDate);
  const convertMutation = useConvertPlanItem(selectedDate);
  const createMutation = useCreatePlanItem();
  const updateMutation = useUpdatePlanItem(selectedDate);
  const deleteMutation = useDeletePlanItem(selectedDate);
  const updateBig3Mutation = useUpdateBig3(selectedDate);
  const rolloverMutation = useRollover(selectedDate);

  const incompleteCount = useMemo(() => items.filter(i => !i.is_done).length, [items]);

  // Group items by time
  const sections = useMemo(() => {
    const morning: any[] = [];
    const afternoon: any[] = [];
    const evening: any[] = [];

    items.forEach((item) => {
      const time = item.scheduled_time;
      if (!time) {
        morning.push(item);
      } else {
        const hour = parseInt(time.split(':')[0]);
        if (hour < 12) morning.push(item);
        else if (hour < 17) afternoon.push(item);
        else evening.push(item);
      }
    });

    return { morning, afternoon, evening };
  }, [items]);

  const handlePrevDay = () => {
    const prev = subDays(parseISO(selectedDate), 1);
    setSelectedDate(format(prev, 'yyyy-MM-dd'));
  };

  const handleNextDay = () => {
    const next = addDays(parseISO(selectedDate), 1);
    setSelectedDate(format(next, 'yyyy-MM-dd'));
  };

  const handleToday = () => {
    setSelectedDate(format(new Date(), 'yyyy-MM-dd'));
  };

  const handleEdit = (item: DailyPlanItem) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleUpdateBig3 = (slot: string, itemId: number | null) => {
    updateBig3Mutation.mutate({ [slot]: itemId });
  };

  const handleRollover = (action: 'tomorrow' | 'inbox') => {
    if (confirm(`Move ${incompleteCount} incomplete items to ${action === 'tomorrow' ? 'tomorrow' : 'inbox'}?`)) {
       rolloverMutation.mutate(action);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      {/* Inbox Notification Bar */}
      {inboxItems.length > 0 && (
        <div className="bg-blue-600 rounded-2xl p-4 flex items-center justify-between shadow-xl shadow-blue-900/20">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-white/20 rounded-lg">
                <Inbox className="w-5 h-5 text-white" />
             </div>
             <p className="text-sm font-black text-white uppercase tracking-widest">
               {inboxItems.length} Captured thoughts awaiting processing
             </p>
          </div>
          <button className="text-[10px] font-black text-blue-600 bg-white px-4 py-2 rounded-full uppercase tracking-tighter hover:bg-white/90 transition-all">
            Process Now
          </button>
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-4">
            <h2 className="text-5xl font-black text-slate-950 tracking-tightest leading-tight">
              {isSameDay(parseISO(selectedDate), new Date()) ? 'Today' : format(parseISO(selectedDate), 'EEEE')}, <span className="text-slate-400 font-serif italic font-medium">{format(parseISO(selectedDate), 'MMM d')}</span>
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleToday}
              className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md hover:bg-blue-600 hover:text-white transition-all tracking-widest mr-2"
            >
              Today
            </button>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest pt-0.5">
              {items.filter(i => i.is_done).length} of {items.length} objectives secured
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {incompleteCount > 0 && (
             <div className="flex bg-white p-1 rounded-2xl border border-slate-100 shadow-sm mr-2">
                <button 
                  onClick={() => handleRollover('tomorrow')}
                  className="px-4 py-2 hover:bg-slate-50 text-slate-400 hover:text-blue-600 rounded-xl transition-all flex items-center gap-2 text-[10px] font-black uppercase tracking-tighter"
                  title="Move incomplete to tomorrow"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Rollover</span>
                </button>
             </div>
          )}

          <div className="flex bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm">
            <button 
              onClick={handlePrevDay}
              className="p-2.5 hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={handleNextDay}
              className="p-2.5 hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <button 
            onClick={() => { setEditingItem(null); setIsFormOpen(true); }}
            className="flex items-center gap-2.5 bg-blue-600 text-white px-8 py-4 rounded-2xl font-black tracking-tight hover:bg-blue-700 transition-all shadow-2xl shadow-blue-900/10 active:scale-95 group text-sm uppercase"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
            <span>Formulate Plan</span>
          </button>
        </div>
      </header>

      {/* The Big 3 Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-900">Non-Negotiables</h3>
          <div className="h-px flex-1 bg-slate-100"></div>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Strategic Focus</span>
        </div>
        <Big3Section 
          selection={big3 || null} 
          availableItems={items} 
          onUpdate={handleUpdateBig3} 
        />
      </section>

      {/* Main Content */}
      <div className="space-y-12">
        {isLoading ? (
           <div className="flex flex-col items-center justify-center py-20 space-y-4 opacity-50">
             <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
             <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Synchronizing schedule...</p>
           </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-6 text-center">
             <div className="w-24 h-24 bg-slate-50 rounded-[40px] flex items-center justify-center border border-slate-100">
                <CalendarIcon className="w-10 h-10 text-slate-200" />
             </div>
             <div>
               <h3 className="text-xl font-black text-slate-900 tracking-tight mb-2 uppercase">Empty Agenda</h3>
               <p className="text-slate-400 font-bold max-w-xs mx-auto leading-relaxed">
                 Your schedule for this day is clear. Use the button above to add your first plan.
               </p>
             </div>
          </div>
        ) : (
          <div className="space-y-12 pb-20">
            <TimeBlock 
              label="Morning" 
              items={sections.morning} 
              onToggle={(id) => toggleMutation.mutate(id)} 
              onConvert={(id) => convertMutation.mutate(id)}
              onEdit={handleEdit}
              onDelete={(id) => deleteMutation.mutate(id)}
            />
            <TimeBlock 
              label="Afternoon" 
              items={sections.afternoon} 
              onToggle={(id) => toggleMutation.mutate(id)} 
              onConvert={(id) => convertMutation.mutate(id)}
              onEdit={handleEdit}
              onDelete={(id) => deleteMutation.mutate(id)}
            />
            <TimeBlock 
              label="Evening" 
              items={sections.evening} 
              onToggle={(id) => toggleMutation.mutate(id)} 
              onConvert={(id) => convertMutation.mutate(id)}
              onEdit={handleEdit}
              onDelete={(id) => deleteMutation.mutate(id)}
            />

            {/* Optimization Recommendation Section */}
            <div className="mt-12 p-8 md:p-10 border-2 border-dashed border-slate-100 rounded-executive-lg bg-slate-50/30 flex flex-col items-center text-center space-y-5 animate-in slide-in-from-bottom-4 duration-1000 delay-500">
              <div className="p-4 bg-white rounded-executive-sm shadow-xl shadow-blue-950/5 border border-slate-50">
                <RotateCw className="w-6 h-6 text-blue-600" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-serif italic text-slate-800">Cascade Integrity?</h3>
                <p className="text-sm text-slate-500 max-w-sm font-bold leading-relaxed">
                  ProPlanner suggests processing your inbox items before finalising your agenda to ensure total alignment with monthly objectives.
                </p>
              </div>
              <button 
                onClick={() => setSelectedDate(format(addDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))}
                className="text-[10px] font-black uppercase text-blue-600 hover:text-blue-700 tracking-[0.2em] transition-all border-b-2 border-blue-100 pb-1"
              >
                Scan Tomorrow
              </button>
            </div>
          </div>
        )}
      </div>

      <PlanItemForm
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setEditingItem(null); }}
        onSubmit={(values) => {
          if (editingItem) {
            updateMutation.mutate({ id: editingItem.id, ...values });
          } else {
            createMutation.mutate({ ...values, date: selectedDate });
          }
        }}
        isLoading={createMutation.isPending || updateMutation.isPending}
        initialData={editingItem}
      />
    </div>
  );
};

export default DailyPage;
