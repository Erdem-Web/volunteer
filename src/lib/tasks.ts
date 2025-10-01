import { addDays, isAfter, isBefore, isSameDay, parseISO } from "date-fns";

export type TaskStatus = "not-started" | "in-progress" | "blocked" | "completed";

export interface Task {
  id: string;
  title: string;
  assignee: string;
  status: TaskStatus;
  dueDate: string; // ISO string
  description?: string;
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  "not-started": "Not Started",
  "in-progress": "In Progress",
  blocked: "Blocked",
  completed: "Completed",
};

export const TASK_STATUS_OPTIONS: Array<{ value: TaskStatus; label: string }> = (
  Object.keys(TASK_STATUS_LABELS) as TaskStatus[]
).map((status) => ({
  value: status,
  label: TASK_STATUS_LABELS[status],
}));

export type DueFilter = "all" | "overdue" | "due-today" | "due-week";

export const DUE_FILTER_OPTIONS: Array<{ value: DueFilter; label: string }> = [
  { value: "all", label: "All due dates" },
  { value: "overdue", label: "Overdue" },
  { value: "due-today", label: "Due today" },
  { value: "due-week", label: "Due this week" },
];

export interface TaskFilters {
  status?: TaskStatus | "all";
  assignee?: string | "all";
  due?: DueFilter;
}

export interface TaskSummary {
  total: number;
  completed: number;
  overdue: number;
  dueSoon: number;
}

const seedTasks: Task[] = [
  {
    id: "tsk-1",
    title: "Design onboarding checklist",
    assignee: "Elif K.",
    status: "in-progress",
    dueDate: addDays(new Date(), 2).toISOString(),
    description: "Draft the onboarding steps for new volunteers joining the platform.",
  },
  {
    id: "tsk-2",
    title: "Schedule mentor sync",
    assignee: "Emre T.",
    status: "not-started",
    dueDate: addDays(new Date(), 5).toISOString(),
    description: "Coordinate availability and schedule the weekly mentor sync.",
  },
  {
    id: "tsk-3",
    title: "Publish orientation recap",
    assignee: "Merve A.",
    status: "completed",
    dueDate: addDays(new Date(), -1).toISOString(),
    description: "Summarize the outcomes of the latest volunteer orientation meeting.",
  },
  {
    id: "tsk-4",
    title: "Collect survey feedback",
    assignee: "Elif K.",
    status: "blocked",
    dueDate: addDays(new Date(), 1).toISOString(),
    description: "Follow up with late responses for the post-event survey.",
  },
];

let inMemoryTasks = [...seedTasks];

const delay = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const matchesAssignee = (task: Task, assignee?: string | "all") => {
  if (!assignee || assignee === "all") return true;
  return task.assignee === assignee;
};

const matchesStatus = (task: Task, status?: TaskStatus | "all") => {
  if (!status || status === "all") return true;
  return task.status === status;
};

const matchesDueFilter = (task: Task, due: DueFilter = "all") => {
  if (due === "all") return true;
  const today = new Date();
  const dueDate = parseISO(task.dueDate);

  if (due === "overdue") {
    return isBefore(dueDate, today) && !isSameDay(dueDate, today);
  }

  if (due === "due-today") {
    return isSameDay(dueDate, today);
  }

  if (due === "due-week") {
    const inSevenDays = addDays(today, 7);
    return (
      (isSameDay(dueDate, today) || (isAfter(dueDate, today) && isBefore(dueDate, inSevenDays))) &&
      true
    );
  }

  return true;
};

export const fetchTasks = async (filters: TaskFilters = {}): Promise<Task[]> => {
  await delay(200);
  return inMemoryTasks.filter(
    (task) =>
      matchesAssignee(task, filters.assignee) &&
      matchesStatus(task, filters.status) &&
      matchesDueFilter(task, filters.due ?? "all"),
  );
};

export const filterTasks = (tasks: Task[], filters: TaskFilters = {}): Task[] =>
  tasks.filter(
    (task) =>
      matchesAssignee(task, filters.assignee) &&
      matchesStatus(task, filters.status) &&
      matchesDueFilter(task, filters.due ?? "all"),
  );

export const createTask = async (
  input: Omit<Task, "id">,
): Promise<Task> => {
  await delay(200);
  const task: Task = { ...input, id: crypto.randomUUID() };
  inMemoryTasks = [task, ...inMemoryTasks];
  return task;
};

export const getAssignees = (): string[] => {
  const values = new Set<string>();
  inMemoryTasks.forEach((task) => values.add(task.assignee));
  return Array.from(values).sort();
};

export const calculateSummary = (tasks: Task[]): TaskSummary => {
  const today = new Date();
  const dueSoonThreshold = addDays(today, 7);

  return tasks.reduce(
    (acc, task) => {
      const due = parseISO(task.dueDate);
      const isOverdue = isBefore(due, today) && !isSameDay(due, today);
      const isDueSoon = !isOverdue && isBefore(due, dueSoonThreshold) && !isBefore(due, today);

      acc.total += 1;
      if (task.status === "completed") {
        acc.completed += 1;
      }
      if (isOverdue) {
        acc.overdue += 1;
      }
      if (isDueSoon) {
        acc.dueSoon += 1;
      }
      return acc;
    },
    { total: 0, completed: 0, overdue: 0, dueSoon: 0 } satisfies TaskSummary,
  );
};

export const getUpcomingTasks = (tasks: Task[]): Task[] => {
  const today = new Date();
  const inSevenDays = addDays(today, 7);
  return tasks
    .filter((task) => {
      const dueDate = parseISO(task.dueDate);
      return (
        (isSameDay(dueDate, today) || (isAfter(dueDate, today) && isBefore(dueDate, inSevenDays))) &&
        task.status !== "completed"
      );
    })
    .sort((a, b) => parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime());
};

export const resetTasks = () => {
  inMemoryTasks = [...seedTasks];
};
