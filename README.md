# Program Office

Program Office is an interview assessment app for managing IT infrastructure projects. It shows how a program manager plans work, handles risks and changes, and reports progress. Every saved management action records the actor, timestamp, project, and change in the Activity Log.

## Windows setup

Install [Git for Windows](https://git-scm.com/download/win) and [Node.js 22 LTS or 24 LTS](https://nodejs.org/en/download). Node.js includes npm. Open a new PowerShell window and check the installation.

```powershell
git --version
node --version
npm.cmd --version
```

Clone the GitHub repository, open the project folder, and install its locked dependencies.

```powershell
git clone 'https://github.com/rashmi-rane98/ProjectManagementApp.git'
Set-Location ProjectManagementApp
npm.cmd ci
```

### Configuration

- By default, Vite serves the application on your computer at port **5173**. The local settings and build plugins live in `vite.config.ts`.
- The app is ready to run after dependency installation. It uses sample records and browser LocalStorage for persistence.
- The default view is **Program Manager**. Use the role selector in the header to open **Executive Management**.
- If port 5173 is busy, run `npm.cmd run dev -- --port 5180` and open the URL printed in the terminal.

## Start the app

From the cloned repository folder, run the development server.

```powershell
npm.cmd run dev
```

Open [http://localhost:5173](http://localhost:5173) or the local URL printed in the terminal. Keep PowerShell open while using the app. Press **Ctrl+C** to stop it.

The first setup downloads dependencies. On first use, the browser loads a sample IT Infrastructure Modernization program with five projects. Changes persist in that browser profile at the same local URL. Use a private browser window to start a separate demo with fresh sample data.

To check TypeScript and create a production build, run the following.

```powershell
npm.cmd run build
npm.cmd run preview
```

Open the local URL printed by the preview command.

## Interview walkthrough

Use **Server Migration Phase 2** as the project throughout this walkthrough. Keep **Program Manager** selected until the final step.

1. **Dashboard and My Workspace.** Review the portfolio and open the manager’s queue of overdue work, approvals, priority risks, and SLA commitments.
2. **Projects.** Create Server Migration Phase 2 as a Waterfall project. Assign Arjun Mehta, enter scope, objectives, deliverables, and dates, and set its dependency to the existing Server Migration project.
3. **Tasks and Milestones.** In the project detail, add a task named **Validate rollback backups** and a milestone named **Approve cutover readiness**. Open the timeline to review the planned dates. The Board view uses Agile projects and sprint assignments.
4. **Resources.** Allocate Arjun in the project detail. Give him a 50% allocation during an interval that overlaps his existing 65% assignment. Open **Resources → Team capacity** to see the conflict.
5. **Risks and Issues.** Log a high-severity risk called **Backup recovery evidence may delay cutover**. Enter a mitigation owner, target date, and business impact. Create an issue when the validation fails, then use **Escalate issue** to assign an escalation owner and SLA deadline.
6. **Infrastructure and Security.** Add a Server migration activity. Set it to **In progress**, enter a blocker, and save. Edit it to update progress or clear the blocker. Open the project and update its overall progress and health.
7. **Change Management.** Submit **Move cutover by two business days**, then approve it with a rationale. Update the milestone date and record the review outcome when ready. Open **Decision history** to review the approval.
8. **Stakeholders and Escalations.** Add a service owner as a stakeholder, record the decision meeting, and use **Add action** to link a follow-up task. Review the escalation’s SLA deadline.
9. **Activity Log and Reports.** Filter the log to Server Migration Phase 2. Review project creation, task assignments, the risk, the escalation, progress changes, and the approval. In **Reports**, generate the CSV status report and verify its entry in the Activity Log.
10. **Executive Management.** Switch roles using the selector in the header. Review the updated project health, reports, and decision history in the read-only view. Refresh the page to confirm that the records and activity history persist.

## Technology and data

- React and TypeScript with Vite, Tailwind CSS, shadcn-style components built on Radix UI, Lucide icons, and Recharts.
- LocalStorage holds the program records and activity history. The role selector demonstrates two views of the same dataset. The sample manager is recorded as Rashmi.
- Portfolio progress is the average of project progress values. Milestone punctuality compares completion dates against planned dates. Resource utilization compares today's allocations against team capacity. SLA compliance uses resolved or already-overdue commitments.
- The app tracks infrastructure work, governance, and security remediation as project records.
