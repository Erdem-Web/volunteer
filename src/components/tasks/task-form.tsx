import { useState } from "react";
import { addDays, format } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CalendarIcon } from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { TASK_STATUS_OPTIONS, type Task, type TaskStatus } from "@/lib/tasks";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  title: z
    .string({ required_error: "Please provide a title." })
    .min(3, "Titles should be at least 3 characters."),
  assignee: z
    .string({ required_error: "Please provide an intern name." })
    .min(2, "Intern name should be at least 2 characters."),
  status: z.enum(["not-started", "in-progress", "blocked", "completed"] satisfies TaskStatus[], {
    required_error: "Select the current status.",
  }),
  dueDate: z.date({ required_error: "Select a due date." }),
  description: z.string().max(280, "Keep descriptions under 280 characters.").optional(),
});

export type TaskFormValues = z.infer<typeof formSchema>;

type TaskFormProps = {
  onSubmit: (values: Omit<Task, "id">) => Promise<void> | void;
  isSubmitting?: boolean;
  title?: string;
};

const defaultDueDate = addDays(new Date(), 3);

export const TaskForm = ({ onSubmit, isSubmitting, title = "Add a new task" }: TaskFormProps) => {
  const [open, setOpen] = useState(false);

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      assignee: "",
      status: "not-started",
      dueDate: defaultDueDate,
      description: "",
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit({
      title: values.title.trim(),
      assignee: values.assignee.trim(),
      status: values.status,
      dueDate: values.dueDate.toISOString(),
      description: values.description?.trim(),
    });
    form.reset({
      title: "",
      assignee: "",
      status: "not-started",
      dueDate: defaultDueDate,
      description: "",
    });
  });

  return (
    <Card className="h-full border-slate-800/60 bg-slate-900/80 text-slate-100">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-100">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Draft weekly report"
                      className="border-slate-800 bg-slate-950/70 text-slate-100 placeholder:text-slate-500"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="assignee"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Intern</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Elif Kaya"
                      className="border-slate-800 bg-slate-950/70 text-slate-100 placeholder:text-slate-500"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <FormControl>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {TASK_STATUS_OPTIONS.map((option) => (
                        <Button
                          key={option.value}
                          type="button"
                          variant={field.value === option.value ? "default" : "outline"}
                          className={cn("w-full justify-center text-xs", {
                            "border-slate-700 text-slate-300 hover:text-white": field.value !== option.value,
                          })}
                          onClick={() => field.onChange(option.value)}
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Due date</FormLabel>
                  <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start border-slate-800 bg-slate-950/70 text-left font-normal text-slate-100",
                            !field.value && "text-slate-500",
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? format(field.value, "PPP") : "Pick a date"}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={(date) => {
                          if (!date) return;
                          setOpen(false);
                          field.onChange(date);
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="What needs to be completed?"
                      className="border-slate-800 bg-slate-950/70 text-slate-100 placeholder:text-slate-500"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                {isSubmitting ? "Saving..." : "Create task"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default TaskForm;
