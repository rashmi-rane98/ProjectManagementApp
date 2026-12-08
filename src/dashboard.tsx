import {
  Activity as ActivityIcon, AlertTriangle, CalendarClock, CheckCheck, CircleGauge, ClipboardCheck, Clock3,
  Download, FolderKanban, GitPullRequest, HardDrive, ListChecks, Plus, ShieldCheck, UsersRound,
} from 'lucide-react';
import { useId, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  formatDate, formatTime, getMetrics, migrationKinds, percent, personName, projectName, resourceLoad,
  type Activity, type Program, type WorkItem,
} from './model';
import { projectChoices, type Navigate } from './navigation';
import type { PageProps } from './registry';
import { Badge, Button, Empty, Filter, LinkAction, PageHeader, Panel, Progress, Stat } from './ui';

type NavigationProps = PageProps & { navigate: Navigate };
const healthColors = [
  { name: 'On track', fill: '#169c72' }, { name: 'At risk', fill: '#e7a32f' }, { name: 'Delayed', fill: '#db5971' },
] as const;
const showPercent = (value: number | null) => value === null ? '—' : value + '%';

export function ActivityItems({ items, data, compact = false }: { items: Activity[]; data: Program; compact?: boolean }) {
  if (!items.length) return <Empty title="No activity to show" detail="Management actions appear here after they are saved." />;
  return <ol className="activity-list">{items.map(item => <li key={item.id}>
    <span className="activity-icon"><ActivityIcon size={16} aria-hidden /></span>
    <div className="activity-text">
      <strong>{item.action}</strong>
      <p>{item.actor} <span>·</span> {projectName(data, item.projectId)}</p>
      {!compact && <p className="activity-detail">{item.detail}</p>}
    </div>
    <time dateTime={item.at}>{formatTime(item.at)}</time>
  </li>)}</ol>;
}

function MilestoneItems({ data, items, onSelect }: { data: Program; items: WorkItem[]; onSelect: (item: WorkItem) => void }) {
  if (!items.length) return <Empty title="No upcoming milestones" detail="Milestones due in the next 14 days will appear here." />;
  return <ul className="milestone-list">{items.map(item => <li key={item.id}>
    <button type="button" onClick={() => onSelect(item)}>
      <span className="item-icon tone-purple"><CalendarClock size={17} aria-hidden /></span>
      <span className="item-copy"><strong>{item.title}</strong><small>{projectName(data, item.projectId)}</small></span>
      <time dateTime={item.due}>{formatDate(item.due)}</time>
    </button>
  </li>)}</ul>;
}

