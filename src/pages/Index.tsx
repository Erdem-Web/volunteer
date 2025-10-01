import { useMemo, useState } from "react";
import type { ComponentType, SVGProps } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, formatDistanceToNowStrict, parseISO } from "date-fns";
import {
  BarChart3,
  Filter,
  ListTodo,
  RefreshCw,
  Timer,
} from "lucide-react";

import { TaskForm } from "@/components/tasks/task-form";
import { TaskTable } from "@/components/tasks/task-table";
import { MadeWithDyad } from "@/components/made-with-dyad";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/use-toast";
import {
  DUE_FILTER_OPTIONS,
  TASK_STATUS_LABELS,
  TASK_STATUS_OPTIONS,
  calculateSummary,
  createTask,
  filterTasks,
  fetchTasks,
  getUpcomingTasks,
  type Task,
  type TaskFilters,
} from "@/lib/tasks";

const DEFAULT_FILTERS: TaskFilters = {
  status: "all",
  assignee: "all",
  due: "all",
};

const Index = () => {
  const [filters, setFilters] = useState<TaskFilters>({ ...DEFAULT_FILTERS });
  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["tasks"],
    queryFn: () => fetchTasks(),
  });

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters),
    [tasks, filters],
  );

  const summary = useMemo(() => calculateSummary(tasks), [tasks]);
  const upcomingTasks = useMemo(() => getUpcomingTasks(tasks), [tasks]);
  const assignees = useMemo(() => {
    const unique = new Set<string>();
    tasks.forEach((task) => unique.add(task.assignee));
    return Array.from(unique).sort();
  }, [tasks]);

  const createTaskMutation = useMutation({
    mutationFn: createTask,
    onSuccess: (task) => {
      toast({
        title: "Task added",
        description: `${task.title} is due on ${format(parseISO(task.dueDate), "PPP")}.`,
      });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: (error: unknown) => {
      toast({
        title: "Could not save the task",
        description:
          error instanceof Error ? error.message : "Please retry in a moment.",
        variant: "destructive",
      });
    },
  });

  const handleCreateTask = async (values: Omit<Task, "id">) => {
    await createTaskMutation.mutateAsync(values);
  };

  const resetFilters = () => setFilters({ ...DEFAULT_FILTERS });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-foreground">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pb-20 pt-12 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4">
          <div>
            <Badge variant="outline" className="w-fit bg-slate-800/60 text-xs uppercase tracking-wide">
              Volunteer success dashboard
            </Badge>
            <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
              Stay ahead of every intern task
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
              Track progress, unblock teammates, and watch upcoming deadlines in one place.
            </p>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon={ListTodo}
            label="Open tasks"
            value={summary.total - summary.completed}
            helper={`${summary.total} total tasks in queue`}
          />
          <SummaryCard
            icon={BarChart3}
            label="Completed"
            value={summary.completed}
            helper={`${summary.overdue} overdue tasks remaining`}
          />
          <SummaryCard
            icon={Timer}
            label="Due soon"
            value={summary.dueSoon}
            helper="Within the next 7 days"
          />
          <SummaryCard
            icon={RefreshCw}
            label="Overdue"
            value={summary.overdue}
            helper="Needs immediate attention"
            tone="destructive"
          />
        </section>

        <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-100">
                  <Filter className="h-4 w-4" aria-hidden /> Filters
                </CardTitle>
                <p className="text-sm text-slate-400">
                  Narrow the board by intern, status, or upcoming delivery windows.
                </p>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-1.5">
                  <span className="text-xs font-medium uppercase text-slate-400">Intern</span>
                  <Select
                    value={filters.assignee ?? "all"}
                    onValueChange={(value) =>
                      setFilters((prev) => ({ ...prev, assignee: value as TaskFilters["assignee"] }))
                    }
                  >
                    <SelectTrigger className="border-slate-800 bg-slate-900/80 text-slate-200">
                      <SelectValue placeholder="All interns" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All interns</SelectItem>
                      {assignees.map((assignee) => (
                        <SelectItem key={assignee} value={assignee}>
                          {assignee}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium uppercase text-slate-400">Status</span>
                  <Select
                    value={filters.status ?? "all"}
                    onValueChange={(value) =>
                      setFilters((prev) => ({ ...prev, status: value as TaskFilters["status"] }))
                    }
                  >
                    <SelectTrigger className="border-slate-800 bg-slate-900/80 text-slate-200">
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All statuses</SelectItem>
                      {TASK_STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium uppercase text-slate-400">Due date</span>
                  <Select
                    value={filters.due ?? "all"}
                    onValueChange={(value) =>
                      setFilters((prev) => ({ ...prev, due: value as TaskFilters["due"] }))
                    }
                  >
                    <SelectTrigger className="border-slate-800 bg-slate-900/80 text-slate-200">
                      <SelectValue placeholder="All due dates" />
                    </SelectTrigger>
                    <SelectContent>
                      {DUE_FILTER_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <Button
                    variant="ghost"
                    className="text-sm text-slate-300 hover:text-white"
                    onClick={resetFilters}
                  >
                    Clear filters
                  </Button>
                </div>
              </CardContent>
            </Card>

            <TaskTable
              tasks={filteredTasks}
              isLoading={isLoading}
              title="Team tasks"
              caption={
                filters.due === "due-week"
                  ? "Showing tasks due within the next 7 days"
                  : filters.due === "due-today"
                    ? "Showing tasks due today"
                    : filters.due === "overdue"
                      ? "Showing overdue tasks"
                      : undefined
              }
              emptyMessage="No tasks match the current filters."
            />
          </div>

          <div className="flex flex-col gap-6">
            <TaskForm onSubmit={handleCreateTask} isSubmitting={createTaskMutation.isPending} />

            <Card className="bg-slate-900/80">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-slate-100">
                  Upcoming deadlines
                </CardTitle>
              </CardHeader>
              <CardContent className="px-0">
                <ScrollArea className="h-72 px-6">
                  <div className="flex flex-col gap-4">
                    {upcomingTasks.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        No deadlines within the next week. Keep up the great work!
                      </p>
                    ) : (
                      upcomingTasks.map((task) => {
                        const dueDate = parseISO(task.dueDate);
                        const dueIn = formatDistanceToNowStrict(dueDate, { addSuffix: true });
                        return (
                          <div key={task.id} className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-medium text-slate-100">{task.title}</p>
                                <p className="text-xs text-slate-400">Assigned to {task.assignee}</p>
                              </div>
                              <Badge variant="outline" className="border-slate-700 text-xs text-slate-300">
                                {TASK_STATUS_LABELS[task.status]}
                              </Badge>
                            </div>
                            <Separator className="my-3 border-slate-800" />
                            <div className="flex items-center justify-between text-xs text-slate-400">
                              <span>Due {format(dueDate, "PPP")}</span>
                              <span>{dueIn}</span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <MadeWithDyad />
    </div>
  );
};

interface SummaryCardProps {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
  value: number;
  helper: string;
  tone?: "default" | "destructive";
}

const SummaryCard = ({ icon: Icon, label, value, helper, tone = "default" }: SummaryCardProps) => (
  <Card
    className={
      tone === "destructive"
        ? "border-red-500/40 bg-red-500/10 text-red-100"
        : "border-slate-800/60 bg-slate-900/70 text-slate-100"
    }
  >
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium uppercase tracking-wide text-inherit">
        {label}
      </CardTitle>
      <Icon className="h-4 w-4" aria-hidden />
    </CardHeader>
    <CardContent>
      <div className="text-3xl font-semibold">{value}</div>
      <p className="text-xs text-slate-300/80">{helper}</p>
    </CardContent>
  </Card>
);

export default Index;
