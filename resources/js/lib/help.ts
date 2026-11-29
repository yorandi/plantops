/**
 * Help texts behind the "?" icons, in English source text. Translations live
 * in resources/js/lang/id.ts like every other UI string.
 */
export const help = {
    // Pages
    dashboard: {
        title: 'About the dashboard',
        points: [
            'A live overview of the plant; the numbers update on every visit.',
            'Availability is the share of time machines were running over the last 30 days.',
            'Click a stat card to open the matching list.',
        ],
    },
    machines: {
        title: 'Machine statuses',
        points: [
            'Running: producing normally.',
            'Down: stopped by a breakdown (unplanned downtime).',
            'Maintenance: stopped on purpose for service (planned downtime).',
            'Changing the status starts or ends a downtime record automatically.',
        ],
    },
    machineDetail: {
        title: 'About this machine',
        points: [
            'Availability is 100% minus the time stopped in the last 30 days.',
            'Report problem opens a corrective work order for this machine.',
            'Only supervisors and admins can edit machines; only admins can delete them.',
        ],
    },
    workOrders: {
        title: 'About work orders',
        points: [
            'Corrective: fixing a breakdown. Preventive: planned routine maintenance.',
            'Status flow: Open → In progress → Done.',
            'Use the tabs to see jobs assigned to you or jobs past their due date.',
            'Search by title or by number, e.g. WO-00012.',
        ],
    },
    workOrderForm: {
        title: 'Writing a good work order',
        points: [
            'Use a short title that names the symptom, e.g. "Hydraulic oil leak at main pump".',
            'In the description, note what happened, alarms shown and when it started.',
            'Assign a technician now or leave it for the supervisor.',
        ],
    },
    preventive: {
        title: 'How preventive maintenance works',
        points: [
            'Each schedule repeats one task every N days for one machine.',
            'The scheduler checks every hour and opens a work order on the due date.',
            'No duplicate is created while the previous work order is still open.',
            'Supervisors can run it by hand with the Generate button.',
        ],
    },

    // Dashboard sections
    stoppedMachines: {
        title: 'Machines stopped now',
        points: [
            'Every machine that is Down or in Maintenance right now.',
            'The timer counts from the moment its status changed.',
            'If no work order is handling it, create one from here.',
        ],
    },
    overdueWorkOrders: {
        title: 'Overdue work orders',
        points: ['Work orders past their due date that are not Done yet.', 'The oldest due date is on top, so the most urgent comes first.'],
    },
    downtimeChart: {
        title: 'Reading the downtime chart',
        points: [
            'Red: unplanned downtime (machine Down). Blue: planned downtime (Maintenance).',
            'Downtime is recorded automatically whenever a machine status changes.',
            'Hover a bar to see the hours and the number of stops.',
        ],
    },
    upcomingPreventive: {
        title: 'Preventive tasks this week',
        points: ['Preventive tasks due within the next 7 days.', 'A work order opens automatically on each due date.'],
    },

    // Work order detail
    statusUpdate: {
        title: 'Updating the status',
        points: [
            'Only the assigned technician or a supervisor can change the status.',
            'It moves one step at a time: Open → In progress → Done, or one step back.',
            'The comment is saved in the status history.',
            'Update the machine status in the same step, e.g. back to Running when the repair is done.',
        ],
    },
    statusHistory: {
        title: 'Status history',
        points: ['Every status change with who made it and when.', 'The history cannot be edited, so it works as an audit trail.'],
    },

    // Form fields
    assetCode: {
        title: 'Asset code',
        points: ['The unique code on the machine label, e.g. CNC-01.', 'Letters, numbers and dashes only; it is saved in capitals.'],
    },
    priority: {
        title: 'Choosing a priority',
        points: [
            'Critical: safety risk or the line is stopped.',
            'High: affects output, fix today.',
            'Medium: fix within a few days.',
            'Low: fix when there is time.',
        ],
    },
    interval: {
        title: 'Interval',
        points: ['Days between each preventive task, e.g. 7 for weekly or 30 for monthly.'],
    },
    nextDueDate: {
        title: 'Next due date',
        points: ['The day the next work order opens.', 'After that it moves forward by the interval automatically.'],
    },
    machineStatusField: {
        title: 'Machine status',
        points: ['Optional. Change it together with the work order, e.g. Down while repairing and Running when done.'],
    },
} satisfies Record<string, { title: string; points: string[] }>;

export type HelpTopic = keyof typeof help;
