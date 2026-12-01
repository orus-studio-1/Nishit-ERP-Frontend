/**
 * Tooltip wording for the whole website: the single source of truth.
 *
 * Style (see docs/TOOLTIPS.md):
 *   - Say what the control does, starting with a verb: "Save your changes".
 *   - One short line (about 60 characters). Use a second line ("\n") only when one line
 *     cannot explain it, e.g. what happens to a document after Submit.
 *   - Sentence case, no full stop.
 *
 * The global tooltip layer looks texts up here, so most buttons get a tooltip without any
 * code on the page. Give a control an explicit `tooltip` prop (or `data-tip`) when its
 * meaning is specific to that screen.
 *
 * Keep this file free of imports: it is loaded by tests and scripts with plain Node.
 */

/** Sidebar pages, keyed by route. Every route in sidebarNav.ts must have an entry (checked by scripts/check-tooltips.mjs). */
export const NAV_TIPS: Record<string, string> = {
  '/dashboard': 'Key figures and alerts for your company at a glance',
  '/mails': 'Read and reply to your connected Gmail',

  '/accounting/accounts': 'Your ledger accounts and their balances',
  '/accounting/journal-entries': 'Record manual debit and credit entries',
  '/accounting/fiscal-years': 'Financial years and their monthly periods',
  '/accounting/cost-centers': 'Track income and expenses by department or branch',
  '/accounting/budgets': 'Set spending limits and compare them with actuals',
  '/accounting/bank-reconciliation': 'Match bank statement lines with your books',
  '/accounting/automation': 'Journal templates and recurring entries',
  '/accounting/reports': 'Trial balance, P&L, balance sheet and ledgers',

  '/inventory/products': 'Items and services you buy, stock or sell',
  '/inventory/categories': 'Group items for reports and pricing',
  '/inventory/warehouses': 'Stores and locations that hold stock',
  '/inventory/stock-entries': 'Receive, issue or move stock by hand',
  '/inventory/stock-movements': 'Every stock in and out, with its source',
  '/inventory/pricing': 'Price lists and pricing rules',
  '/inventory/reconciliations': 'Correct system stock to match a physical count',
  '/inventory/transfers': 'Send stock from one warehouse to another',
  '/inventory/traceability': 'Follow batches and serial numbers end to end',
  '/inventory/reports/advanced': 'Reorder alerts, expiring batches and stock checks',
  '/inventory/settings': 'Defaults for valuation, negative stock and units',
  '/inventory/reports/stock-balance': 'Current quantity and value per item and warehouse',
  '/inventory/reports/stock-ledger': 'Running stock history for an item',
  '/inventory/reports/projected-stock': 'Expected stock after open orders',
  '/inventory/reports/reserved-stock': 'Stock held back for sales orders',
  '/inventory/reports/warehouse-valuation': 'Stock value by item and warehouse',
  '/inventory/reports/item-wise-sales': 'Quantity and value sold per item',
  '/inventory/reports/gross-profit': 'Margin per item after cost of goods',
  '/inventory/reports/slow-moving-stock': 'Items that have not moved for a while',

  '/hr/desk': 'HR tasks and approvals waiting for you',
  '/hr/my-profile': 'Your employee details, leave and payslips',
  '/hr/employees': 'Employee records and job details',
  '/hr/departments': 'Departments and who heads them',
  '/hr/positions': 'Job positions and designations',
  '/hr/attendance': 'Daily attendance and check-ins',
  '/hr/shifts': 'Shift timings and rosters',
  '/hr/leave': 'Apply for, approve and track leave',
  '/hr/leave-setup': 'Leave types, policies and allocations',
  '/hr/leave-ledger': 'Leave credited and used per employee',
  '/hr/lifecycle': 'Joining, transfers, promotions and exits',
  '/hr/salary-structures': 'Salary components and pay structures',
  '/hr/payroll-entries': 'Run payroll for a period',
  '/hr/salary-slips': 'Monthly payslips per employee',
  '/hr/payroll': 'Payroll summary and payouts',

  '/crm/dashboard': 'Pipeline, conversions and team performance',
  '/crm/leads': 'Potential customers to follow up',
  '/customers': 'Customer records, contacts and balances',
  '/crm/imports': 'Upload leads from a spreadsheet',
  '/crm/organizations': 'Companies your leads and contacts belong to',
  '/crm/opportunities': 'Deals in progress and their stage',
  '/crm/activities': 'Calls, meetings and follow-ups',
  '/crm/assignment-rules': 'Decide who gets new leads automatically',
  '/crm/reports': 'Lead and opportunity reports',
  '/crm/settings': 'CRM stages, sources and defaults',

  '/sales/enquiries': 'Enquiries, quotations and orders for each customer',
  '/sales/fulfilment': 'Deliver and invoice confirmed orders',
  '/sales/reports': 'Sales performance reports',
  '/sales/settings': 'Sales numbering, terms and defaults',

  '/invoicing/sales-invoices': 'Bills you raise to customers',
  '/invoicing/payments': 'Money received against invoices',
  '/invoicing/payment-entries': 'Receipts and payments, with allocations',
  '/invoicing/delivery-notes': 'Goods sent to customers',
  '/invoicing/credit-notes': 'Returns and reductions on customer invoices',
  '/invoicing/tax-templates': 'GST and other tax rates applied on invoices',
  '/invoicing/ledger': 'Customer-wise account statement',
  '/invoicing/print-formats': 'Layouts used when printing documents',
  '/invoicing/subscriptions': 'Invoices raised automatically on a schedule',
  '/invoicing/reports/aging': 'Unpaid invoices grouped by how overdue they are',
  '/invoicing/reports/outstanding': 'What each customer still owes',
  '/invoicing/reports/revenue-by-customer': 'Revenue earned from each customer',
  '/invoicing/reports/revenue-by-item': 'Revenue earned from each item',
  '/invoicing/reports/revenue-by-period': 'Revenue trend month by month',

  '/procurement/dashboard': 'Buying status, delays and spend at a glance',
  '/procurement/material-requests': 'Ask for items to be bought or moved',
  '/procurement/rfqs': 'Ask suppliers to quote, then compare offers',
  '/procurement/supplier-quotations': 'Prices and terms offered by suppliers',
  '/procurement/blanket-purchase-orders': 'Long-term agreements released in parts',
  '/procurement/purchase-orders': 'Orders placed with suppliers',
  '/procurement/purchase-receipts': 'Goods received against purchase orders',
  '/procurement/quality-inspections': 'Check received goods before accepting them',
  '/procurement/landed-cost-vouchers': 'Add freight and duties to the cost of received goods',
  '/procurement/purchase-invoices': 'Bills from suppliers, matched to orders and receipts',
  '/procurement/supplier-payments': 'Money paid to suppliers',
  '/procurement/payment-terms': 'Credit days and instalment rules',
  '/procurement/supplier-items': "Suppliers' own codes for your items",
  '/procurement/communications': 'Emails and messages with suppliers',
  '/procurement/tracker': 'Follow each purchase from request to payment',
  '/procurement/reports': 'Purchase, supplier and spend reports',
  '/procurement/settings': 'Tolerances, approvals and buying defaults',

  '/incentives': 'Sales incentive schemes and payouts',
  '/projects': 'Projects, tasks and milestones',
  '/suppliers': 'Supplier records, contacts and balances',

  '/settings': 'Your profile, password and preferences',
  '/settings/organization': 'Company details, branches, GST and approvals',
  '/settings/access': 'Users, roles and permissions',
  '/settings/tally': 'Sync sales and purchase vouchers from Tally',
  '/audit-trail': 'Who changed what, and when',
};