export function Dashboard({ data, navigate, readOnly, open }: NavigationProps) {
  const metrics = getMetrics(data);
  const [selectedHealth, setSelectedHealth] = useState('');
  const health = healthColors.map(item => ({
    ...item, count: data.projects.filter(project => project.health === item.name).length,
  }));
  const projectList = selectedHealth ? data.projects.filter(project => project.health === selectedHealth) : data.projects;
  const chartLabel = useId();
  function openWork(item: WorkItem) { open({ collection: 'work', record: item, readOnly }); }

  return <>
    <PageHeader title={readOnly ? 'Executive Dashboard' : 'Program Dashboard'}
      detail={readOnly ? 'Review portfolio delivery, open commitments, and management activity.' : 'Monitor delivery health and focus on work that needs your attention.'}
      action={!readOnly && <Button onClick={() => open({ collection: 'projects' })}><Plus size={18} aria-hidden />New project</Button>} />
    <div className="stats-grid">
      <Stat icon={FolderKanban} title="Total projects" value={data.projects.length} detail={metrics.active + ' active · ' + metrics.completed + ' completed'} onClick={() => navigate('projects')} />
      <Stat icon={CircleGauge} title="Overall progress" value={showPercent(metrics.progress)} detail="Average across all projects" color="blue" onClick={() => navigate('reports')} />
      <Stat icon={AlertTriangle} title="Open risks and issues" value={metrics.openRisks.length + metrics.openIssues.length} detail={metrics.openRisks.length + ' risks · ' + metrics.openIssues.length + ' issues'} color="amber" onClick={() => navigate('risks', { tab: 'Open' })} />
      <Stat icon={ShieldCheck} title="SLA compliance" value={showPercent(metrics.sla)} detail="Resolved or due commitments" color="green" onClick={() => navigate('stakeholders', { tab: 'Escalations' })} />
    </div>

    <div className="dashboard-grid wide-left">
      <Panel title="Project delivery" detail="Health and progress across the program"
        action={<LinkAction label="All projects" onClick={() => navigate('projects', { status: selectedHealth })} />}>
        <div className="table-wrap dashboard-table"><table><thead><tr><th scope="col">Project</th><th scope="col">Status</th><th scope="col">Health</th><th scope="col">Progress</th></tr></thead>
          <tbody>{projectList.map(project => <tr key={project.id}><td>
            <button className="record-link" type="button" onClick={() => navigate('projects', { id: project.id })}>
              <span className="project-icon"><FolderKanban size={16} aria-hidden /></span>
              <span><strong>{project.title}</strong><small>{personName(data, project.ownerId)}</small></span>
            </button></td><td><Badge value={project.state} /></td><td><Badge value={project.health} /></td>
            <td><Progress value={project.progress} label={project.title + ' progress'} /></td></tr>)}</tbody>
        </table></div>
        {!projectList.length && <Empty title="No projects in this view" detail="Select another health category to see its projects." />}
      </Panel>
      <Panel title="Project health" detail="Select a status to filter project delivery">
        <div className="donut" aria-describedby={chartLabel}>
          <ResponsiveContainer width="100%" height={178}>
            <PieChart><Pie data={health} dataKey="count" nameKey="name" innerRadius={58} outerRadius={79} paddingAngle={3}
              cornerRadius={4} stroke="none" isAnimationActive={false}
              onClick={entry => setSelectedHealth(current => current === entry.name ? '' : String(entry.name))}>
              {health.map(item => <Cell key={item.name} fill={item.fill} opacity={!selectedHealth || selectedHealth === item.name ? 1 : 0.25} />)}
            </Pie><Tooltip /></PieChart>
          </ResponsiveContainer>
          <div className="donut-label" aria-hidden><strong>{data.projects.length}</strong><span>Projects</span></div>
        </div>
        <div className="legend" id={chartLabel}>{health.map(item => <button key={item.name} type="button"
          aria-pressed={selectedHealth === item.name}
          onClick={() => setSelectedHealth(current => current === item.name ? '' : item.name)}>
          <span className="legend-key" style={{ background: item.fill }} /><span>{item.name}</span><strong>{item.count}</strong>
        </button>)}</div>
      </Panel>
    </div>

    <div className="attention-strip">
      <button type="button" onClick={() => navigate('work', { status: 'Overdue' })}><Clock3 size={18} /><span><strong>{metrics.overdue.length}</strong> overdue work items</span></button>
      <button type="button" onClick={() => navigate('changes', { status: 'Pending' })}><ClipboardCheck size={18} /><span><strong>{metrics.pending.length}</strong> pending approvals</span></button>
      <button type="button" onClick={() => navigate('workspace')}><CalendarClock size={18} /><span><strong>{metrics.upcoming.length}</strong> milestones due in 14 days</span></button>
    </div>
    <div className="dashboard-grid">
      <Panel title="Upcoming milestones" detail="Due in the next 14 days"><MilestoneItems data={data} items={metrics.upcoming.slice(0, 5)} onSelect={openWork} /></Panel>
      <Panel title="Recent management activity" action={<LinkAction label="Activity log" onClick={() => navigate('activity')} />}>
        <ActivityItems items={data.activity.slice(0, 4)} data={data} compact />
      </Panel>
    </div>
  </>;
}

