import {
  dateOffset, formatDate, manager, personName, projectName, storageKey,
  type Activity, type Allocation, type Change, type Collection, type Entity,
  type Escalation, type Infrastructure, type Program, type Project, type Risk, type WorkItem,
} from './model';
import { createSeed } from './seed';

export type Values = Record<string, string>;
export type Field = {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'date' | 'number' | 'email';
  options?: string[] | ((data: Program, values: Values) => { value: string; label: string }[]);
  optional?: boolean;
  initial?: string;
  defaultToday?: boolean;
  visible?: (values: Values) => boolean;
};
const field = (key: string, label: string, extras: Partial<Field> = {}): Field => ({ key, label, ...extras });
const options = (key: string, label: string, choices: string[], extras: Partial<Field> = {}) => field(key, label, { options: choices, ...extras });
const notes = (key: string, label: string, optional = false) => field(key, label, { type: 'textarea', optional });
const date = (key: string, label: string, optional = false, defaultToday = false) => field(key, label, { type: 'date', optional, defaultToday });
const number = (key: string, label: string, initial = '0') => field(key, label, { type: 'number', initial });
const links = <T extends Entity>(rows: T[]) => rows.map(row => ({ value: row.id, label: row.title }));
const project = field('projectId', 'Project', { options: data => links(data.projects) });
const person = (label = 'Owner') => field('ownerId', label, { options: data => links(data.people) });
const title = (label = 'Title') => field('title', label);
const due = (label = 'Deadline') => date('due', label);