/** Sidebar module groups (the expandable headings). */
export const GROUP_TIPS: Record<string, string> = {
  Accounting: 'Ledgers, journals and financial reports',
  Inventory: 'Items, stock and warehouses',
  HR: 'Employees, attendance, leave and payroll',
  CRM: 'Leads, customers and deals',
  Sales: 'Enquiries, quotations and orders',
  Invoicing: 'Customer invoices, payments and receivables',
  Procurement: 'Buying, from request to supplier payment',
  Incentives: 'Sales incentive schemes',
  Settings: 'Company, users and your preferences',
};

/** Meaning of document and record statuses (shown on status badges). */
export const STATUS_TIPS: Record<string, string> = {
  ACTIVE: 'In use',
  INACTIVE: 'Switched off; not offered for new entries',
  DRAFT: 'Not posted yet; can still be edited',
  SUBMITTED: 'Posted to the books; no longer editable',
  SENT: 'Sent to the other party',
  CONFIRMED: 'Confirmed and ready to fulfil',
  PROCESSING: 'Being worked on',
  SHIPPED: 'Dispatched to the customer',
  DELIVERED: 'Received by the customer',
  PARTIAL: 'Partly completed or partly paid',
  PAID: 'Fully paid',
  UNPAID: 'Nothing paid yet',
  OVERDUE: 'Past its due date and not fully paid',
  CANCELLED: 'Cancelled; its effect has been reversed',
  ACCEPTED: 'Accepted by the other party',
  REJECTED: 'Rejected',
  EXPIRED: 'Validity date has passed',
  RECEIVING: 'Goods are being received',
  RECEIVED: 'All goods received',
  NEW: 'Not contacted yet',
  CONTACTED: 'First contact made',
  QUALIFIED: 'Likely to buy; worth pursuing',
  UNQUALIFIED: 'Not a fit for now',
  CONVERTED: 'Turned into a customer or deal',
  PENDING: 'Waiting for action',
  APPROVED: 'Approved',
  OPEN: 'Open and in progress',
  CLOSED: 'Closed; no further changes expected',
  COMPLETED: 'Finished',
  FAILED: 'Did not complete; check the details',
  ON_HOLD: 'Paused for now',
  CREDITED: 'Settled by a credit note',
  MATCHED: 'Invoice matches the order and receipt',
  EXCEPTION: 'Does not match the order or receipt; needs review',
  APPROVED_EXCEPTION: 'Mismatch approved by an authorised user',
  PO_CREATED: 'Purchase order already created',
  PENDING_APPROVAL: 'Waiting for approval',
  PROSPECTING: 'Early stage: finding out what they need',
  QUALIFICATION: 'Checking budget, need and decision maker',
  PROPOSAL: 'Quotation or proposal sent',
  NEGOTIATION: 'Discussing price and terms',
  CLOSED_WON: 'Deal won',
  CLOSED_LOST: 'Deal lost',
  ON_LEAVE: 'Currently on approved leave',
  TERMINATED: 'No longer with the company',
  PROBATION: 'In the probation period',
  PLANNING: 'Being planned; work not started',
  TODO: 'Not started yet',
  IN_PROGRESS: 'Work in progress',
  IN_REVIEW: 'Done and waiting for review',
  DONE: 'Finished',
  POSTED: 'Posted to the ledger',
  RUNNING: 'Calculation in progress',
  SUPERSEDED: 'Replaced by a newer run',
  REVERSED: 'Its effect has been undone',
  SETTLED: 'Payment received',
};

