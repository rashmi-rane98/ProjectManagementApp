import {
  Activity, ChartNoAxesCombined, FolderKanban, GanttChartSquare, LayoutDashboard, ListChecks,
  MessageSquareMore, Repeat2, Server, ShieldAlert, UsersRound,
} from 'lucide-react';

export const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
  { id: 'workspace', label: 'My Workspace', icon: ListChecks, group: 'Overview' },
  { id: 'projects', label: 'Projects', icon: FolderKanban, group: 'Delivery' },
  { id: 'work', label: 'Tasks and Milestones', icon: GanttChartSquare, group: 'Delivery' },
  { id: 'resources', label: 'Resources', icon: UsersRound, group: 'Delivery' },
  { id: 'risks', label: 'Risks and Issues', icon: ShieldAlert, group: 'Governance' },
  { id: 'changes', label: 'Change Management', icon: Repeat2, group: 'Governance' },
  { id: 'infrastructure', label: 'Infrastructure and Security', icon: Server, group: 'Governance' },
  { id: 'stakeholders', label: 'Stakeholders and Escalations', icon: MessageSquareMore, group: 'Governance' },
  { id: 'reports', label: 'Reports', icon: ChartNoAxesCombined, group: 'Insights' },
  { id: 'activity', label: 'Activity Log', icon: Activity, group: 'Insights' },
] as const;

export type Page = typeof navigation[number]['id'];
export type RouteParams = { project?: string; status?: string; tab?: string; id?: string };
export type Navigate = (page: Page, params?: RouteParams) => void;

export function readRoute(): { page: Page; params: RouteParams } {
  const [path, query] = window.location.hash.replace(/^#\/?/, '').split('?');
  const params = new URLSearchParams(query);
  return {
    page: navigation.find(item => item.id === path)?.id ?? 'dashboard',
    params: Object.fromEntries(params),
  };
}

export const projectChoices = (projects: { id: string; title: string }[]) => [
  { value: '', label: 'All projects' },
  ...projects.map(project => ({ value: project.id, label: project.title })),
];