export const forms: Record<Collection, { singular: string; category: string; fields: Field[] }> = {
  projects: { singular: 'project', category: 'Project', fields: [
    title('Project name'), options('method', 'Methodology', ['Agile', 'Waterfall']),
    options('state', 'Delivery status', ['Planned', 'Active', 'Completed'], { initial: 'Active' }),
    options('health', 'Project health', ['On track', 'At risk', 'Delayed']), person('Project owner'),
    number('progress', 'Progress (%)'), date('start', 'Planned start', false, true), due('Planned finish'),
    date('actualStart', 'Actual start', true), date('actualEnd', 'Actual finish', true),
    field('dependencyId', 'Depends on', { optional: true, options: (data, values) => links(data.projects.filter(item => item.id !== values.id)) }),
    notes('scope', 'Scope'), notes('objectives', 'Objectives'), notes('deliverables', 'Deliverables'),
  ] },
  work: { singular: 'work item', category: 'Task or Milestone', fields: [
    title(), project, options('kind', 'Work type', ['Task', 'Milestone', 'Meeting action']), person(),
    options('state', 'Status', ['To do', 'In progress', 'Blocked', 'Done']), due(),
    date('completed', 'Completion date', true), field('sprint', 'Sprint', { optional: true }),
    options('review', 'Milestone review', ['Pending', 'Accepted', 'Follow-up required'], { visible: values => values.kind === 'Milestone' }),
    field('meetingId', 'Source meeting', { visible: values => values.kind === 'Meeting action', options: (data, values) => links(data.meetings.filter(item => item.projectId === values.projectId)) }),
    notes('notes', 'Notes', true),
  ] },
  people: { singular: 'team member', category: 'Resource', fields: [
    title('Full name'), field('role', 'Role'), field('email', 'Email', { type: 'email' }),
    number('capacity', 'Available capacity (%)', '100'),
  ] },
  allocations: { singular: 'resource allocation', category: 'Resource', fields: [
    title('Responsibility'), project, person('Team member'), number('percent', 'Allocation (%)', '50'),
    date('start', 'Start date', false, true), due('End date'),
  ] },
  risks: { singular: 'risk or issue', category: 'Risk and Issue', fields: [
    title(), project, options('kind', 'Record type', ['Risk', 'Issue']), person(),
    options('severity', 'Severity / impact', ['Low', 'Medium', 'High', 'Critical'], { initial: 'Medium' }),
    options('likelihood', 'Likelihood', ['Unlikely', 'Possible', 'Likely'], { initial: 'Possible', visible: values => values.kind === 'Risk' }),
    options('priority', 'Priority', ['Low', 'Medium', 'High', 'Urgent'], { initial: 'Medium' }),
    options('state', 'Status', ['Open', 'In treatment', 'Resolved']), due('Target completion'),
    notes('description', 'Description'), notes('impact', 'Business impact'), notes('plan', 'Mitigation or resolution plan'),
  ] },
  changes: { singular: 'change request', category: 'Change', fields: [
    title(), project, person(), due('Target implementation'), notes('justification', 'Justification'), notes('impact', 'Business impact'),
    options('decision', 'Approval decision', ['Pending', 'Approved', 'Rejected']),
    options('implementation', 'Implementation', ['Not started', 'In progress', 'Implemented']),
    notes('rationale', 'Decision rationale', true),
  ] },
  decisions: { singular: 'governance decision', category: 'Governance', fields: [
    title('Decision topic'), project, person('Decision owner'), date('date', 'Decision date', false, true), notes('outcome', 'Decision and rationale'),
  ] },
  infrastructure: { singular: 'infrastructure activity', category: 'Infrastructure', fields: [
    title(), project, options('kind', 'Activity type', ['Server migration', 'Cloud migration', 'Modernization', 'Patching', 'Vulnerability remediation', 'Security hardening']),
    person(), due(), number('progress', 'Progress (%)'), options('state', 'Status', ['Planned', 'In progress', 'Completed', 'Failed']),
    notes('blockers', 'Blockers', true),
  ] },
  stakeholders: { singular: 'stakeholder', category: 'Stakeholder', fields: [
    title('Full name'), project, field('role', 'Role'), field('email', 'Email', { type: 'email' }), notes('notes', 'Communication and responsibilities', true),
  ] },
  meetings: { singular: 'meeting', category: 'Stakeholder', fields: [
    title('Meeting title'), project,
    field('stakeholderId', 'Primary stakeholder', { optional: true, options: (data, values) => links(data.stakeholders.filter(item => item.projectId === values.projectId)) }),
    date('date', 'Meeting date', false, true), notes('notes', 'Discussion'), notes('outcome', 'Decisions and outcomes'),
  ] },
  escalations: { singular: 'escalation', category: 'Escalation', fields: [
    title(), project,
    field('issueId', 'Related issue', { optional: true, options: (data, values) => links(data.risks.filter(item => item.kind === 'Issue' && item.projectId === values.projectId)) }),
    person('Escalation owner'), due('SLA deadline'), options('state', 'Status', ['Open', 'In progress', 'Resolved']),
    date('completed', 'Resolved on', true), notes('resolution', 'Resolution notes', true),
  ] },
};

export function fieldsToOptions(field: Field, data: Program, values: Values) {
  return typeof field.options === 'function' ? field.options(data, values)
    : (field.options ?? []).map(value => ({ value, label: value }));
}
export function toValues(row?: Entity) {
  return Object.fromEntries(Object.entries(row ?? {}).map(([key, value]) => [key, String(value)]));
}
export function initialValues(collection: Collection, row?: Entity, presets: Values = {}): Values {
  const defaults = forms[collection].fields.map(field => [
    field.key, field.initial ?? (field.defaultToday ? dateOffset() : Array.isArray(field.options) ? field.options[0] : ''),
  ]);
  return { ...Object.fromEntries(defaults), ...toValues(row), ...presets };
}