/**
 * Common actions, keyed by the button label in lower case. Keys are matched after the label is
 * cleaned up (see normalizeLabel), so "Save Changes", "Saving..." and "save" all find "save changes"/"save".
 */
export const ACTION_TIPS: Record<string, string> = {
  save: 'Save your changes',
  'save changes': 'Save your changes',
  'save draft': 'Save without posting; you can edit it later',
  update: 'Save your changes',
  submit: 'Post this document to the books\nIt cannot be edited after this; use Amend or Cancel',
  'submit for approval': 'Send this to the approver before it is posted',
  approve: 'Approve and let it move to the next step',
  reject: 'Reject and send it back',
  amend: 'Make a corrected copy of this document\nThe original is cancelled and kept for history',
  cancel: 'Close without saving',
  'cancel document': 'Cancel this document and reverse its entries',
  close: 'Close this window',
  delete: 'Delete permanently',
  remove: 'Remove this line',
  edit: 'Change the details',
  view: 'Open the full details',
  open: 'Open the full details',
  details: 'Open the full details',
  duplicate: 'Make a copy you can edit',
  copy: 'Copy to the clipboard',
  print: 'Print or save as PDF',
  'download pdf': 'Download a PDF copy',
  pdf: 'Download a PDF copy',
  export: 'Download this list as a file',
  'export csv': 'Download this list as a CSV file',
  import: 'Upload records from a file',
  upload: 'Upload a file',
  download: 'Download a copy',
  refresh: 'Reload the latest data',
  reload: 'Reload the latest data',
  reset: 'Undo your changes on this form',
  clear: 'Clear the entered values',
  'clear filters': 'Remove all filters',
  'reset filters': 'Remove all filters',
  filter: 'Narrow down the list',
  filters: 'Narrow down the list',
  apply: 'Apply these settings',
  'apply filters': 'Show results for these filters',
  search: 'Search this list',
  back: 'Go back to the previous page',
  next: 'Go to the next step',
  previous: 'Go to the previous step',
  continue: 'Go to the next step',
  finish: 'Complete and save',
  done: 'Finish and close',
  confirm: 'Confirm this action',
  yes: 'Confirm this action',
  no: 'Go back without changing anything',
  ok: 'Confirm and close',
  send: 'Send it now',
  'send email': 'Email this to the contact',
  email: 'Email this to the contact',
  whatsapp: 'Send this on WhatsApp',
  share: 'Share a link to this',
  convert: 'Turn this into the next document',
  receive: 'Record goods received',
  'record payment': 'Record money received or paid',
  pay: 'Record a payment',
  'make payment': 'Record a payment',
  reconcile: 'Match these entries with the bank or stock',
  generate: 'Create it automatically from the details here',
  preview: 'See how it will look before saving',
  retry: 'Try again',
  'mark all read': 'Mark every notification as read',
  'mark as read': 'Mark this notification as read',
  logout: 'Sign out of the ERP',
  'log out': 'Sign out of the ERP',
  'sign out': 'Sign out of the ERP',
  login: 'Sign in to the ERP',
  'sign in': 'Sign in to the ERP',
  'add line': 'Add another item line',
  'add row': 'Add another row',
  'add item': 'Add another item line',
  'add': 'Add a new entry',
  new: 'Create a new record',
  create: 'Create it now',
  assign: 'Give this to a user',
  'assign to': 'Give this to a user',
  activate: 'Switch this on',
  deactivate: 'Switch this off; it stays in history',
  enable: 'Switch this on',
  disable: 'Switch this off',
  archive: 'Hide from active lists; keep for history',
  restore: 'Bring this back to active lists',
  hold: 'Pause this for now',
  resume: 'Continue from where it paused',
  'close period': 'Lock this period against further postings',
  'reopen': 'Allow changes again',
  dispatch: 'Mark goods as sent',
  deliver: 'Record delivery to the customer',
  'create invoice': 'Raise an invoice from this document',
  'make invoice': 'Raise an invoice from this document',
  'create purchase order': 'Place an order with the supplier',
  'select and create purchase order': 'Order the chosen supplier for each item\nThe other quotations are rejected and the RFQ closes',
  'cancel po': 'Cancel this order\nNot allowed once it has submitted receipts',
  'approve exception': 'Accept the mismatch and let the invoice go ahead',
  'complete inspection': 'Finish the inspection and record the accepted and rejected quantities',
  'create po': 'Place an order with the supplier',
  'create receipt': 'Record goods received against this order',
  'follow up': 'Log a follow-up with the other party',
  'view all': 'See the full list',
  'select all': 'Select every row on this page',
  expand: 'Show more',
  collapse: 'Show less',
  'show more': 'Show more',
  'show less': 'Show less',
  settings: 'Change the settings',
  help: 'Open help',
  calculate: 'Work out the figures now',
  recalculate: 'Work out the figures again',
  post: 'Post to the books',
  'post to ledger': 'Post to the books',
  validate: 'Check for errors before saving',
  verify: 'Check and confirm the details',
  'go back': 'Go back to the previous page',

  // Lists and filters
  all: 'Show all records',
  'all work': 'Show every activity',
  'my day': 'Show your activities due today',
  overdue: 'Show items past their due date',
  'in transit': 'Show deliveries on the way',
  'list view': 'Show as a list',
  'low stock only': 'Show only items at or below their reorder level',
  'show tagged only': 'Show only tagged invoices',
  'run report': 'Show the report for these filters',
  template: 'Download a blank template file',
  'use sample': 'Fill in sample data to try it out',

  // Accounting
  'close year': 'Close the financial year and carry balances forward\nNo postings are allowed in it afterwards',
  'register asset': 'Add a fixed asset so it can be depreciated',
  'post depreciation': "Post this period's depreciation to the books",

  // Inventory
  'start & freeze': 'Start the count and freeze stock movements in this warehouse',
  'post adjustment': 'Post the counted difference to stock and the ledger',
  'submit transfer': 'Confirm the transfer so it can be dispatched',
  'dispatch to transit': 'Send the goods\nThey show as in transit until received',
  'record receipt / variance': 'Record what arrived, including any shortage',
  'post receipt': 'Receive the goods into the destination warehouse',
  'trace batch': 'Show where this batch came from and where it went',

  // HR
  'allocate leave': 'Give employees leave days for a period',
  'approve & apply': 'Approve and update the employee record',
  'check in': 'Record your arrival time',
  'check out': 'Record your leaving time',
  'mark auto attendance': 'Fill attendance automatically from shift check-ins',
  'mark paid': 'Record that this has been paid',
  'issue password': 'Create a login password for this employee',

  // CRM and projects
  complete: 'Mark this as done',
  'mark done': 'Mark this as done',
  'mark won': 'Close this deal as won',
  'mark lost': 'Close this as lost',
  milestone: 'Add a milestone to this project',
  task: 'Add a task to this project',

  // Sales
  qualify: 'Mark this enquiry as worth pursuing',
  'prepare quotation': 'Create a quotation for this enquiry',
  'check approval': 'Check whether this quotation needs approval',
  'submit & lock': 'Submit the quotation\nIt can no longer be edited, only revised',
  'continue negotiation': 'Keep the quotation open for more changes',
  accept: 'Record that the customer accepted',
  'accept and permanently lock': 'Record customer acceptance\nThe quotation is locked and cannot be revised',
  revise: 'Create a new revision of this quotation',
  'preserved pdf': 'Open the PDF exactly as it was sent',
  'email quotation': 'Email this quotation to the customer',
  'email shipping': 'Email the shipping details to the customer',
  'confirm order and reserve stock': 'Confirm the order and hold stock for it',
  'reserve available stock': 'Hold the available stock for this order',
  'plan production': 'Plan manufacturing for items not in stock',
  'save picking': 'Save the picked quantities',
  'short-close selected': 'Close the selected lines without delivering the rest',
  'revise promise': 'Change the promised delivery date',
  'save promises': 'Save the promised delivery dates',
  'place on hold': 'Pause this order for now',
  'resume order': 'Continue this paused order',
  'close order': 'Close this order\nNo further deliveries or invoices against it',
  'cancel order': 'Cancel this order and release its reserved stock',
  fulfilment: 'Go to delivery and invoicing for this case',
  'validate and close sales case': 'Check everything is done, then close the case',
  'save and mark in transit': 'Save shipping details and mark the goods as on the way',
  'confirm customer delivery': 'Confirm the customer received the goods',
  'record return': 'Record goods returned by the customer',

  // Invoicing
  invoice: 'Raise an invoice for this',
  'cancel invoice': 'Cancel this invoice and reverse its ledger entries',
  'keep invoice': 'Close without cancelling',
  'confirm and post dispatch': 'Confirm dispatch and take the goods out of stock',
  'mark in transit': 'Mark the goods as on the way',
  'record failed': 'Record that the delivery did not reach the customer',
  'record failed delivery': 'Record that the delivery did not reach the customer',
  'confirm delivered': 'Confirm the customer received the goods',
  'record full return': 'Record that all the goods came back',
  'run due now': 'Raise every recurring invoice that is due now',
  'make default': 'Use this by default on new documents',

  // Procurement
  'submit rfq': 'Send this request for quotation to the suppliers',
  'record supplier quotation': "Enter a supplier's prices for this RFQ",
  'invite supplier': 'Add a supplier to this RFQ',
  'log communication': 'Record a call, email or message with the supplier',
  'approve and queue email': 'Approve the order and email it to the supplier',
  'finalize approval': 'Complete the approval so the order can be sent',
  'email vendor': 'Email this order to the supplier',
  'email vendors': 'Email this request to the selected suppliers',
  'record git': 'Record goods in transit from the supplier',
  'delay follow-up': 'Record a supplier delay and the new expected date',
  'receive partial delivery': 'Record goods received for part of the order',
  'receive and post stock': 'Record the goods received and add them to stock',
  'accept all': 'Accept the full inspected quantity',
  'partially accept': 'Accept part of the quantity and reject the rest',

  // Settings and integrations
  'mark as received': 'Record that this payout was received',
  'sync catalog': 'Refresh the list of available permissions',
  connect: 'Connect this account',
  compose: 'Write a new email',
  disconnect: 'Stop using this connection',
  'issue token': 'Create an access token for the integration',
  revoke: 'Stop this token from working',
};

