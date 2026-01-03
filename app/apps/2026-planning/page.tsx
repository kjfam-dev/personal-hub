'use client';

import { useState, useEffect } from 'react';
import type { Category, Goal, MonthlyTask } from '@/types/planning';
import { loadData, saveData } from './utils';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const DEFAULT_COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'
];

function getDefaultColor(index: number): string {
  return DEFAULT_COLORS[index % DEFAULT_COLORS.length];
}

export default function Planning2026Page() {
  const [viewMode, setViewMode] = useState<'category' | 'kanban' | 'goal'>('category');
  const [categories, setCategories] = useState<Category[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tasks, setTasks] = useState<MonthlyTask[]>([]);
  
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());
  const [collapsedGoals, setCollapsedGoals] = useState<Set<string>>(new Set());
  const [collapsedGoalsInGoalView, setCollapsedGoalsInGoalView] = useState<Set<string>>(new Set());
  
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState('#3b82f6');
  const [editingCategoryColor, setEditingCategoryColor] = useState('');
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalCategoryId, setNewGoalCategoryId] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskGoalId, setNewTaskGoalId] = useState('');
  const [newTaskCategoryId, setNewTaskCategoryId] = useState('');
  const [newTaskMonth, setNewTaskMonth] = useState(1);
  
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddGoal, setShowAddGoal] = useState<string | null>(null);
  const [showAddTask, setShowAddTask] = useState<string | null>(null);
  const [showQuickAddTask, setShowQuickAddTask] = useState<number | null>(null);

  useEffect(() => {
    const data = loadData();
    // Migrate existing categories without colors
    const migratedCategories = data.categories.map((cat, idx) => ({
      ...cat,
      color: cat.color || getDefaultColor(idx),
    }));
    setCategories(migratedCategories);
    setGoals(data.goals);
    setTasks(data.tasks);
  }, []);

  const saveAllData = () => {
    saveData({ categories, goals, tasks });
  };

  const toggleCategory = (id: string) => {
    const newSet = new Set(collapsedCategories);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setCollapsedCategories(newSet);
  };

  const toggleGoal = (id: string) => {
    const newSet = new Set(collapsedGoals);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setCollapsedGoals(newSet);
  };

  // Category CRUD
  const addCategory = () => {
    if (!newCategoryName.trim()) return;
    
    const newCategory: Category = {
      id: crypto.randomUUID(),
      name: newCategoryName.trim(),
      color: newCategoryColor,
    };
    
    setCategories([...categories, newCategory]);
    setNewCategoryName('');
    setNewCategoryColor('#3b82f6');
    setShowAddCategory(false);
    setTimeout(saveAllData, 0);
  };

  const updateCategory = (id: string, name: string, color?: string, exitEditMode = true) => {
    setCategories(prevCategories => {
      const category = prevCategories.find(cat => cat.id === id);
      if (!category) return prevCategories;
      
      // Use existing name if name is empty (for color-only updates)
      const finalName = name.trim() || category.name;
      
      const updatedCategories = prevCategories.map(cat => 
        cat.id === id ? { ...cat, name: finalName, color: color !== undefined ? color : cat.color } : cat
      );
      
      // Save with updated data directly to avoid stale closure issue
      setTimeout(() => {
        saveData({ categories: updatedCategories, goals, tasks });
      }, 0);
      
      return updatedCategories;
    });
    
    if (exitEditMode) {
      setEditingCategoryId(null);
      setEditingCategoryColor('');
    } else if (color !== undefined) {
      setEditingCategoryColor(color);
    }
  };

  const deleteCategory = (id: string) => {
    setCategories(categories.filter(cat => cat.id !== id));
    setGoals(goals.filter(goal => goal.categoryId !== id));
    setTasks(tasks.filter(task => {
      const goal = goals.find(g => g.id === task.goalId);
      return goal?.categoryId !== id;
    }));
    setTimeout(saveAllData, 0);
  };

  // Goal CRUD
  const addGoal = (categoryId: string) => {
    if (!newGoalTitle.trim() || !newGoalCategoryId) return;
    
    const newGoal: Goal = {
      id: crypto.randomUUID(),
      title: newGoalTitle.trim(),
      categoryId: newGoalCategoryId,
    };
    
    setGoals([...goals, newGoal]);
    setNewGoalTitle('');
    setNewGoalCategoryId('');
    setShowAddGoal(null);
    setTimeout(saveAllData, 0);
  };

  const updateGoal = (id: string, title: string) => {
    if (!title.trim()) return;
    
    setGoals(goals.map(goal => 
      goal.id === id ? { ...goal, title: title.trim() } : goal
    ));
    setEditingGoalId(null);
    setTimeout(saveAllData, 0);
  };

  const deleteGoal = (id: string) => {
    setGoals(goals.filter(goal => goal.id !== id));
    setTasks(tasks.filter(task => task.goalId !== id));
    setTimeout(saveAllData, 0);
  };

  // Task CRUD
  const addTask = (goalId?: string) => {
    if (!newTaskTitle.trim() || (!newTaskGoalId && !goalId)) return;
    
    const taskGoalId = goalId || newTaskGoalId;
    const taskMonth = showQuickAddTask || newTaskMonth;
    
    const newTask: MonthlyTask = {
      id: crypto.randomUUID(),
      goalId: taskGoalId,
      month: taskMonth,
      title: newTaskTitle.trim(),
      completed: false,
    };
    
    setTasks([...tasks, newTask]);
    setNewTaskTitle('');
    setNewTaskGoalId('');
    setNewTaskCategoryId('');
    setNewTaskMonth(1);
    setShowAddTask(null);
    setShowQuickAddTask(null);
    setTimeout(saveAllData, 0);
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
    setTimeout(saveAllData, 0);
  };

  const updateTask = (id: string, updates: { title?: string; month?: number }) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, ...updates } : task
    ));
    setEditingTaskId(null);
    setTimeout(saveAllData, 0);
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
    setTimeout(saveAllData, 0);
  };

  // Kanban view helpers
  const getTasksForMonth = (month: number) => {
    return tasks.filter(t => t.month === month);
  };

  const getMonthStats = (month: number) => {
    const monthTasks = getTasksForMonth(month);
    const completed = monthTasks.filter(t => t.completed).length;
    return { total: monthTasks.length, completed };
  };

  // Goal View helpers
  const getFilteredGoals = () => {
    if (!selectedCategoryFilter) return goals;
    return goals.filter(goal => goal.categoryId === selectedCategoryFilter);
  };

  const getGoalStats = (goalId: string) => {
    const goalTasks = tasks.filter(t => t.goalId === goalId);
    const completed = goalTasks.filter(t => t.completed).length;
    return { total: goalTasks.length, completed };
  };

  const toggleGoalInGoalView = (id: string) => {
    const newSet = new Set(collapsedGoalsInGoalView);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setCollapsedGoalsInGoalView(newSet);
  };

  const exportData = () => {
    const data = { categories, goals, tasks };
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `2026-planning-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string);
        if (importedData.categories && importedData.goals && importedData.tasks) {
          setCategories(importedData.categories);
          setGoals(importedData.goals);
          setTasks(importedData.tasks);
          setTimeout(saveAllData, 0);
        } else {
          alert('Invalid backup file format');
        }
      } catch (error) {
        alert('Error reading backup file');
      }
    };
    reader.readAsText(file);
    
    // Reset input so same file can be selected again
    event.target.value = '';
  };

  const renderCategoryView = () => (
    <div className="mt-6 sm:mt-8 space-y-6 sm:space-y-8">
      {/* Add Category */}
      {!showAddCategory ? (
        <button
          onClick={() => setShowAddCategory(true)}
          className="group flex items-center gap-3 rounded-xl border-2 border-dashed border-neutral-300 bg-white px-4 sm:px-6 py-4 sm:py-4 text-sm font-medium text-neutral-700 shadow-sm hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 min-h-[48px] touch-manipulation"
        >
          <div className="rounded-full bg-blue-100 p-1.5 group-hover:bg-blue-200 transition-colors">
            <svg className="h-4 w-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          Add Category
        </button>
      ) : (
        <div className="rounded-xl bg-white p-4 sm:p-6 shadow-lg ring-1 ring-black/5">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addCategory();
                if (e.key === 'Escape') {
                  setShowAddCategory(false);
                  setNewCategoryName('');
                  setNewCategoryColor('#3b82f6');
                }
              }}
              placeholder="Enter category name..."
              className="flex-1 rounded-lg border border-neutral-200 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
              autoFocus
            />
            <button
              onClick={addCategory}
              className="rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 sm:px-6 py-3 text-sm font-medium text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 min-h-[44px] touch-manipulation"
            >
              Add
            </button>
            <button
              onClick={() => {
                setShowAddCategory(false);
                setNewCategoryName('');
                setNewCategoryColor('#3b82f6');
              }}
              className="rounded-lg border border-neutral-200 px-4 py-3 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors min-h-[44px] touch-manipulation"
            >
              Cancel
            </button>
          </div>
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <span className="text-sm font-medium text-neutral-700">Choose color:</span>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setNewCategoryColor(color)}
                  className={`h-9 w-9 sm:h-8 sm:w-8 rounded-full border-2 transition-all duration-200 hover:scale-110 touch-manipulation ${
                    newCategoryColor === color
                      ? 'scale-110 border-white ring-2 ring-offset-2 ring-blue-500 shadow-lg'
                      : 'border-neutral-200 hover:border-white hover:shadow-md'
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Categories, Goals, Tasks */}
      {categories.map((category) => {
        const categoryGoals = goals.filter(g => g.categoryId === category.id);
        const isCollapsed = collapsedCategories.has(category.id);
        
        return (
          <div 
            key={category.id} 
            className="group rounded-xl bg-white p-4 sm:p-6 shadow-lg ring-1 ring-black/5 hover:shadow-xl transition-all duration-300"
            style={{ borderLeftColor: category.color, borderLeftWidth: '4px' }}
          >
            <div className="mb-4 flex items-center gap-2">
              <button
                onClick={() => toggleCategory(category.id)}
                className="text-neutral-600 hover:text-neutral-700"
              >
                {isCollapsed ? '▶' : '▼'}
              </button>
              {editingCategoryId === category.id ? (
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      data-category-id={category.id}
                      defaultValue={category.name}
                      onBlur={(e) => {
                        const colorToUse = editingCategoryColor || category.color;
                        updateCategory(category.id, e.target.value, colorToUse);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const colorToUse = editingCategoryColor || category.color;
                          updateCategory(category.id, e.currentTarget.value, colorToUse);
                        }
                        if (e.key === 'Escape') {
                          setEditingCategoryId(null);
                          setEditingCategoryColor('');
                        }
                      }}
                      className="flex-1 rounded border px-3 py-1 text-lg font-semibold text-neutral-900"
                      autoFocus
                    />
                    <button
                      onClick={() => {
                        const input = document.querySelector(`input[data-category-id="${category.id}"]`) as HTMLInputElement;
                        const nameToUse = input?.value || category.name;
                        const colorToUse = editingCategoryColor || category.color;
                        updateCategory(category.id, nameToUse, colorToUse, true);
                      }}
                      className="rounded bg-neutral-900 px-3 py-1 text-sm text-white hover:bg-neutral-800"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setEditingCategoryId(null);
                        setEditingCategoryColor('');
                      }}
                      className="text-sm text-neutral-700 hover:text-neutral-900"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-neutral-700">Color:</span>
                    <div className="flex gap-1">
                      {DEFAULT_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault(); // Prevent input blur when clicking color
                          }}
                          onClick={() => {
                            setEditingCategoryColor(color);
                            updateCategory(category.id, '', color, false);
                          }}
                          className={`h-6 w-6 rounded border-2 transition-all ${
                            (editingCategoryColor || category.color) === color
                              ? 'scale-110 border-neutral-900 ring-2 ring-neutral-300'
                              : 'border-neutral-300 hover:scale-105'
                          }`}
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-1 items-center gap-4">
                    <div
                      className="h-5 w-5 rounded-full border-2 border-white shadow-lg"
                      style={{ backgroundColor: category.color }}
                      title={`Color: ${category.color}`}
                    />
                    <h2
                      className="cursor-pointer text-xl font-bold text-neutral-800 hover:text-neutral-700 transition-colors"
                      onClick={() => {
                        setEditingCategoryId(category.id);
                        setEditingCategoryColor(category.color);
                      }}
                    >
                      {category.name}
                    </h2>
                  </div>
                  <button
                    onClick={() => deleteCategory(category.id)}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 transition-all duration-200 opacity-0 group-hover:opacity-100"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>

            {!isCollapsed && (
              <>
                {/* Add Goal */}
                {showAddGoal === category.id ? (
                  <div className="mb-6 rounded-lg bg-gradient-to-r from-neutral-50 to-neutral-100 p-4 border border-neutral-200">
                    <div className="mb-2 flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500"></div>
                      <h4 className="text-sm font-semibold text-neutral-700">Add New Goal</h4>
                    </div>
                    <div className="flex gap-3">
                      <input
                        type="text"
                        value={newGoalTitle}
                        onChange={(e) => setNewGoalTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            setNewGoalCategoryId(category.id);
                            addGoal(category.id);
                          }
                          if (e.key === 'Escape') {
                            setShowAddGoal(null);
                            setNewGoalTitle('');
                          }
                        }}
                        placeholder="Enter goal title..."
                        className="flex-1 rounded-lg border border-neutral-200 px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-600 focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none transition-all"
                        autoFocus
                      />
                      <button
                        onClick={() => {
                          setNewGoalCategoryId(category.id);
                          addGoal(category.id);
                        }}
                        className="rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
                      >
                        ✓ Add
                      </button>
                      <button
                        onClick={() => {
                          setShowAddGoal(null);
                          setNewGoalTitle('');
                        }}
                        className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAddGoal(category.id)}
                    className="mb-6 flex items-center gap-2 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-4 py-3 text-sm font-medium text-neutral-700 hover:border-green-400 hover:bg-green-50 hover:text-green-700 transition-all duration-200"
                  >
                    <div className="rounded-full bg-green-100 p-1">
                      <svg className="h-3 w-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    Add Goal
                  </button>
                )}

                {/* Goals */}
                {categoryGoals.map((goal) => {
                  const goalTasks = tasks.filter(t => t.goalId === goal.id);
                  const isGoalCollapsed = collapsedGoals.has(goal.id);
                  
                  return (
                    <div key={goal.id} className="ml-6 mb-4 rounded-lg bg-gradient-to-r from-white to-neutral-50 p-4 border border-neutral-200 shadow-sm hover:shadow-md transition-all duration-200">
                      <div className="mb-2 flex items-center gap-2">
                        <button
                          onClick={() => toggleGoal(goal.id)}
                          className="text-neutral-600 hover:text-neutral-700 text-xs"
                        >
                          {isGoalCollapsed ? '▶' : '▼'}
                        </button>
                        {editingGoalId === goal.id ? (
                          <input
                            type="text"
                            defaultValue={goal.title}
                            onBlur={(e) => updateGoal(goal.id, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                updateGoal(goal.id, e.currentTarget.value);
                              }
                              if (e.key === 'Escape') {
                                setEditingGoalId(null);
                              }
                            }}
                            className="flex-1 rounded border px-2 py-1 text-neutral-900"
                            autoFocus
                          />
                        ) : (
                          <>
                            <h3
                              className="flex-1 cursor-pointer font-medium text-neutral-800 hover:text-neutral-600"
                              onClick={() => setEditingGoalId(goal.id)}
                            >
                              {goal.title}
                            </h3>
                            <button
                              onClick={() => deleteGoal(goal.id)}
                              className="text-xs text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>

                      {!isGoalCollapsed && (
                        <>
                          {/* Add Task */}
                          {showAddTask === goal.id ? (
                            <div className="mb-4 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 p-3 border border-blue-200">
                              <div className="mb-2 flex items-center gap-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                                <span className="text-xs font-medium text-blue-700">New Task</span>
                              </div>
                              <div className="flex flex-col sm:flex-row gap-2 mb-2">
                                <input
                                  type="text"
                                  value={newTaskTitle}
                                  onChange={(e) => setNewTaskTitle(e.target.value)}
                                  placeholder="What needs to be done?"
                                  className="flex-1 rounded-lg border border-neutral-200 px-3 py-3 text-sm text-neutral-900 placeholder:text-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                />
                                <select
                                  value={newTaskMonth}
                                  onChange={(e) => setNewTaskMonth(Number(e.target.value))}
                                  className="sm:min-w-[100px] rounded-lg border border-neutral-200 px-3 py-3 text-sm text-neutral-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                >
                                  {MONTH_NAMES.map((name, idx) => (
                                    <option key={idx} value={idx + 1}>
                                      {name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    setNewTaskGoalId(goal.id);
                                    addTask(goal.id);
                                  }}
                                  className="rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-medium text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
                                >
                                  ✨ Add
                                </button>
                                <button
                                  onClick={() => {
                                    setShowAddTask(null);
                                    setNewTaskTitle('');
                                  }}
                                  className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs text-neutral-700 hover:bg-neutral-50 transition-colors"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setShowAddTask(goal.id)}
                              className="mb-3 flex items-center gap-2 rounded-lg border border-dashed border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200"
                            >
                              <div className="rounded-full bg-blue-100 p-0.5">
                                <svg className="h-2.5 w-2.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                              </div>
                              Add Task
                            </button>
                          )}

                          {/* Tasks */}
                          <div className="space-y-2">
                            {goalTasks
                              .sort((a, b) => a.month - b.month)
                              .map((task) => (
                                <div key={task.id} className="group rounded-lg bg-white p-3 border border-neutral-200 shadow-sm hover:shadow-md transition-all duration-200">
                                  <div className="flex items-start gap-3">
                                    <input
                                      type="checkbox"
                                      checked={task.completed}
                                      onChange={() => toggleTask(task.id)}
                                      className="mt-0.5 h-4 w-4 rounded border-2 border-neutral-300 text-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
                                    />
                                    {editingTaskId === task.id ? (
                                      <div className="flex flex-1 gap-2">
                                        <input
                                          type="text"
                                          defaultValue={task.title}
                                          onBlur={(e) => updateTask(task.id, { title: e.target.value })}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                              updateTask(task.id, { title: e.currentTarget.value });
                                            }
                                            if (e.key === 'Escape') {
                                              setEditingTaskId(null);
                                            }
                                          }}
                                          className="flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                          autoFocus
                                        />
                                        <select
                                          defaultValue={task.month}
                                          onBlur={(e) => updateTask(task.id, { month: Number(e.target.value) })}
                                          className="rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                        >
                                          {MONTH_NAMES.map((name, idx) => (
                                            <option key={idx} value={idx + 1}>
                                              {name}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                    ) : (
                                      <div className="flex flex-1 items-center justify-between">
                                        <div className="flex-1">
                                          <span
                                            className={`block cursor-pointer text-sm font-medium transition-colors ${
                                              task.completed 
                                                ? 'text-neutral-500 line-through' 
                                                : 'text-neutral-800 hover:text-neutral-700'
                                            }`}
                                            onClick={() => setEditingTaskId(task.id)}
                                          >
                                            {task.title}
                                          </span>
                                          <div className="mt-1 flex items-center gap-2">
                                            <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                                              📅 {MONTH_NAMES[task.month - 1]}
                                            </span>
                                          </div>
                                        </div>
                                        <button
                                          onClick={() => deleteTask(task.id)}
                                          className="rounded-lg px-2 py-1 text-xs text-red-600 opacity-0 hover:bg-red-50 hover:text-red-700 group-hover:opacity-100 transition-all duration-200"
                                        >
                                          🗑️
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        );
      })}
    </div>
  );

  const renderKanbanView = () => {
    const monthColumns = Array.from({ length: 12 }, (_, i) => i + 1);
    
    return (
      <div className="mt-6 sm:mt-8">
        <div className="overflow-x-auto pb-4">
          <div className="inline-flex min-w-full gap-3 sm:gap-4">
            {monthColumns.map((month) => {
              const monthTasks = getTasksForMonth(month);
              const stats = getMonthStats(month);
              const progress = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;
              
              return (
                <div key={month} className="flex min-w-[250px] sm:min-w-[280px] flex-col">
                  {/* Month Header */}
                  <div className="mb-3 sm:mb-4 rounded-xl bg-gradient-to-br from-white to-blue-50 p-3 sm:p-4 shadow-md ring-1 ring-blue-100">
                    <div className="mb-2 sm:mb-3 flex items-center justify-between">
                      <h3 className="text-base sm:text-lg font-bold text-neutral-800">{MONTH_NAMES[month - 1]}</h3>
                      <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
                        {stats.completed}/{stats.total}
                      </span>
                    </div>
                    <div className="mb-3 h-2 overflow-hidden rounded-full bg-blue-100">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <button
                      onClick={() => {
                        setShowQuickAddTask(month);
                        setNewTaskMonth(month);
                      }}
                      className="w-full rounded-lg bg-white border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200 shadow-sm"
                    >
                      + Add Task
                    </button>
                  </div>

                  {/* Quick Add Form */}
                  {showQuickAddTask === month && (
                    <div className="mb-4 rounded-xl bg-white p-5 shadow-lg ring-1 ring-black/5 border border-blue-200">
                      <div className="mb-3 flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                        <h4 className="text-sm font-semibold text-neutral-800">Add New Task</h4>
                      </div>
                      <input
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="What needs to be done?"
                        className="mb-3 w-full rounded-lg border border-neutral-200 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                        autoFocus
                      />
                      <select
                        value={newTaskCategoryId}
                        onChange={(e) => {
                          setNewTaskCategoryId(e.target.value);
                          setNewTaskGoalId('');
                        }}
                        className="mb-3 w-full rounded-lg border border-neutral-200 px-4 py-3 text-sm text-neutral-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                      >
                        <option value="">🏷️ Select category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                      {newTaskCategoryId && (
                        <select
                          value={newTaskGoalId}
                          onChange={(e) => setNewTaskGoalId(e.target.value)}
                          className="mb-3 w-full rounded-lg border border-neutral-200 px-4 py-3 text-sm text-neutral-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                        >
                          <option value="">🎯 Select goal</option>
                          {goals
                            .filter(g => g.categoryId === newTaskCategoryId)
                            .map((goal) => (
                              <option key={goal.id} value={goal.id}>
                                {goal.title}
                              </option>
                            ))}
                        </select>
                      )}
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            if (newTaskTitle.trim() && newTaskGoalId) {
                              addTask();
                            }
                          }}
                          className="flex-1 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
                        >
                          ✨ Add Task
                        </button>
                        <button
                          onClick={() => {
                            setShowQuickAddTask(null);
                            setNewTaskTitle('');
                            setNewTaskCategoryId('');
                            setNewTaskGoalId('');
                          }}
                          className="rounded-lg border border-neutral-200 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Task Cards */}
                  <div className="space-y-2">
                    {monthTasks.map((task) => {
                      const goal = goals.find(g => g.id === task.goalId);
                      const category = goal ? categories.find(c => c.id === goal.categoryId) : null;
                      const categoryColor = category?.color || '#9ca3af';
                      
                      return (
                        <div
                          key={task.id}
                          className="group rounded-xl bg-white p-4 shadow-md ring-1 ring-black/5 hover:shadow-lg hover:scale-102 transition-all duration-200"
                          style={{ 
                            borderLeft: `4px solid ${categoryColor}`,
                            background: `linear-gradient(135deg, white 0%, ${categoryColor}08 100%)`
                          }}
                        >
                          <div className="mb-3 flex items-start gap-3">
                            <input
                              type="checkbox"
                              checked={task.completed}
                              onChange={() => toggleTask(task.id)}
                              className="mt-1 h-4 w-4 rounded border-2 border-neutral-300 text-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
                            />
                            {editingTaskId === task.id ? (
                              <input
                                type="text"
                                defaultValue={task.title}
                                onBlur={(e) => updateTask(task.id, { title: e.target.value })}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    updateTask(task.id, { title: e.currentTarget.value });
                                  }
                                  if (e.key === 'Escape') {
                                    setEditingTaskId(null);
                                  }
                                }}
                                className="flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                autoFocus
                              />
                            ) : (
                              <div className="flex-1">
                                <span
                                  className={`block cursor-pointer text-sm font-medium transition-colors ${
                                    task.completed 
                                      ? 'text-neutral-500 line-through' 
                                      : 'text-neutral-800 hover:text-neutral-700'
                                  }`}
                                  onClick={() => setEditingTaskId(task.id)}
                                >
                                  {task.title}
                                </span>
                                {goal && (
                                  <div className="mt-1 text-xs text-neutral-600 font-medium">
                                    📋 {goal.title}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: categoryColor }}
                              ></div>
                              <span
                                className="text-xs font-medium"
                                style={{ color: categoryColor }}
                              >
                                {category?.name || 'Uncategorized'}
                              </span>
                            </div>
                            <button
                              onClick={() => deleteTask(task.id)}
                              className="rounded-lg px-2 py-1 text-xs text-red-600 opacity-0 hover:bg-red-50 hover:text-red-700 group-hover:opacity-100 transition-all duration-200"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderGoalView = () => {
    const filteredGoals = getFilteredGoals();
    
    return (
      <div className="mt-8">
        {/* Category Filter */}
        <div className="mb-6 rounded-xl bg-white p-4 shadow-md ring-1 ring-black/5">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-neutral-700">Filter by category:</span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategoryFilter(null)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  selectedCategoryFilter === null
                    ? 'bg-blue-100 text-blue-700 shadow-sm'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                All
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategoryFilter(category.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    selectedCategoryFilter === category.id
                      ? 'shadow-sm'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                  style={{
                    backgroundColor: selectedCategoryFilter === category.id ? `${category.color}20` : undefined,
                    color: selectedCategoryFilter === category.id ? category.color : undefined,
                  }}
                >
                  <span
                    className="inline-block h-2 w-2 rounded-full mr-1.5"
                    style={{ backgroundColor: category.color }}
                  />
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Goals List */}
        <div className="space-y-2">
          {filteredGoals.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center shadow-md ring-1 ring-black/5">
              <p className="text-neutral-600">
                {selectedCategoryFilter ? 'No goals in this category' : 'No goals yet. Add a goal in Category View.'}
              </p>
            </div>
          ) : (
            filteredGoals.map((goal) => {
              const category = categories.find(c => c.id === goal.categoryId);
              const categoryColor = category?.color || '#9ca3af';
              const goalTasks = tasks.filter(t => t.goalId === goal.id);
              const stats = getGoalStats(goal.id);
              const isCollapsed = collapsedGoalsInGoalView.has(goal.id);
              const progress = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;

              return (
                <div
                  key={goal.id}
                  className="group rounded-lg bg-white border border-neutral-200 shadow-sm hover:shadow-md transition-all duration-200"
                  style={{ borderLeftColor: categoryColor, borderLeftWidth: '4px' }}
                >
                  {/* Goal Header - Compact List Item */}
                  <div className="flex items-center gap-3 p-4">
                    <button
                      onClick={() => toggleGoalInGoalView(goal.id)}
                      className="text-neutral-500 hover:text-neutral-700 transition-colors"
                    >
                      {isCollapsed ? '▶' : '▼'}
                    </button>
                    
                    {editingGoalId === goal.id ? (
                      <input
                        type="text"
                        defaultValue={goal.title}
                        onBlur={(e) => updateGoal(goal.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            updateGoal(goal.id, e.currentTarget.value);
                          }
                          if (e.key === 'Escape') {
                            setEditingGoalId(null);
                          }
                        }}
                        className="flex-1 rounded-lg border border-neutral-200 px-3 py-1.5 text-sm text-neutral-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                        autoFocus
                      />
                    ) : (
                      <>
                        <div className="flex-1 min-w-0">
                          <h3
                            className="text-sm font-semibold text-neutral-800 cursor-pointer hover:text-neutral-700 transition-colors"
                            onClick={() => setEditingGoalId(goal.id)}
                          >
                            {goal.title}
                          </h3>
                        </div>
                        
                        {/* Category Badge */}
                        {category && (
                          <div
                            className="flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium"
                            style={{
                              backgroundColor: `${categoryColor}15`,
                              color: categoryColor,
                            }}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: categoryColor }}
                            />
                            {category.name}
                          </div>
                        )}
                        
                        {/* Progress Indicator */}
                        {stats.total > 0 && (
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-neutral-200 overflow-hidden">
                              <div
                                className="h-full transition-all duration-300"
                                style={{
                                  width: `${progress}%`,
                                  backgroundColor: categoryColor,
                                }}
                              />
                            </div>
                            <span className="text-xs font-medium text-neutral-700 min-w-[2.5rem] text-right">
                              {stats.completed}/{stats.total}
                            </span>
                          </div>
                        )}
                        
                        <button
                          onClick={() => deleteGoal(goal.id)}
                          className="rounded-lg px-2 py-1 text-xs text-red-600 opacity-0 hover:bg-red-50 hover:text-red-700 group-hover:opacity-100 transition-all duration-200"
                        >
                          🗑️
                        </button>
                      </>
                    )}
                  </div>

                  {/* Tasks - Expandable Section */}
                  {!isCollapsed && (
                    <div className="px-4 pb-4 border-t border-neutral-100 pt-3">
                      {/* Add Task */}
                      {showAddTask === goal.id ? (
                        <div className="mb-4 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 p-3 border border-blue-200">
                          <div className="mb-2 flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                            <span className="text-xs font-medium text-blue-700">New Task</span>
                          </div>
                          <div className="flex gap-2 mb-2">
                            <input
                              type="text"
                              value={newTaskTitle}
                              onChange={(e) => setNewTaskTitle(e.target.value)}
                              placeholder="What needs to be done?"
                              className="flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                            />
                            <select
                              value={newTaskMonth}
                              onChange={(e) => setNewTaskMonth(Number(e.target.value))}
                              className="rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                            >
                              {MONTH_NAMES.map((name, idx) => (
                                <option key={idx} value={idx + 1}>
                                  {name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setNewTaskGoalId(goal.id);
                                addTask(goal.id);
                              }}
                              className="rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-medium text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
                            >
                              ✨ Add
                            </button>
                            <button
                              onClick={() => {
                                setShowAddTask(null);
                                setNewTaskTitle('');
                              }}
                              className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs text-neutral-700 hover:bg-neutral-50 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setShowAddTask(goal.id)}
                          className="mb-3 flex items-center gap-2 rounded-lg border border-dashed border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200"
                        >
                          <div className="rounded-full bg-blue-100 p-0.5">
                            <svg className="h-2.5 w-2.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                          </div>
                          Add Task
                        </button>
                      )}

                      {/* Tasks List */}
                      <div className="space-y-2">
                        {goalTasks.length === 0 ? (
                          <p className="text-xs text-neutral-500 text-center py-2">No tasks yet</p>
                        ) : (
                          goalTasks
                            .sort((a, b) => a.month - b.month)
                            .map((task) => (
                              <div key={task.id} className="group rounded-lg bg-white p-3 border border-neutral-200 shadow-sm hover:shadow-md transition-all duration-200">
                                <div className="flex items-start gap-3">
                                  <input
                                    type="checkbox"
                                    checked={task.completed}
                                    onChange={() => toggleTask(task.id)}
                                    className="mt-0.5 h-4 w-4 rounded border-2 border-neutral-300 text-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
                                  />
                                  {editingTaskId === task.id ? (
                                    <div className="flex flex-1 gap-2">
                                      <input
                                        type="text"
                                        defaultValue={task.title}
                                        onBlur={(e) => updateTask(task.id, { title: e.target.value })}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            updateTask(task.id, { title: e.currentTarget.value });
                                          }
                                          if (e.key === 'Escape') {
                                            setEditingTaskId(null);
                                          }
                                        }}
                                        className="flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                        autoFocus
                                      />
                                      <select
                                        defaultValue={task.month}
                                        onBlur={(e) => updateTask(task.id, { month: Number(e.target.value) })}
                                        className="rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                      >
                                        {MONTH_NAMES.map((name, idx) => (
                                          <option key={idx} value={idx + 1}>
                                            {name}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  ) : (
                                    <div className="flex flex-1 items-center justify-between">
                                      <div className="flex-1">
                                        <span
                                          className={`block cursor-pointer text-sm font-medium transition-colors ${
                                            task.completed 
                                              ? 'text-neutral-500 line-through' 
                                              : 'text-neutral-800 hover:text-neutral-700'
                                          }`}
                                          onClick={() => setEditingTaskId(task.id)}
                                        >
                                          {task.title}
                                        </span>
                                        <div className="mt-1 flex items-center gap-2">
                                          <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                                            📅 {MONTH_NAMES[task.month - 1]}
                                          </span>
                                        </div>
                                      </div>
                                      <button
                                        onClick={() => deleteTask(task.id)}
                                        className="rounded-lg px-2 py-1 text-xs text-red-600 opacity-0 hover:bg-red-50 hover:text-red-700 group-hover:opacity-100 transition-all duration-200"
                                      >
                                        🗑️
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header Section */}
        <div className="mb-6 sm:mb-8 rounded-2xl bg-white p-4 sm:p-6 lg:p-8 shadow-lg ring-1 ring-black/5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                2026 Planning
              </h1>
              <p className="mt-2 sm:mt-3 text-base sm:text-lg text-neutral-700">
                Set yearly goals and map monthly tasks to them.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <button
                onClick={exportData}
                className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-medium text-green-700 shadow-sm hover:bg-green-100 hover:border-green-300 transition-all"
                title="Download backup of your planning data"
              >
                💾 Export Backup
              </button>
              <a 
                href="/" 
                className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm text-neutral-700 shadow-sm hover:border-neutral-300 hover:shadow-md transition-all"
              >
                ← Back to hub
              </a>
            </div>
          </div>

          {/* View Toggle */}
          <div className="mt-6 sm:mt-8 flex gap-1 rounded-xl bg-neutral-100 p-1">
            <button
              onClick={() => setViewMode('category')}
              className={`flex-1 rounded-lg px-2 sm:px-4 py-3 sm:py-2.5 text-xs sm:text-sm font-medium transition-all ${
                viewMode === 'category'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-700 hover:text-neutral-900'
              }`}
            >
              <span className="hidden sm:inline">📋 Category View</span>
              <span className="sm:hidden">📋 Categories</span>
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex-1 rounded-lg px-2 sm:px-4 py-3 sm:py-2.5 text-xs sm:text-sm font-medium transition-all ${
                viewMode === 'kanban'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-700 hover:text-neutral-900'
              }`}
            >
              <span className="hidden sm:inline">📊 Kanban View</span>
              <span className="sm:hidden">📊 Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('goal')}
              className={`flex-1 rounded-lg px-2 sm:px-4 py-3 sm:py-2.5 text-xs sm:text-sm font-medium transition-all ${
                viewMode === 'goal'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-700 hover:text-neutral-900'
              }`}
            >
              <span className="hidden sm:inline">🎯 Goal View</span>
              <span className="sm:hidden">🎯 Goals</span>
            </button>
          </div>
        </div>

        {viewMode === 'category' 
          ? renderCategoryView() 
          : viewMode === 'kanban' 
          ? renderKanbanView() 
          : renderGoalView()}
      </div>
    </main>
  );
}