function validate(collection: Collection, input: Values, data: Program) {
  const values = Object.fromEntries(Object.entries(input).map(([key, value]) => [key, value.trim()]));
  for (const field of forms[collection].fields) {
    if (field.visible && !field.visible(values)) continue;
    const value = values[field.key];
    if (!field.optional && !value) throw new Error(field.label + ' is required.');
    if (field.options && value && !fieldsToOptions(field, data, values).some(option => option.value === value)) {
      throw new Error('Choose a valid ' + field.label.toLowerCase() + '.');
    }
    if (field.type === 'number' && (!Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > 100)) {
      throw new Error(field.label + ' must be a whole number from 0 to 100.');
    }
  }
  if (values.start && values.due < values.start) throw new Error('The end date must be on or after the start date.');
  if (collection === 'projects') {
    if (values.actualEnd && (!values.actualStart || values.actualEnd < values.actualStart)) {
      throw new Error('Enter an actual start on or before the actual finish.');
    }
    const visited = new Set([values.id]);
    let dependency = values.dependencyId;
    while (dependency) {
      if (visited.has(dependency)) throw new Error('Project dependencies cannot form a cycle.');
      visited.add(dependency);
      dependency = data.projects.find(project => project.id === dependency)?.dependencyId ?? '';
    }
    if (values.state === 'Completed') {
      values.progress = '100';
      values.actualStart ||= values.start;
      values.actualEnd ||= dateOffset();
      if (values.actualEnd < values.actualStart) throw new Error('Enter a valid actual finish for the completed project.');
    }
  }
  if (collection === 'work') {
    values.completed = values.state === 'Done' ? values.completed || dateOffset() : '';
    if (values.kind !== 'Meeting action') values.meetingId = '';
    if (values.kind !== 'Milestone') values.review = 'Pending';
  }
  if (collection === 'escalations') {
    values.completed = values.state === 'Resolved' ? values.completed || dateOffset() : '';
    if (values.state === 'Resolved' && !values.resolution) throw new Error('Enter resolution notes before closing the escalation.');
  }
  if (collection === 'infrastructure' && values.state === 'Completed') values.progress = '100';
  if (collection === 'changes') {
    if (values.decision !== 'Pending' && !values.rationale) throw new Error('Enter a rationale for this approval decision.');
    if (values.decision !== 'Approved' && values.implementation !== 'Not started') {
      throw new Error('The change must be approved before implementation can start.');
    }
    if (values.decision === 'Pending') values.rationale = '';
  }
  return values;
}

function activityAction(collection: Collection, row: Entity, before?: Entity) {
  if (collection === 'projects' && before) {
    if ((row as Project).due !== (before as Project).due) return 'Modified a project deadline';
    if ((row as Project).progress !== (before as Project).progress) return 'Updated project progress';
  }
  if (collection === 'changes' && (row as Change).decision !== (before as Change | undefined)?.decision) {
    if ((row as Change).decision === 'Approved') return 'Approved a change request';
    if ((row as Change).decision === 'Rejected') return 'Rejected a change request';
    if (before) return 'Reopened a change request';
  }
  if (collection === 'work') {
    const item = row as WorkItem;
    const previous = before as WorkItem | undefined;
    if (previous?.state === 'Blocked' && item.state !== 'Blocked') return 'Resolved a blocker';
    if (item.kind === 'Milestone' && item.review !== 'Pending' && item.review !== previous?.review) return 'Reviewed a milestone';
    if (item.kind === 'Milestone') return before ? 'Updated a milestone' : 'Created a milestone';
    return before ? 'Updated a task' : item.kind === 'Meeting action' ? 'Created a meeting action' : 'Created a task';
  }
  if (collection === 'allocations') return before ? 'Updated an allocation' : 'Assigned a resource';
  if (collection === 'risks') {
    if ((row as Risk).state === 'Resolved' && (before as Risk | undefined)?.state !== 'Resolved') {
      return (row as Risk).kind === 'Risk' ? 'Closed a risk' : 'Resolved an issue';
    }
    if (!before) return (row as Risk).kind === 'Risk' ? 'Identified a risk' : 'Logged an issue';
  }
  if (collection === 'infrastructure' && before) {
    const item = row as Infrastructure;
    const previous = before as Infrastructure;
    if (previous.blockers && !item.blockers) return 'Resolved a blocker';
    if (item.kind.includes('migration') && previous.progress !== item.progress) return 'Updated migration progress';
  }
  if (collection === 'escalations') {
    const item = row as Escalation;
    if (item.state === 'Resolved' && (before as Escalation | undefined)?.state !== 'Resolved') return 'Resolved an escalation';
    if (!before) return item.issueId ? 'Escalated an issue' : 'Recorded an SLA commitment';
  }
  if (collection === 'meetings' || collection === 'decisions') {
    return (before ? 'Updated a ' : 'Recorded a ') + forms[collection].singular;
  }
  return (before ? 'Updated a ' : 'Created a ') + forms[collection].singular;
}

