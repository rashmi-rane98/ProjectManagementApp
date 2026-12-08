import { CalendarDays, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import {
  dateOffset, formatDate, migrationKinds, personName, projectName, resourceLoad,
  type Change, type Entity, type Escalation, type Infrastructure, type Meeting, type Person, type Risk,
} from './model';
import { projectChoices, type Navigate } from './navigation';
import { columns, CreateButton, Registry, type PageProps } from './registry';
import {
  Badge, Button, Empty, Filter, PageHeader, Panel, Progress, RecordTable, SearchField, Tabs, type Column,
} from './ui';
import { ActivityItems } from './dashboard';

type NavigationProps = PageProps & { navigate: Navigate };

export function Projects(props: NavigationProps) {
  const { data, open, navigate, params, readOnly } = props;
  const project = data.projects.find(item => item.id === params.id);
  if (!project) return <>
    <PageHeader title="Projects" detail="Manage project scope, dependencies, delivery dates, and progress." />
    <Registry {...props} collection="projects" onRow={row => navigate('projects', { id: row.id })} />
  </>;

  const work = data.work.filter(item => item.projectId === project.id);
  const allocations = data.allocations.filter(item => item.projectId === project.id);
  const fields = [
    ['Owner', personName(data, project.ownerId)], ['Methodology', project.method],
    ['Planned start', formatDate(project.start)], ['Planned finish', formatDate(project.due)],
    ['Actual start', formatDate(project.actualStart)], ['Actual finish', formatDate(project.actualEnd)],
    ['Depends on', project.dependencyId ? projectName(data, project.dependencyId) : '—'],
  ];
  return <>
    <div><Button variant="ghost" size="small" onClick={() => navigate('projects')}>Back to projects</Button></div>
    <PageHeader title={project.title} detail={project.scope}
      action={!readOnly && <Button onClick={() => open({ collection: 'projects', record: project })}><Pencil size={16} />Edit project</Button>} />
    <div className="dashboard-grid">
      <Panel title="Delivery overview">
        <div className="detail-body"><div className="detail-top"><Badge value={project.state} /><Badge value={project.health} /><Progress value={project.progress} /></div>
          <dl className="details">{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </div>
      </Panel>
      <Panel title="Scope and deliverables"><dl className="detail-body details copy-details">
        <div><dt>Scope</dt><dd>{project.scope}</dd></div><div><dt>Objectives</dt><dd>{project.objectives}</dd></div>
        <div><dt>Deliverables</dt><dd>{project.deliverables}</dd></div>
      </dl></Panel>
    </div>
    <Panel title="Tasks and milestones" action={!readOnly && <CreateButton collection="work" open={open} presets={{ projectId: project.id }} />}>
      <RecordTable data={data} rows={work} columns={columns.work.filter(column => column.key !== 'projectId')}
        onOpen={record => open({ collection: 'work', record, readOnly })} />
    </Panel>
    <Panel title="Assigned resources" action={!readOnly && <CreateButton collection="allocations" open={open} presets={{ projectId: project.id }} />}>
      <RecordTable data={data} rows={allocations} columns={columns.allocations.filter(column => column.key !== 'projectId')}
        onOpen={record => open({ collection: 'allocations', record, readOnly })} />
    </Panel>
    <Panel title="Project activity" action={<Button variant="outline" size="small" onClick={() => navigate('activity', { project: project.id })}>Filter activity log</Button>}>
      <ActivityItems items={data.activity.filter(item => item.projectId === project.id).slice(0, 5)} data={data} />
    </Panel>
  </>;
}

export function Work(props: PageProps) {
  const { data, params, open, readOnly } = props;
  const [view, setView] = useState(['Board', 'Timeline'].includes(params.tab ?? '') ? params.tab! : 'Table');
  const [project, setProject] = useState(params.project ?? '');
  const [sprint, setSprint] = useState('');
  const [search, setSearch] = useState('');
  const agile = data.projects.filter(item => item.method === 'Agile');
  const available = view === 'Board' ? agile : data.projects;
  const scoped = data.work.filter(item => (!project || item.projectId === project)
    && (!search.trim() || item.title.toLowerCase().includes(search.trim().toLowerCase())));
  const board = scoped.filter(item => agile.some(project => project.id === item.projectId));
  const sprints = [...new Set(board.map(item => item.sprint).filter(Boolean))];
  const milestones = scoped.filter(item => item.kind === 'Milestone').sort((left, right) => left.due.localeCompare(right.due));
  return <>
    <PageHeader title="Tasks and Milestones" detail="Plan work, review milestones, and compare planned deadlines with actual completion." />
    <Tabs label="Work view" values={['Table', 'Board', 'Timeline']} value={view} onChange={next => {
      setView(next);
      setSprint('');
      if (next === 'Board' && !agile.some(item => item.id === project)) setProject('');
    }} />
    {view === 'Table' ? <Registry {...props} params={{ ...params, project }} collection="work" /> : <>
      <div className="view-toolbar">
        <div className="table-filters">
          <SearchField placeholder="Search work items" value={search} onChange={setSearch} />
          <Filter label="Filter by project" value={project} onChange={value => { setProject(value); setSprint(''); }} choices={projectChoices(available)} />
          {view === 'Board' && <Filter label="Filter by sprint" value={sprint} onChange={setSprint}
            choices={[{ value: '', label: 'All sprints' }, ...sprints.map(value => ({ value, label: value }))]} />}
        </div>
        {!readOnly && <CreateButton collection="work" open={open} label={view === 'Board' ? 'New task' : 'New milestone'}
          presets={{ kind: view === 'Board' ? 'Task' : 'Milestone', ...(project ? { projectId: project } : {}), ...(sprint ? { sprint } : {}) }} />}
      </div>
      {view === 'Board' ? <section className="kanban" aria-label="Agile sprint board">
        {['To do', 'In progress', 'Blocked', 'Done'].map(status => {
          const items = board.filter(item => item.state === status && (!sprint || item.sprint === sprint));
          return <div className="kanban-column" key={status}><h2><Badge value={status} /><span>{items.length}</span></h2>
            {items.map(record => <button key={record.id} type="button" className="kanban-card" onClick={() => open({ collection: 'work', record, readOnly })}>
              <strong>{record.title}</strong><small>{projectName(data, record.projectId)}{record.sprint && ' · ' + record.sprint}</small>
              <span>{personName(data, record.ownerId)} <time dateTime={record.due}>{formatDate(record.due)}</time></span>
            </button>)}
            {!items.length && <p>No work items</p>}
          </div>;
        })}
      </section> : <Panel title="Milestone timeline" detail="Planned dates, actual completion, and governance review">
        {!milestones.length ? <Empty title="No milestones found" /> : <ol className="timeline">{milestones.map(record => <li key={record.id}>
          <span className="item-icon tone-purple"><CalendarDays size={16} aria-hidden /></span>
          <button type="button" onClick={() => open({ collection: 'work', record, readOnly })}>
            <span><strong>{record.title}</strong><small>{projectName(data, record.projectId)} · {personName(data, record.ownerId)}</small></span>
            <span><small>Planned</small><time dateTime={record.due}>{formatDate(record.due)}</time></span>
            <span><small>Actual</small>{formatDate(record.completed)}</span>
            <Badge value={record.review === 'Pending' ? record.state : record.review} />
          </button>
        </li>)}</ol>}
      </Panel>}
    </>}
  </>;
}

export function Resources(props: PageProps) {
  const { data, params } = props;
  const [tab, setTab] = useState(params.tab === 'Allocations' ? 'Allocations' : 'Team capacity');
  const conflicts = data.people.filter(person => resourceLoad(data, person).conflict);
  const teamColumns: Column[] = [
    ...columns.people.slice(0, 3),
    { key: 'current', label: 'Allocated today', render: row => <Progress value={resourceLoad(data, row as Person).current} label={row.title + ' allocation'} /> },
    { key: 'peak', label: 'Peak allocation', render: row => resourceLoad(data, row as Person).peak + '%' },
    { key: 'conflict', label: 'Capacity', render: row => <Badge value={resourceLoad(data, row as Person).conflict ? 'Over capacity' : 'Within capacity'} /> },
  ];
  return <>
    <PageHeader title="Resources" detail="Allocate people to projects and detect overlapping commitments." />
    {conflicts.length > 0 && <div className="inline-notice"><strong>{conflicts.length} capacity {conflicts.length === 1 ? 'conflict' : 'conflicts'}</strong>
      <span>{conflicts.map(person => person.title + ' peaks at ' + resourceLoad(data, person).peak + '%').join(' · ')}</span></div>}
    <Tabs label="Resource views" values={['Team capacity', 'Allocations']} value={tab} onChange={setTab} />
    {tab === 'Team capacity' ? <Registry key="team" {...props} collection="people" customColumns={teamColumns} />
      : <Registry key="allocations" {...props} collection="allocations" />}
  </>;
}

export function Risks(props: PageProps) {
  const { data, params, open, readOnly } = props;
  const [tab, setTab] = useState(params.tab === 'Open' ? 'Open' : 'All records');
  const [bucket, setBucket] = useState('');
  const severities = ['Critical', 'High', 'Medium', 'Low'];
  const likelihoods = ['Unlikely', 'Possible', 'Likely'];
  const active = data.risks.filter(item => item.kind === 'Risk' && item.state !== 'Resolved');
  const extraColumns: Column[] = [
    ...columns.risks,
    { key: 'attention', label: 'Attention', render: row => {
      const item = row as Risk;
      return item.state !== 'Resolved' && item.due < dateOffset() ? <Badge value="Overdue" /> : '—';
    } },
    ...(!readOnly ? [{ key: 'escalate', label: 'Escalate', render: (row: Entity) => {
      const item = row as Risk;
      return item.kind === 'Issue' && item.state !== 'Resolved' ? <Button variant="outline" size="small" onClick={() => open({
        collection: 'escalations', presets: { title: item.title, projectId: item.projectId, ownerId: item.ownerId, issueId: item.id },
      })}>Escalate issue</Button> : '—';
    } }] : []),
  ];
  return <>
    <PageHeader title="Risks and Issues" detail="Prioritize delivery threats and track mitigation, ownership, and resolution." />
    <Panel title="Risk matrix" detail="Open risks by severity and likelihood. Select a cell to filter the register.">
      <div className="table-wrap"><table className="risk-matrix"><thead><tr><th scope="col">Severity</th>
        {likelihoods.map(value => <th key={value} scope="col">{value}</th>)}</tr></thead><tbody>
        {severities.map((severity, severityIndex) => <tr key={severity}><th scope="row">{severity}</th>
          {likelihoods.map((likelihood, likelihoodIndex) => {
            const key = severity + ' ' + likelihood;
            const count = active.filter(item => item.severity === severity && item.likelihood === likelihood).length;
            const score = (severities.length - severityIndex) * (likelihoodIndex + 1);
            return <td key={likelihood}><button className={score >= 8 ? 'tone-red' : score >= 4 ? 'tone-amber' : 'tone-green'} type="button"
              aria-pressed={bucket === key} aria-label={key + ': ' + count + ' open risks'} onClick={() => { setBucket(bucket === key ? '' : key); setTab('Risks'); }}>{count}</button></td>;
          })}</tr>)}
      </tbody></table></div>
    </Panel>
    <Tabs label="Register type" values={['All records', 'Risks', 'Issues', 'Open']} value={tab}
      onChange={value => { setTab(value); setBucket(''); }} />
    <Registry {...props} collection="risks" customColumns={extraColumns}
      presets={tab === 'Issues' ? { kind: 'Issue' } : undefined}
      restrict={row => {
        const item = row as Risk;
        if (bucket) return item.kind === 'Risk' && item.state !== 'Resolved' && item.severity + ' ' + item.likelihood === bucket;
        return tab === 'All records' || (tab === 'Risks' && item.kind === 'Risk') || (tab === 'Issues' && item.kind === 'Issue') || (tab === 'Open' && item.state !== 'Resolved');
      }} />
  </>;
}

export function Changes(props: PageProps) {
  const { data, open, readOnly } = props;
  const [tab, setTab] = useState('Change requests');
  return <>
    <PageHeader title="Change Management" detail="Review change impact, record approval decisions, and track implementation." />
    <Tabs label="Governance views" values={['Change requests', 'Governance decisions', 'Decision history']} value={tab} onChange={setTab} />
    {tab === 'Change requests' && <Registry key="changes" {...props} collection="changes" customColumns={[
      ...columns.changes,
      ...(!readOnly ? [{ key: 'review', label: 'Review', render: (row: Entity) => {
        const record = row as Change;
        return record.decision === 'Pending' ? <Button variant="outline" size="small" onClick={() => open({ collection: 'changes', record })}>Review request</Button> : '—';
      } }] : []),
    ]} />}
    {tab === 'Governance decisions' && <Registry key="decisions" {...props} collection="decisions" />}
    {tab === 'Decision history' && <Panel title="Approval and governance history">
      <ActivityItems items={data.activity.filter(item => ['Change', 'Governance'].includes(item.category) || item.action === 'Reviewed a milestone')} data={data} />
    </Panel>}
  </>;
}

export function InfrastructurePage(props: PageProps) {
  const { data, params } = props;
  const [view, setView] = useState('All activities');
  const migration = data.infrastructure.filter(item => migrationKinds.includes(item.kind));
  const states = ['Planned', 'In progress', 'Completed', 'Failed'];
  const [status, setStatus] = useState('');
  return <>
    <PageHeader title="Infrastructure and Security" detail="Track migrations, modernization, patching, remediation, and hardening." />
    <div className="attention-strip checks">{states.map(state => <button type="button" key={state} aria-pressed={view === 'Migrations' && status === state}
      onClick={() => { setStatus(view === 'Migrations' && status === state ? '' : state); setView('Migrations'); }}>
      <Badge value={state} /><strong>{migration.filter(item => item.state === state).length}</strong>
    </button>)}</div>
    <Tabs label="Infrastructure views" values={['All activities', 'Migrations', 'Security work']} value={view}
      onChange={value => { setView(value); setStatus(''); }} />
    <Registry key={view + status} {...props} params={{ ...params, status }} collection="infrastructure"
      presets={view === 'Security work' ? { kind: 'Patching' } : undefined}
      restrict={row => {
        const item = row as Infrastructure;
        return view === 'All activities' || (view === 'Migrations' && migrationKinds.includes(item.kind))
          || (view === 'Security work' && ['Patching', 'Vulnerability remediation', 'Security hardening'].includes(item.kind));
      }} />
  </>;
}

export function Stakeholders(props: PageProps) {
  const { params, readOnly, open } = props;
  const [tab, setTab] = useState(params.tab === 'Escalations' ? 'Escalations' : 'Stakeholders');
  return <>
    <PageHeader title="Stakeholders and Escalations" detail="Coordinate decisions, assign follow-up work, and track SLA commitments." />
    <Tabs label="Stakeholder views" values={['Stakeholders', 'Meetings', 'Escalations']} value={tab} onChange={setTab} />
    {tab === 'Stakeholders' && <Registry key="stakeholders" {...props} collection="stakeholders" />}
    {tab === 'Meetings' && <Registry key="meetings" {...props} collection="meetings" customColumns={[
      ...columns.meetings,
      ...(!readOnly ? [{ key: 'createAction', label: 'Follow-up', render: (row: Entity) => {
        const meeting = row as Meeting;
        return <Button variant="outline" size="small" onClick={() => open({ collection: 'work', presets: {
          projectId: meeting.projectId, meetingId: meeting.id, kind: 'Meeting action',
        } })}><Plus size={14} />Add action</Button>;
      } }] : []),
    ]} />}
    {tab === 'Escalations' && <Registry key="escalations" {...props} collection="escalations" customColumns={[
      ...columns.escalations, { key: 'sla', label: 'SLA', render: row => {
        const item = row as Escalation;
        const met = item.state === 'Resolved' && item.completed <= item.due;
        const breached = item.state === 'Resolved' ? !met : item.due < dateOffset();
        return <Badge value={met ? 'SLA met' : breached ? 'SLA breached' : 'Pending'} />;
      } },
    ]} />}
  </>;
}
