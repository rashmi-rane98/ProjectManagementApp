export const programName = 'IT Infrastructure Modernization';
export const manager = 'Rashmi';
export const storageKey = 'program-office.v1';

interface RecordBase { id: string; title: string }
export interface Project extends RecordBase {
  method: 'Agile' | 'Waterfall';
  state: 'Planned' | 'Active' | 'Completed';
  health: 'On track' | 'At risk' | 'Delayed';
  ownerId: string;
  scope: string;
  objectives: string;
  deliverables: string;
  start: string;
  due: string;
  actualStart: string;
  actualEnd: string;
  progress: number;
  dependencyId: string;
}
export interface ProjectRecord extends RecordBase { projectId: string }
export interface WorkItem extends ProjectRecord {
  kind: 'Task' | 'Milestone' | 'Meeting action';
  state: 'To do' | 'In progress' | 'Blocked' | 'Done';
  ownerId: string;
  due: string;
  completed: string;
  sprint: string;
  review: 'Pending' | 'Accepted' | 'Follow-up required';
  meetingId: string;
  notes: string;
}
export interface Person extends RecordBase { role: string; capacity: number; email: string }
export interface Allocation extends ProjectRecord {
  ownerId: string;
  percent: number;
  start: string;
  due: string;
}
export interface Risk extends ProjectRecord {
  kind: 'Risk' | 'Issue';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  likelihood: 'Unlikely' | 'Possible' | 'Likely';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  state: 'Open' | 'In treatment' | 'Resolved';
  ownerId: string;
  description: string;
  impact: string;
  plan: string;
  due: string;
}
export interface Change extends ProjectRecord {
  ownerId: string;
  justification: string;
  impact: string;
  decision: 'Pending' | 'Approved' | 'Rejected';
  rationale: string;
  implementation: 'Not started' | 'In progress' | 'Implemented';
  due: string;
}
export interface Decision extends ProjectRecord {
  ownerId: string;
  date: string;
  outcome: string;
}
export interface Infrastructure extends ProjectRecord {
  kind: 'Server migration' | 'Cloud migration' | 'Modernization' | 'Patching' | 'Vulnerability remediation' | 'Security hardening';
  ownerId: string;
  due: string;
  progress: number;
  state: 'Planned' | 'In progress' | 'Completed' | 'Failed';
  blockers: string;
}
export interface Stakeholder extends ProjectRecord { role: string; email: string; notes: string }
export interface Meeting extends ProjectRecord {
  stakeholderId: string;
  date: string;
  notes: string;
  outcome: string;
}
export interface Escalation extends ProjectRecord {
  issueId: string;
  ownerId: string;
  due: string;
  state: 'Open' | 'In progress' | 'Resolved';
  completed: string;
  resolution: string;
}
export type Collections = {
  projects: Project[];
  work: WorkItem[];
  people: Person[];
  allocations: Allocation[];
  risks: Risk[];
  changes: Change[];
  decisions: Decision[];
  infrastructure: Infrastructure[];
  stakeholders: Stakeholder[];
  meetings: Meeting[];
  escalations: Escalation[];
};
export type Collection = keyof Collections;
export type Entity = Collections[Collection][number];
export interface Activity {
  id: string;
  at: string;
  actor: string;
  category: string;
  action: string;
  projectId: string;
  recordId: string;
  detail: string;
}
export type Program = Collections & { version: 1; activity: Activity[] };

export function dateOffset(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
export function formatDate(value: string) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value + 'T12:00:00'));
}
export function formatTime(value: string) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

export const migrationKinds = ['Server migration', 'Cloud migration'];
export const projectName = (data: Program, id: string) => data.projects.find(project => project.id === id)?.title ?? 'Program-wide';
export const personName = (data: Program, id: string) => data.people.find(person => person.id === id)?.title ?? 'Unassigned';
export const percent = (numerator: number, denominator: number) => denominator ? Math.round(numerator * 100 / denominator) : null;
export const average = (values: number[]) => values.length ? Math.round(values.reduce((total, value) => total + value, 0) / values.length) : null;

export function getMetrics(data: Program) {
  const today = dateOffset();
  const milestones = data.work.filter(item => item.kind === 'Milestone');
  const completedMilestones = milestones.filter(item => item.state === 'Done');
  const risks = data.risks.filter(item => item.kind === 'Risk');
  const issues = data.risks.filter(item => item.kind === 'Issue');
  const sla = data.escalations.filter(item => item.state === 'Resolved' || item.due < today);
  const migrations = data.infrastructure.filter(item => migrationKinds.includes(item.kind));
  const completedProjects = data.projects.filter(project => project.state === 'Completed');
  return {
    active: data.projects.filter(project => project.state === 'Active').length,
    completed: completedProjects.length,
    completion: percent(completedProjects.length, data.projects.length),
    progress: average(data.projects.map(project => project.progress)),
    overdue: data.work.filter(item => item.state !== 'Done' && item.due < today),
    upcoming: milestones.filter(item => item.state !== 'Done' && item.due >= today && item.due <= dateOffset(14))
      .sort((left, right) => left.due.localeCompare(right.due)),
    onTime: percent(completedMilestones.filter(item => item.completed <= item.due).length, completedMilestones.length),
    pending: data.changes.filter(item => item.decision === 'Pending'),
    openRisks: risks.filter(item => item.state !== 'Resolved'),
    openIssues: issues.filter(item => item.state !== 'Resolved'),
    resolvedIssues: issues.filter(item => item.state === 'Resolved').length,
    mitigation: percent(risks.filter(item => item.state === 'Resolved').length, risks.length),
    sla: percent(sla.filter(item => item.state === 'Resolved' && item.completed <= item.due).length, sla.length),
    migration: average(migrations.map(item => item.progress)),
  };
}

export function resourceLoad(data: Program, person: Person) {
  const today = dateOffset();
  const allocations = data.allocations.filter(item => item.ownerId === person.id && item.due >= today);
  const sum = (date: string) => allocations.reduce((total, item) => (
    item.start <= date && item.due >= date ? total + item.percent : total
  ), 0);
  const current = sum(today);
  const peak = Math.max(current, ...allocations.map(item => sum(item.start < today ? today : item.start)));
  return { current, peak, conflict: peak > person.capacity };
}
