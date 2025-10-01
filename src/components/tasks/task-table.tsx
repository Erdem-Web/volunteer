import { format, parseISO } from "date-fns";
import { CalendarClock, Circle, CircleCheckBig, CircleDashed, OctagonAlert } from "lucide-react";
import { type Task, TASK_STATUS_LABELS } from "@/lib/tasks";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const statusIconMap = {
  "not-started": CircleDashed,
  "in-progress": Circle,
  blocked: OctagonAlert,
  completed: CircleCheckBig,
};

type TaskTableProps = {
  tasks: Task[];
  title?: string;
  caption?: string;
  isLoading?: boolean;
  emptyMessage?: string;
};

export const TaskTable = ({
  tasks,
  title = "Task list",
  caption,
  isLoading,
  emptyMessage = "No tasks match your filters.",
}: TaskTableProps) => {
  const showEmpty = !isLoading && tasks.length === 0;

  return (
    <Card className="h-full border-slate-800/60 bg-slate-900/80 text-slate-100">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        <Badge variant="outline" className="rounded-full px-3 py-1 text-xs font-medium">
          {tasks.length} tasks
        </Badge>
      </CardHeader>
      <CardContent className="px-0">
        <Table className="text-slate-200">
          <TableHeader>
            <TableRow>
              <TableHead>Task</TableHead>
              <TableHead>Intern</TableHead>
              <TableHead className="hidden sm:table-cell">Due</TableHead>
              <TableHead className="hidden md:table-cell">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  Loading tasks...
                </TableCell>
              </TableRow>
            ) : showEmpty ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              tasks.map((task) => {
                const StatusIcon = statusIconMap[task.status];
                const dueDate = parseISO(task.dueDate);
                const dueLabel = format(dueDate, "d MMM");
                const statusLabel = TASK_STATUS_LABELS[task.status];

                return (
                  <TableRow key={task.id} className="align-top">
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium leading-tight text-foreground">{task.title}</p>
                        {task.description ? (
                          <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col text-sm">
                        <span className="font-medium text-foreground">{task.assignee}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CalendarClock className="h-4 w-4" aria-hidden />
                        {dueLabel}
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge
                        variant="outline"
                        className={cn("flex items-center gap-1 border-transparent", {
                          "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20":
                            task.status === "completed",
                          "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20":
                            task.status === "in-progress",
                          "bg-slate-500/10 text-slate-600 hover:bg-slate-500/20":
                            task.status === "not-started",
                          "bg-red-500/10 text-red-600 hover:bg-red-500/20":
                            task.status === "blocked",
                        })}
                      >
                        <StatusIcon className="h-3.5 w-3.5" aria-hidden />
                        {statusLabel}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
          {caption ? <TableCaption>{caption}</TableCaption> : null}
        </Table>
      </CardContent>
    </Card>
  );
};

export default TaskTable;
