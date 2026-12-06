export const DEFAULT_DUE_DATE = '2026-08-28'

export const starterTasks = [
  {
    id: 'tsk-1001',
    title: 'Finish React Router assignment',
    description: 'Complete nested routes, dynamic task details and protected navigation. Review the app before submitting.',
    priority: 'High',
    category: 'Academic',
    raisedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    dueDate: DEFAULT_DUE_DATE,
    status: 'Pending',
  },
  {
    id: 'tsk-1002',
    title: 'Prepare weekly study plan',
    description: 'Organise this week’s study sessions and set aside time for revision.',
    priority: 'Medium',
    category: 'Personal',
    raisedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    dueDate: DEFAULT_DUE_DATE,
    status: 'Raised',
  },
  {
    id: 'tsk-1003',
    title: 'Submit UI design notes',
    description: 'Collect feedback and submit the final notes to the class group.',
    priority: 'Low',
    category: 'Academic',
    raisedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    dueDate: DEFAULT_DUE_DATE,
    status: 'Closed',
  },
]