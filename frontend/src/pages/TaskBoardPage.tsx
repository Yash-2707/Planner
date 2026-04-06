import { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Command,
  LayoutGrid
} from 'lucide-react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { useTasks, useCreateTask, useMoveTask, useUpdateTask, useDeleteTask, useReorderTasks } from '@/hooks/useTasks';
import KanbanColumn from '@/components/tasks/KanbanColumn';
import TaskForm from '@/components/tasks/TaskForm';
import { Task, TaskStatus, Priority } from '@/types';

const TaskBoardPage = () => {
  const [activeFilters, setActiveFilters] = useState<{
    priority: Priority | 'all';
    search: string;
  }>({
    priority: 'all',
    search: '',
  });

  const { data: tasks = [], isLoading } = useTasks();
  const createMutation = useCreateTask();
  const moveMutation = useMoveTask();
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();
  const reorderMutation = useReorderTasks();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>('todo');

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesPriority = activeFilters.priority === 'all' || task.priority === activeFilters.priority;
      const matchesSearch = task.title.toLowerCase().includes(activeFilters.search.toLowerCase()) ||
                            task.description?.toLowerCase().includes(activeFilters.search.toLowerCase());
      return matchesPriority && matchesSearch;
    });
  }, [tasks, activeFilters]);

  const tasksByStatus = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      backlog: [],
      todo: [],
      inprogress: [],
      review: [],
      done: [],
    };
    // Sort logic already handled by backend 'order' field, we just group
    filteredTasks.forEach(task => map[task.status].push(task));
    return map;
  }, [filteredTasks]);

  const onDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const taskId = parseInt(draggableId);
    const newStatus = destination.droppableId as TaskStatus;

    if (source.droppableId !== destination.droppableId) {
      // Cross-column move
      moveMutation.mutate({ id: taskId, status: newStatus });
    } else {
      // Local reorder
      const columnTasks = tasksByStatus[newStatus];
      const reorderedIds = Array.from(columnTasks.map(t => t.id));
      const [removed] = reorderedIds.splice(source.index, 1);
      reorderedIds.splice(destination.index, 0, removed);
      
      reorderMutation.mutate({ status: newStatus, orderedIds: reorderedIds });
    }
  };

  const handleCreateTask = (values: any) => {
    if (editingTask) {
      updateMutation.mutate({ id: editingTask.id, ...values });
    } else {
      createMutation.mutate(values);
    }
    setIsFormOpen(false);
    setEditingTask(null);
  };

  const handleAddNewTask = (status: TaskStatus) => {
    setDefaultStatus(status);
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  return (
    <div className="h-full flex flex-col space-y-12 animate-in fade-in duration-700 overflow-hidden pb-12">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 shrink-0">
        <div className="flex items-center gap-6">
           <div className="p-3 bg-slate-900 rounded-2xl shadow-xl shadow-slate-950/20">
              <LayoutGrid className="w-6 h-6 text-white" />
           </div>
           <div>
              <h2 className="text-4xl font-black text-slate-950 tracking-tightest leading-none">Task Board</h2>
              <p className="text-[10px] font-black text-slate-400 mt-2 uppercase tracking-[0.2em]">{tasks.length} Operational Units Synchronized</p>
           </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm overflow-hidden group">
             <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-600 transition-colors" />
                <input 
                  placeholder="Query Task Board..."
                  value={activeFilters.search}
                  onChange={(e) => setActiveFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="bg-transparent py-3 pl-12 pr-6 text-xs font-black uppercase tracking-widest outline-none w-48 placeholder:text-slate-200"
                />
             </div>
          </div>

          <div className="flex bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm text-[9px] font-black uppercase tracking-widest text-slate-400">
             <div className="flex items-center gap-2 px-4 py-2 text-slate-900 border-r border-slate-100 mr-2">
                <Filter className="w-3.5 h-3.5" />
                <span>Priority Alpha</span>
             </div>
             <div className="flex gap-1 pr-2">
               {(['all', 'high', 'medium', 'low'] as const).map(p => (
                  <button 
                    key={p}
                    onClick={() => setActiveFilters(prev => ({ ...prev, priority: p }))}
                    className={`px-4 py-2 rounded-xl transition-all ${activeFilters.priority === p ? 'bg-slate-950 text-white shadow-xl shadow-slate-900/20' : 'hover:text-slate-900 hover:bg-slate-50'}`}
                  >
                    {p}
                  </button>
               ))}
             </div>
          </div>

          <button 
            onClick={() => handleAddNewTask('todo')}
            className="flex items-center gap-3 bg-blue-600 text-white px-8 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:bg-blue-700 transition-all shadow-2xl shadow-blue-900/20 active:scale-95 group"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" />
            <span>Formulate Task</span>
          </button>
        </div>
      </header>

      {/* Kanban Grid */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 min-h-0 overflow-x-auto custom-scrollbar">
          {isLoading ? (
             <div className="flex flex-col items-center justify-center h-full py-20 space-y-4 opacity-50">
               <div className="w-12 h-12 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin" />
               <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Assembling Unit Matrix...</p>
             </div>
          ) : (
            <div className="flex gap-8 h-full min-w-max px-2">
              <KanbanColumn 
                status="backlog" label="Strategic Backlog" color="bg-slate-400"
                tasks={tasksByStatus.backlog}
                onAddTask={handleAddNewTask}
                onMoveTask={(id, status) => moveMutation.mutate({ id, status })}
                onDeleteTask={(id) => deleteMutation.mutate(id)}
                onEditTask={handleEditTask}
              />
              <KanbanColumn 
                status="todo" label="Ready for Ops" color="bg-blue-500"
                tasks={tasksByStatus.todo}
                onAddTask={handleAddNewTask}
                onMoveTask={(id, status) => moveMutation.mutate({ id, status })}
                onDeleteTask={(id) => deleteMutation.mutate(id)}
                onEditTask={handleEditTask}
              />
              <KanbanColumn 
                status="inprogress" label="Active Engagement" color="bg-amber-500"
                tasks={tasksByStatus.inprogress}
                onAddTask={handleAddNewTask}
                onMoveTask={(id, status) => moveMutation.mutate({ id, status })}
                onDeleteTask={(id) => deleteMutation.mutate(id)}
                onEditTask={handleEditTask}
              />
              <KanbanColumn 
                status="review" label="Verification" color="bg-purple-600"
                tasks={tasksByStatus.review}
                onAddTask={handleAddNewTask}
                onMoveTask={(id, status) => moveMutation.mutate({ id, status })}
                onDeleteTask={(id) => deleteMutation.mutate(id)}
                onEditTask={handleEditTask}
              />
              <KanbanColumn 
                status="done" label="Secured" color="bg-emerald-500"
                tasks={tasksByStatus.done}
                onAddTask={handleAddNewTask}
                onMoveTask={(id, status) => moveMutation.mutate({ id, status })}
                onDeleteTask={(id) => deleteMutation.mutate(id)}
                onEditTask={handleEditTask}
              />
            </div>
          )}
        </div>
      </DragDropContext>

      <TaskForm
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setEditingTask(null); }}
        onSubmit={handleCreateTask}
        isLoading={createMutation.isPending || updateMutation.isPending}
        initialData={editingTask}
        defaultStatus={defaultStatus}
      />
    </div>
  );
};

export default TaskBoardPage;