export function Workspace({ data, readOnly, navigate, open }: NavigationProps) {
  const metrics = getMetrics(data);
  const items = [
    ...metrics.overdue.map(record => ({ collection: 'work' as const, record, label: 'Overdue work', status: 'Overdue' })),
    ...metrics.pending.map(record => ({ collection: 'changes' as const, record, label: 'Change approval', status: 'Pending' })),
    ...[...metrics.openRisks, ...metrics.openIssues].filter(record => ['Critical', 'High'].includes(record.severity))
      .map(record => ({ collection: 'risks' as const, record, label: record.kind, status: record.severity })),
    ...data.escalations.filter(record => record.state !== 'Resolved')
      .map(record => ({ collection: 'escalations' as const, record, label: 'SLA commitment', status: record.state })),
  ];
  return <>
    <PageHeader title="My Workspace" detail="Review approvals, overdue work, priorities, and commitments in one place." />
    <div className="stats-grid">
      <Stat icon={Clock3} title="Overdue work" value={metrics.overdue.length} color="red" onClick={() => navigate('work', { status: 'Overdue' })} />
      <Stat icon={ClipboardCheck} title="Pending approvals" value={metrics.pending.length} color="amber" onClick={() => navigate('changes', { status: 'Pending' })} />
      <Stat icon={CalendarClock} title="Upcoming milestones" value={metrics.upcoming.length} onClick={() => navigate('work', { tab: 'Timeline' })} />
      <Stat icon={ShieldCheck} title="Escalations in progress" value={data.escalations.filter(record => record.state !== 'Resolved').length} color="blue" onClick={() => navigate('stakeholders', { tab: 'Escalations' })} />
    </div>
    <div className="dashboard-grid wide-left">
      <Panel title="Needs attention">
        {!items.length ? <Empty title="No outstanding items" detail="New work and approvals will appear here." /> : <ul className="milestone-list">
          {items.map(({ collection, record, label, status }) => <li key={record.id}><button type="button" onClick={() => open({ collection, record, readOnly })}>
            <span className="item-icon tone-purple"><ListChecks size={17} aria-hidden /></span>
            <span className="item-copy"><strong>{record.title}</strong><small>{label} · {projectName(data, record.projectId)}</small></span>
            <Badge value={status} /><time dateTime={record.due}>{formatDate(record.due)}</time>
          </button></li>)}
        </ul>}
      </Panel>
      <Panel title="Upcoming milestones"><MilestoneItems data={data} items={metrics.upcoming}
        onSelect={record => open({ collection: 'work', record, readOnly })} /></Panel>
    </div>
  </>;
}

export function ActivityPage({ data, params }: PageProps) {
  const [project, setProject] = useState(params.project ?? '');
  const [category, setCategory] = useState('');
  const [from, setFrom] = useState('');
  const [through, setThrough] = useState('');
  const categories = [...new Set(data.activity.map(item => item.category))].sort();
  const localDate = (time: string) => {
    const date = new Date(time);
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  };
  const filtered = data.activity.filter(item => (!project || item.projectId === project) && (!category || category === item.category)
    && (!from || localDate(item.at) >= from) && (!through || localDate(item.at) <= through));
  return <>
    <PageHeader title="Activity Log" detail="See who acted, when they acted, and what changed." />
    <Panel title="Management timeline" detail={filtered.length + (filtered.length === 1 ? ' activity' : ' activities')}>
      <div className="table-toolbar table-filters">
        <Filter label="Filter by project" value={project} onChange={setProject} choices={projectChoices(data.projects)} />
        <Filter label="Filter by activity type" value={category} onChange={setCategory}
          choices={[{ value: '', label: 'All activity types' }, ...categories.map(value => ({ value, label: value }))]} />
        <label className="date-filter">From<input type="date" value={from} onChange={event => setFrom(event.target.value)} /></label>
        <label className="date-filter">Through<input type="date" min={from || undefined} value={through} onChange={event => setThrough(event.target.value)} /></label>
      </div>
      <ActivityItems items={filtered} data={data} />
    </Panel>
  </>;
}

