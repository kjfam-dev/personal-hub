export type Category = {
    id: string;
    name: string;
    color: string; // Hex color code (e.g., "#3b82f6")
  };
  
  export type Goal = {
    id: string;
    title: string;
    categoryId: string;
  };
  
  export type MonthlyTask = {
    id: string;
    goalId: string;
    month: number; // 1 = Jan, 12 = Dec
    title: string;
    completed: boolean;
  };