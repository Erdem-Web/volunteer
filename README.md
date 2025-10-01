# Volunteer Task Dashboard

This project now ships with an interactive dashboard for tracking intern deliverables.

## Dashboard flow

1. **Review the summaries**: The landing page highlights open, completed, due-soon, and overdue tasks so coordinators know where to focus first.
2. **Filter the task table**: Use the intern, status, and due-date filters to slice the backlog. The table updates instantly without a full reload thanks to the TanStack Query cache.
3. **Add a task**: Submit the form on the right to register a new assignment. A toast confirms the save, and the list refreshes automatically.
4. **Monitor deadlines**: The upcoming deadlines panel surfaces the next week of work with relative timing to help with proactive follow-ups.

All task data is served by a lightweight in-memory data layer located in `src/lib/tasks.ts`, which powers both the dashboard and future integrations.