/** "New Invoice", "Add Customer", "Export Report" and similar families of labels. */
const PREFIX_RULES: Array<[RegExp, (rest: string) => string]> = [
  [/^(new|create|add)\s+(.+)$/i, (rest) => `Create a new ${rest.toLowerCase()}`],
  [/^export\s+(.+)$/i, (rest) => `Download ${rest.toLowerCase()} as a file`],
  [/^import\s+(.+)$/i, (rest) => `Upload ${rest.toLowerCase()} from a file`],
  [/^(view|open)\s+(.+)$/i, (rest) => `Open ${rest.toLowerCase()}`],
  [/^edit\s+(.+)$/i, (rest) => `Change this ${rest.toLowerCase()}`],
  [/^delete\s+(.+)$/i, (rest) => `Delete this ${rest.toLowerCase()} permanently`],
  [/^download\s+(.+)$/i, (rest) => `Download ${rest.toLowerCase()}`],
  [/^print\s+(.+)$/i, (rest) => `Print ${rest.toLowerCase()} or save as PDF`],
  [/^save\s+(.+)$/i, (rest) => `Save ${rest.toLowerCase()}`],
  [/^send\s+(.+)$/i, (rest) => `Send ${rest.toLowerCase()} now`],
  [/^go to\s+(.+)$/i, (rest) => `Open ${rest.toLowerCase()}`],
  [/^back to\s+(.+)$/i, (rest) => `Return to ${rest.toLowerCase()}`],
];