function Chart({ rows, label }: { rows: { name: string; count: number; fill: string }[]; label: string }) {
  return <div className="bar-chart" aria-label={label + '. ' + rows.map(row => row.name + ' ' + row.count).join(', ')} role="group">
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={rows} margin={{ top: 14, right: 12, bottom: 4, left: -18 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" /><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} interval={0} />
        <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11 }} /><Tooltip cursor={{ fill: 'var(--canvas)' }} />
        <Bar name="Records" dataKey="count" radius={[5, 5, 0, 0]} maxBarSize={48} isAnimationActive={false}>
          {rows.map(row => <Cell key={row.name} fill={row.fill} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>;
}

export function Reports({ data, readOnly, navigate, onGenerate }: NavigationProps & { onGenerate: (rows: string[][]) => void }) {
  const metrics = getMetrics(data);
  const allocation = percent(data.people.reduce((total, person) => total + resourceLoad(data, person).current, 0),
    data.people.reduce((total, person) => total + person.capacity, 0));
  const changes = ['Pending', 'Approved', 'Rejected'].map((name, index) => ({
    name, count: data.changes.filter(change => change.decision === name).length, fill: ['#e7a32f', '#169c72', '#db5971'][index],
  }));
  const migrations = ['Planned', 'In progress', 'Completed', 'Failed'].map((name, index) => ({
    name, count: data.infrastructure.filter(item => migrationKinds.includes(item.kind) && item.state === name).length,
    fill: ['#9fa7be', '#6857cf', '#169c72', '#db5971'][index],
  }));
  const reportStats = [
    { title: 'Project completion', value: showPercent(metrics.completion), icon: CheckCheck, color: 'green' },
    { title: 'Milestones on time', value: showPercent(metrics.onTime), icon: CalendarClock, color: 'purple' },
    { title: 'Risks closed', value: showPercent(metrics.mitigation), icon: AlertTriangle, color: 'amber' },
    { title: 'Resource utilization', value: showPercent(allocation), icon: UsersRound, color: 'blue' },
    { title: 'SLA compliance', value: showPercent(metrics.sla), icon: ShieldCheck, color: 'green' },
    { title: 'Migration progress', value: showPercent(metrics.migration), icon: HardDrive, color: 'purple' },
    { title: 'Open issues', value: metrics.openIssues.length, detail: metrics.resolvedIssues + ' resolved', icon: ListChecks, color: 'red' },
    { title: 'Pending changes', value: metrics.pending.length, icon: GitPullRequest, color: 'amber' },
  ];
  const recentDecisions = data.activity.filter(item => ['Change', 'Governance'].includes(item.category)).slice(0, 5);
  const reportRows = [
    ['Metric', 'Value'], ...reportStats.map(item => [item.title, String(item.value)]),
    ['Resolved issues', String(metrics.resolvedIssues)],
    ...changes.map(item => ['Changes ' + item.name.toLowerCase(), String(item.count)]),
    ...migrations.map(item => ['Migrations ' + item.name.toLowerCase(), String(item.count)]),
    [], ['Recent management decision', 'Project', 'Actor', 'Timestamp', 'Details'],
    ...recentDecisions.map(item => [item.action, projectName(data, item.projectId), item.actor, item.at, item.detail]),
  ];
  return <>
    <PageHeader title="Reports" detail="Track delivery, governance, service commitments, and team capacity."
      action={!readOnly && <Button onClick={() => onGenerate(reportRows)}><Download size={17} aria-hidden />Generate status report</Button>} />
    <div className="stats-grid">{reportStats.map(item => <Stat key={item.title} {...item} />)}</div>
    <div className="dashboard-grid">
      <Panel title="Change request status"><Chart rows={changes} label="Change request status" /></Panel>
      <Panel title="Migration status"><Chart rows={migrations} label="Migration status" /></Panel>
    </div>
    <Panel title="Recent management decisions" action={<LinkAction label="View history" onClick={() => navigate('activity')} />}>
      <ActivityItems data={data} items={recentDecisions} />
    </Panel>
  </>;
}