export function addActivity(data: Program, entry: Omit<Activity, 'id' | 'at' | 'actor'>): Program {
  return { ...data, activity: [{ ...entry, id: crypto.randomUUID(), at: new Date().toISOString(), actor: manager }, ...data.activity] };
}

export function saveRecord(data: Program, collection: Collection, input: Values) {
  const values = validate(collection, input, data);
  const records: Entity[] = data[collection];
  if (values.id && !records.some(record => record.id === values.id)) throw new Error('This record is no longer available.');
  const before = records.find(record => record.id === values.id);
  const oldValues = toValues(before);
  const fields = forms[collection].fields;
  const changed = fields.filter(field => (oldValues[field.key] ?? '') !== (values[field.key] ?? ''));
  if (before && !changed.length) return data;
  const record = Object.fromEntries([
    ['id', before?.id ?? crypto.randomUUID()],
    ...fields.map(field => [field.key, field.type === 'number' ? Number(values[field.key]) : values[field.key] ?? '']),
  ]) as unknown as Entity;
  const next: Program = { ...data, [collection]: before ? records.map(row => row.id === record.id ? record : row) : [...records, record] };
  const projectId = collection === 'projects' ? record.id : 'projectId' in record ? record.projectId : '';
  function describe(field: Field, value: string) {
    if (!value) return '—';
    if (field.type === 'date') return formatDate(value);
    return fieldsToOptions(field, data, values).find(option => option.value === value)?.label ?? value;
  }
  const details = before
    ? changed.map(field => field.label + ': ' + describe(field, oldValues[field.key]) + ' → ' + describe(field, values[field.key]))
    : changed.filter(field => field.key !== 'title' && Boolean(values[field.key]))
      .map(field => field.label + ': ' + describe(field, values[field.key]));
  const description = record.title + (details.length ? '. ' + details.join(' • ') : '');
  return addActivity(next, { category: forms[collection].category, action: activityAction(collection, record, before), projectId, recordId: record.id, detail: description });
}

export function loadProgram(): Program {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const data = JSON.parse(raw) as Program;
      if (data.version === 1 && Array.isArray(data.activity) && Object.keys(forms).every(key => Array.isArray(data[key as Collection]))) return data;
    }
  } catch { /* The demo remains readable if browser storage is unavailable. */ }
  return createSeed();
}

export function persistProgram(data: Program) {
  localStorage.setItem(storageKey, JSON.stringify(data));
}

export function cellLabel(data: Program, key: string, value: string | number) {
  if (key === 'ownerId') return personName(data, String(value));
  if (key === 'projectId' || key === 'dependencyId') return value ? projectName(data, String(value)) : '—';
  if (['meetingId', 'stakeholderId', 'issueId'].includes(key)) {
    const collection = key === 'meetingId' ? 'meetings' : key === 'stakeholderId' ? 'stakeholders' : 'risks';
    return data[collection].find(item => item.id === value)?.title ?? '—';
  }
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return formatDate(value);
  if (['progress', 'capacity', 'percent'].includes(key)) return value + '%';
  return String(value || '—');
}
