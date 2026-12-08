import { Plus } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cellLabel } from './forms';
import { dateOffset, type Collection, type Entity, type Program } from './model';
import { projectChoices, type RouteParams } from './navigation';
import { Button, Filter, RecordTable, SearchField, type Column, type Editor } from './ui';

const title = (label = 'Name'): Column => ({ key: 'title', label });
const column = (key: string, label: string, kind?: Column['kind']): Column => ({ key, label, kind });
const project = column('projectId', 'Project');
const owner = column('ownerId', 'Owner');
const status = column('state', 'Status', 'badge');
const deadline = column('due', 'Due date');

export const columns: Record<Collection, Column[]> = {
  projects: [title('Project'), owner, column('method', 'Methodology', 'badge'), status, column('health', 'Health', 'badge'), column('progress', 'Progress', 'progress'), deadline],
  work: [title('Work item'), project, column('kind', 'Type'), owner, status, deadline, column('completed', 'Completed'), column('review', 'Milestone review')],
  people: [title('Team member'), column('role', 'Role'), column('capacity', 'Capacity'), column('email', 'Email')],
  allocations: [title('Responsibility'), project, column('ownerId', 'Team member'), column('percent', 'Allocation'), column('start', 'Start date'), deadline],
  risks: [title('Risk or issue'), project, column('kind', 'Type'), column('severity', 'Severity', 'badge'), column('priority', 'Priority', 'badge'), owner, status, deadline],
  changes: [title('Change request'), project, owner, column('decision', 'Decision', 'badge'), column('implementation', 'Implementation', 'badge'), deadline],
  decisions: [title('Decision'), project, owner, column('date', 'Date'), column('outcome', 'Outcome')],
  infrastructure: [title('Activity'), project, column('kind', 'Type'), owner, status, column('progress', 'Progress', 'progress'), deadline, column('blockers', 'Blockers')],
  stakeholders: [title('Stakeholder'), project, column('role', 'Role'), column('email', 'Email')],
  meetings: [title('Meeting'), project, column('stakeholderId', 'Stakeholder'), column('date', 'Meeting date'), column('outcome', 'Decision')],
  escalations: [title('Escalation'), project, owner, status, column('due', 'SLA deadline'), column('completed', 'Resolved on')],
};

const statusKey: Partial<Record<Collection, string>> = {
  projects: 'health', work: 'state', risks: 'state', changes: 'decision', infrastructure: 'state', escalations: 'state',
};
const creationLabels: Record<Collection, string> = {
  projects: 'New project', work: 'New work item', people: 'Add team member', allocations: 'Assign resource',
  risks: 'Log risk or issue', changes: 'New change request', decisions: 'Record decision',
  infrastructure: 'Add activity', stakeholders: 'Add stakeholder', meetings: 'Record meeting', escalations: 'New escalation',
};
export type PageProps = {
  data: Program; readOnly: boolean; open: (editor: Editor) => void; params: RouteParams;
};

export function CreateButton({ collection, open, presets, label }: {
  collection: Collection; open: PageProps['open']; presets?: Record<string, string>; label?: string;
}) {
  return <Button onClick={() => open({ collection, presets })}><Plus size={17} aria-hidden />{label ?? creationLabels[collection]}</Button>;
}

export function Registry({ data, readOnly, open, params, collection, restrict, onRow, customColumns, additional, presets, hideCreate = false }: PageProps & {
  collection: Collection; restrict?: (row: Entity) => boolean; onRow?: (row: Entity) => void;
  customColumns?: Column[]; additional?: ReactNode; presets?: Record<string, string>; hideCreate?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [project, setProject] = useState(params.project ?? '');
  const [statusFilter, setStatus] = useState(params.status ?? '');
  const rows: Entity[] = data[collection].filter(row => !restrict || restrict(row));
  const key = statusKey[collection];
  const values = new Set(key ? rows.map(row => String((row as unknown as Record<string, unknown>)[key])) : []);
  if (statusFilter) values.add(statusFilter);
  const filtered = rows.filter(row => {
    const record = row as unknown as Record<string, string | number>;
    if (project && record.projectId !== project) return false;
    if (statusFilter === 'Overdue') {
      if (!record.due || record.due >= dateOffset() || ['Done', 'Resolved', 'Completed'].includes(String(record.state))) return false;
    } else if (key && statusFilter && record[key] !== statusFilter) return false;
    return !query.trim() || Object.entries(record).some(([key, value]) =>
      key !== 'id' && cellLabel(data, key, value).toLowerCase().includes(query.trim().toLowerCase()));
  });
  const hasProjects = !['people', 'projects'].includes(collection);
  return <section className="panel registry">
    <div className="table-toolbar"><div className="table-filters">
      <SearchField placeholder="Search records" value={query} onChange={setQuery} />
      {hasProjects && <Filter label="Filter by project" value={project} onChange={setProject} choices={projectChoices(data.projects)} />}
      {key && <Filter label="Filter by status" value={statusFilter} onChange={setStatus} choices={[
        { value: '', label: 'All statuses' }, ...[...values].map(value => ({ value, label: value })),
      ]} />}
      {additional}
    </div>{!readOnly && !hideCreate && <CreateButton collection={collection} open={open} presets={{ ...(project ? { projectId: project } : {}), ...presets }} />}</div>
    <RecordTable data={data} rows={filtered} columns={customColumns ?? columns[collection]}
      onOpen={onRow ?? (record => open({ collection, record, readOnly }))} editLabel={onRow || readOnly ? 'View' : 'Edit'} />
    <div className="table-footer">{filtered.length} {filtered.length === 1 ? 'record' : 'records'}</div>
  </section>;
}
