export type AppointmentStatus =
  | 'confirmed'
  | 'checked-in'
  | 'in-service'
  | 'completed'
  | 'cancelled'
  | 'no-show';

export type ClientTag = 'VIP' | 'New' | 'Member' | 'Lapsed' | 'Regular' | 'Bridal';

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  tags: ClientTag[];
  visits: number;
  lifetimeSpend: number;
  lastVisit: string;
  nextVisit?: string;
  loyaltyPoints: number;
  notes: string;
  formula?: string;
  memberPlanId?: string;
  color: string;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
  status: 'on-floor' | 'break' | 'off';
  utilization: number;
  rating: number;
  commission: number;
  clockedIn: boolean;
  hoursToday: number;
  services: string[];
}

export interface Service {
  id: string;
  name: string;
  category: 'Hair' | 'Colour' | 'Skin' | 'Nails' | 'Barber' | 'Bridal';
  price: number;
  duration: number;
  online: boolean;
  margin: number;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  sku: string;
  price: number;
  cost: number;
  stock: number;
  reorderAt: number;
  category: string;
}

export interface Appointment {
  id: string;
  clientId: string;
  clientName: string;
  serviceId: string;
  serviceName: string;
  staffId: string;
  staffName: string;
  date: string;
  start: string;
  duration: number;
  price: number;
  status: AppointmentStatus;
  room: string;
  notes?: string;
  source: 'Online' | 'Walk-in' | 'Phone' | 'Rebook';
  depositPaid: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  channel: 'Email' | 'SMS' | 'WhatsApp' | 'Social';
  audience: string;
  status: 'Active' | 'Draft' | 'Scheduled' | 'Completed' | 'Paused';
  sent: number;
  openRate: number;
  revenue: number;
  date: string;
}

export interface Automation {
  id: string;
  name: string;
  trigger: string;
  action: string;
  active: boolean;
  runs: number;
  conversion: number;
}

export interface MembershipPlan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  members: number;
  perks: string[];
  color: string;
  active: boolean;
}

export interface GiftCard {
  id: string;
  code: string;
  value: number;
  balance: number;
  recipient: string;
  purchaser: string;
  issued: string;
  status: 'Active' | 'Redeemed' | 'Expired';
}

export interface QueueEntry {
  id: string;
  clientId: string;
  clientName: string;
  service: string;
  staffName: string;
  waitingSince: string;
  status: 'Waiting' | 'Checked in' | 'In service' | 'Ready to pay';
  color: string;
}

export interface CartItem {
  id: string;
  kind: 'Service' | 'Product';
  name: string;
  price: number;
  qty: number;
  staffId?: string;
}

export interface Transaction {
  id: string;
  clientName: string;
  total: number;
  tip: number;
  method: 'Card' | 'Cash' | 'Gift card';
  at: string;
  items: number;
}

export interface Task {
  id: string;
  title: string;
  detail: string;
  done: boolean;
  priority: 'low' | 'normal' | 'high';
}

export interface Notification {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  tone: 'pulse' | 'info' | 'warn';
}

export interface WorkspaceData {
  clients: Client[];
  appointments: Appointment[];
  staff: Staff[];
  services: Service[];
  products: Product[];
  campaigns: Campaign[];
  automations: Automation[];
  memberships: MembershipPlan[];
  giftCards: GiftCard[];
  queue: QueueEntry[];
  tasks: Task[];
  notifications: Notification[];
  cart: CartItem[];
  transactions: Transaction[];
  settings?: SalonSettings;
}

export interface SalonSettings {
  onlineBooking: boolean;
  deposits: boolean;
  waitlist: boolean;
  buffer: boolean;
  reminders: boolean;
  reviewRequest: boolean;
  lowStock: boolean;
  quietHours: boolean;
  tips: boolean;
  giftCards: boolean;
  twoFactor: boolean;
  managerApproval: boolean;
}

export interface WorkspaceBackup {
  app: 'SalonPulse';
  version: 1;
  exportedAt: string;
  workspace: string;
  data: WorkspaceData;
}