/** Loading and progress words a button shows while it works ("Saving...", "Submitting…"). */
const IN_PROGRESS = /^(saving|submitting|loading|updating|deleting|creating|sending|uploading|processing|generating|exporting|importing|signing in|logging in)\b/i;

/** Cleans a visible button label so it can be looked up: trims, drops counts, ellipses and symbols. */
export function normalizeLabel(raw: string | null | undefined): string {
  return String(raw || '')
    .replace(/\s+/g, ' ')
    .replace(/[…]|\.{3}/g, '')
    .replace(/\(\s*\d+\s*\)/g, '')
    .replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9)]+$/g, '')
    .trim();
}

/**
 * Tooltip for a control from its visible label, or null when there is nothing useful to add.
 * Never returns text that only repeats the label.
 */
export function tipForLabel(raw: string | null | undefined): string | null {
  const label = normalizeLabel(raw);
  if (!label || label.length > 40 || IN_PROGRESS.test(label) || /^\d/.test(label)) return null;
  const key = label.toLowerCase();
  let tip: string | null = ACTION_TIPS[key] ?? null;
  if (!tip) {
    for (const [pattern, make] of PREFIX_RULES) {
      const match = label.match(pattern);
      if (match) { tip = make(match[match.length - 1]); break; }
    }
  }
  if (!tip) return null;
  const echo = tip.toLowerCase().replace(/[^a-z0-9]/g, '') === key.replace(/[^a-z0-9]/g, '');
  return echo ? null : tip;
}

/**
 * True when a label needs no tooltip: it already says everything ("Save notes" would only repeat
 * itself) or it is a progress label shown while the button works ("Saving...").
 */
export function isSelfExplanatory(raw: string | null | undefined): boolean {
  const label = normalizeLabel(raw);
  if (!label) return false;
  if (IN_PROGRESS.test(label) || /^(checking|confirming|converting|opening|qualifying|reverting|recording|allocating|assigning|testing|changing)\b/i.test(label)) return true;
  const first = label.toLowerCase().split(/\s+/)[0];
  return label.includes(' ') && ['save', 'add', 'new', 'create'].includes(first);
}

export function tipForStatus(status: string | null | undefined): string | null {
  return STATUS_TIPS[String(status || '').toUpperCase().replace(/[\s-]+/g, '_')] ?? null;
}
