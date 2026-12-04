import type { WorkspaceBackup, WorkspaceData } from './types';

export const BACKUP_APP = 'SalonPulse';
export const BACKUP_VERSION = 1;
export const BACKUP_EXTENSION = '.salonpulse.json';

export function createBackup(
  data: WorkspaceData,
  workspace = 'SalonPulse SoHo',
): WorkspaceBackup {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    workspace,
    data,
  };
}

export function backupFilename(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const stamp = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${pad(
    date.getHours(),
  )}${pad(date.getMinutes())}`;
  return `salonpulse-workspace-${stamp}${BACKUP_EXTENSION}`;
}

export function downloadBackupFile(backup: WorkspaceBackup, filename: string): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export type BackupParseResult =
  | { ok: true; backup: WorkspaceBackup }
  | { ok: false; error: string };

const requiredArrays: (keyof WorkspaceData)[] = [
  'clients',
  'appointments',
  'staff',
  'services',
  'products',
  'campaigns',
  'automations',
  'memberships',
  'giftCards',
  'queue',
  'tasks',
  'notifications',
  'transactions',
];

export function parseBackupFile(raw: string): BackupParseResult {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'That file is not readable. Please choose a SalonPulse backup file.' };
  }

  if (!value || typeof value !== 'object') {
    return { ok: false, error: 'That file is not a SalonPulse backup.' };
  }

  const candidate = value as Partial<WorkspaceBackup> & { data?: Partial<WorkspaceData> };
  if (candidate.app !== BACKUP_APP) {
    return {
      ok: false,
      error: 'That file was not created by SalonPulse. Choose a file ending in .salonpulse.json.',
    };
  }
  if (candidate.version !== BACKUP_VERSION) {
    return {
      ok: false,
      error: 'This backup was made by a different version of SalonPulse and cannot be opened.',
    };
  }
  if (!candidate.data || typeof candidate.data !== 'object') {
    return { ok: false, error: 'The backup is missing its workspace data.' };
  }

  for (const key of requiredArrays) {
    if (!Array.isArray(candidate.data[key])) {
      return { ok: false, error: `The backup is missing its ${key} data.` };
    }
  }

  const cart = Array.isArray(candidate.data.cart) ? candidate.data.cart : [];

  return {
    ok: true,
    backup: {
      app: BACKUP_APP,
      version: BACKUP_VERSION,
      exportedAt: typeof candidate.exportedAt === 'string' ? candidate.exportedAt : new Date().toISOString(),
      workspace: typeof candidate.workspace === 'string' ? candidate.workspace : 'SalonPulse SoHo',
      data: {
        ...(candidate.data as WorkspaceData),
        cart,
      },
    },
  };
}

export function backupSummary(backup: WorkspaceBackup): string {
  const { clients, appointments, services, transactions } = backup.data;
  return `${clients.length} clients · ${appointments.length} appointments · ${services.length} services · ${transactions.length} sales`;
}
