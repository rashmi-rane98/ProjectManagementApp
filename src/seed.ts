import { dateOffset as day, manager, type Activity, type Person, type Program, type Project, type WorkItem, type Risk, type Infrastructure } from './model';

const people: Person[] = [
  { id: 'p1', title: 'Arjun Mehta', role: 'Infrastructure Lead', capacity: 100, email: 'arjun@example.com' },
  { id: 'p2', title: 'Neha Sharma', role: 'Cloud Architect', capacity: 100, email: 'neha@example.com' },
  { id: 'p3', title: 'Vikram Rao', role: 'Virtualization Engineer', capacity: 100, email: 'vikram@example.com' },
  { id: 'p4', title: 'Priya Nair', role: 'Security Lead', capacity: 100, email: 'priya@example.com' },
  { id: 'p5', title: 'Sameer Kulkarni', role: 'Service Operations Lead', capacity: 80, email: 'sameer@example.com' },
];

export function createSeed(): Program {
  const projects: Project[] = [
    { id: 'server', title: 'Server Migration', ownerId: 'p1', method: 'Waterfall', state: 'Active', health: 'On track', progress: 76, start: day(-42), due: day(17), actualStart: day(-42), actualEnd: '', dependencyId: '', scope: 'Move 24 Windows Server workloads from legacy hosts to the new data centre.', objectives: 'Preserve service availability during cutover.', deliverables: 'Validated backups, migration waves, and handover checklist.' },
    { id: 'cloud', title: 'AWS Cloud Migration', ownerId: 'p2', method: 'Agile', state: 'Active', health: 'At risk', progress: 58, start: day(-31), due: day(24), actualStart: day(-30), actualEnd: '', dependencyId: 'server', scope: 'Rehost the analytics and reporting workloads in the AWS landing zone.', objectives: 'Reduce data centre dependency and improve recovery readiness.', deliverables: 'Pilot workload, sign-off on recovery, and production cutover.' },
    { id: 'vmware', title: 'VMware Modernization', ownerId: 'p3', method: 'Waterfall', state: 'Active', health: 'Delayed', progress: 42, start: day(-49), due: day(-2), actualStart: day(-45), actualEnd: '', dependencyId: '', scope: 'Refresh VMware clusters and validate capacity for business-critical workloads.', objectives: 'Restore supported lifecycle and failover capacity.', deliverables: 'Cluster refresh, failover tests, and operations handover.' },
    { id: 'security', title: 'Security Hardening', ownerId: 'p4', method: 'Agile', state: 'Active', health: 'On track', progress: 65, start: day(-20), due: day(21), actualStart: day(-20), actualEnd: '', dependencyId: '', scope: 'Roll out approved server baselines and remediate compliance exceptions.', objectives: 'Reach the agreed baseline coverage on in-scope servers.', deliverables: 'Hardening baseline, approved exceptions, and compliance evidence.' },
    { id: 'patch', title: 'Patch Management', ownerId: 'p5', method: 'Waterfall', state: 'Completed', health: 'On track', progress: 100, start: day(-26), due: day(-5), actualStart: day(-26), actualEnd: day(-6), dependencyId: '', scope: 'Coordinate the quarterly Windows Server patch cycle.', objectives: 'Close critical patch exceptions within the change window.', deliverables: 'Patch completion report and operations sign-off.' },
  ];
  const work: WorkItem[] = [
    { id: 'w1', title: 'Validate wave 2 backups', projectId: 'server', kind: 'Task', state: 'In progress', ownerId: 'p1', due: day(-1), completed: '', sprint: '', review: 'Pending', meetingId: '', notes: 'Capture restore evidence for the service owners.' },
    { id: 'w2', title: 'Wave 2 cutover readiness', projectId: 'server', kind: 'Milestone', state: 'To do', ownerId: 'p1', due: day(4), completed: '', sprint: '', review: 'Pending', meetingId: '', notes: 'Review readiness with operations.' },
    { id: 'w3', title: 'AWS pilot acceptance', projectId: 'cloud', kind: 'Milestone', state: 'In progress', ownerId: 'p2', due: day(7), completed: '', sprint: 'Sprint 3', review: 'Pending', meetingId: '', notes: 'Verify recovery and production monitoring.' },
    { id: 'w4', title: 'Confirm firewall approval', projectId: 'cloud', kind: 'Meeting action', state: 'Blocked', ownerId: 'p2', due: day(-1), completed: '', sprint: 'Sprint 3', review: 'Pending', meetingId: 'm1', notes: 'Network operations to confirm the review window.' },
    { id: 'w5', title: 'Complete cluster failover test', projectId: 'vmware', kind: 'Milestone', state: 'Blocked', ownerId: 'p3', due: day(-3), completed: '', sprint: '', review: 'Follow-up required', meetingId: '', notes: 'Awaiting replacement host memory.' },
    { id: 'w6', title: 'Review baseline compliance evidence', projectId: 'security', kind: 'Milestone', state: 'To do', ownerId: 'p4', due: day(11), completed: '', sprint: 'Sprint 2', review: 'Pending', meetingId: '', notes: 'Collect exceptions and compensating controls.' },
    { id: 'w7', title: 'Close quarterly patch window', projectId: 'patch', kind: 'Milestone', state: 'Done', ownerId: 'p5', due: day(-5), completed: day(-6), sprint: '', review: 'Accepted', meetingId: '', notes: 'All service owners signed off.' },
    { id: 'w8', title: 'Complete landing zone checks', projectId: 'cloud', kind: 'Task', state: 'Done', ownerId: 'p2', due: day(-9), completed: day(-9), sprint: 'Sprint 2', review: 'Pending', meetingId: '', notes: 'Operations accepted the pilot environment.' },
  ];
  const risks: Risk[] = [
    { id: 'r1', title: 'Firewall review may delay pilot', projectId: 'cloud', kind: 'Risk', severity: 'High', likelihood: 'Likely', priority: 'High', state: 'In treatment', ownerId: 'p2', description: 'The review queue is at capacity this week.', impact: 'Pilot acceptance and cutover may move by one week.', plan: 'Secure an expedited review slot and prepare a fallback cutover window.', due: day(2) },
    { id: 'r2', title: 'Cluster capacity below failover threshold', projectId: 'vmware', kind: 'Issue', severity: 'Critical', likelihood: 'Likely', priority: 'Urgent', state: 'Open', ownerId: 'p3', description: 'One refreshed host is unavailable.', impact: 'Failover acceptance is blocked.', plan: 'Replace memory and rerun acceptance checks.', due: day(-2) },
    { id: 'r3', title: 'Patch support window coverage', projectId: 'patch', kind: 'Risk', severity: 'Medium', likelihood: 'Possible', priority: 'Medium', state: 'Resolved', ownerId: 'p5', description: 'Weekend support coverage needed confirmation.', impact: 'Potential delay responding to service regressions.', plan: 'Confirm primary and backup coverage before launch.', due: day(-9) },
    { id: 'r4', title: 'Baseline exception documentation incomplete', projectId: 'security', kind: 'Issue', severity: 'Medium', likelihood: 'Possible', priority: 'Medium', state: 'In treatment', ownerId: 'p4', description: 'Two services need exception sign-off.', impact: 'Compliance evidence remains open.', plan: 'Obtain approval and capture evidence.', due: day(6) },
    { id: 'r5', title: 'Legacy dependency ownership unclear', projectId: 'server', kind: 'Risk', severity: 'Medium', likelihood: 'Possible', priority: 'Medium', state: 'Open', ownerId: 'p1', description: 'Two batch jobs have incomplete ownership records.', impact: 'Potential disruption to overnight reporting.', plan: 'Confirm business contacts before wave 2.', due: day(3) },
  ];
  const infrastructure: Infrastructure[] = [
    { id: 'i1', title: 'Windows workloads · wave 1', projectId: 'server', kind: 'Server migration', ownerId: 'p1', due: day(-8), progress: 100, state: 'Completed', blockers: '' },
    { id: 'i2', title: 'Windows workloads · wave 2', projectId: 'server', kind: 'Server migration', ownerId: 'p1', due: day(9), progress: 70, state: 'In progress', blockers: 'Backup evidence awaiting review.' },
    { id: 'i3', title: 'Production reporting cutover', projectId: 'cloud', kind: 'Cloud migration', ownerId: 'p2', due: day(17), progress: 0, state: 'Planned', blockers: 'Depends on pilot sign-off.' },
    { id: 'i4', title: 'Analytics pilot rollback', projectId: 'cloud', kind: 'Cloud migration', ownerId: 'p2', due: day(-2), progress: 35, state: 'Failed', blockers: 'Network prerequisite was missed.' },
    { id: 'i5', title: 'VMware host refresh', projectId: 'vmware', kind: 'Modernization', ownerId: 'p3', due: day(5), progress: 45, state: 'In progress', blockers: 'Replacement memory is pending.' },
    { id: 'i6', title: 'Quarterly Windows patches', projectId: 'patch', kind: 'Patching', ownerId: 'p5', due: day(-5), progress: 100, state: 'Completed', blockers: '' },
    { id: 'i7', title: 'Remediate critical server findings', projectId: 'security', kind: 'Vulnerability remediation', ownerId: 'p4', due: day(8), progress: 80, state: 'In progress', blockers: '' },
    { id: 'i8', title: 'Deploy server baseline', projectId: 'security', kind: 'Security hardening', ownerId: 'p4', due: day(15), progress: 60, state: 'In progress', blockers: 'Two compliance exceptions under review.' },
  ];
  const examples = [
    ['Risk and Issue', 'Identified a risk', 'cloud', 'r1', 'Recorded the firewall review as a risk to pilot acceptance.'],
    ['Infrastructure', 'Updated migration progress', 'server', 'i2', 'Updated wave 2 progress from 55% to 70%.'],
    ['Resource', 'Assigned a resource', 'cloud', 'a2', 'Allocated Neha Sharma at 80% for the AWS pilot.'],
    ['Escalation', 'Escalated an issue', 'vmware', 'e1', 'Assigned the cluster capacity escalation to Vikram Rao.'],
    ['Change', 'Approved a change request', 'patch', 'c2', 'Approved the maintenance window after coverage was confirmed.'],
    ['Project', 'Created a project', 'server', 'server', 'Created the Server Migration project and set the initial delivery dates.'],
  ];
  const activity: Activity[] = examples.map(([category, action, projectId, recordId, detail], index) => ({
    id: 'seed-' + index, at: new Date(Date.now() - (index + 1) * 5 * 3600000).toISOString(), actor: manager,
    category, action, projectId, recordId, detail,
  }));
  return {
    version: 1, projects, work, people, risks, infrastructure, activity,
    allocations: [
      { id: 'a1', title: 'Cutover readiness lead', projectId: 'server', ownerId: 'p1', percent: 65, start: day(-20), due: day(17) },
      { id: 'a2', title: 'Cloud pilot delivery', projectId: 'cloud', ownerId: 'p2', percent: 80, start: day(-25), due: day(24) },
      { id: 'a3', title: 'Network cutover support', projectId: 'server', ownerId: 'p2', percent: 30, start: day(-5), due: day(9) },
      { id: 'a4', title: 'Cluster refresh', projectId: 'vmware', ownerId: 'p3', percent: 75, start: day(-20), due: day(12) },
      { id: 'a5', title: 'Baseline rollout', projectId: 'security', ownerId: 'p4', percent: 70, start: day(-20), due: day(21) },
    ],
    changes: [
      { id: 'c1', title: 'Extend AWS pilot validation', projectId: 'cloud', ownerId: 'p2', justification: 'Allow a full recovery rehearsal after the firewall review.', impact: 'Moves acceptance by two business days.', decision: 'Pending', rationale: '', implementation: 'Not started', due: day(4) },
      { id: 'c2', title: 'Move patching to Saturday window', projectId: 'patch', ownerId: 'p5', justification: 'Avoid month-end close.', impact: 'Requires weekend support coverage.', decision: 'Approved', rationale: 'Operations confirmed weekend coverage.', implementation: 'Implemented', due: day(-8) },
    ],
    decisions: [{ id: 'd1', title: 'Stage pilot before production cutover', projectId: 'cloud', ownerId: 'p2', date: day(-7), outcome: 'Proceed with one reporting workload. Production depends on the recovery evidence.' }],
    stakeholders: [{ id: 's1', title: 'Anita Desai', projectId: 'cloud', role: 'Business Sponsor', email: 'anita@example.com', notes: 'Receives the weekly steering update.' }, { id: 's2', title: 'Rahul Sen', projectId: 'server', role: 'Operations Service Owner', email: 'rahul@example.com', notes: 'Approves service handover.' }],
    meetings: [{ id: 'm1', title: 'Cloud pilot readiness review', projectId: 'cloud', stakeholderId: 's1', date: day(-3), notes: 'Reviewed the pilot dependency and cutover window.', outcome: 'Obtain the firewall review before confirming acceptance.' }],
    escalations: [
      { id: 'e1', title: 'Restore cluster failover capacity', projectId: 'vmware', issueId: 'r2', ownerId: 'p3', due: day(-1), completed: '', state: 'In progress', resolution: 'Vendor has confirmed replacement dispatch.' },
      { id: 'e2', title: 'Confirm service support commitment', projectId: 'patch', issueId: '', ownerId: 'p5', due: day(-6), completed: day(-8), state: 'Resolved', resolution: 'Primary and backup support leads confirmed.' },
    ],
  };
}
