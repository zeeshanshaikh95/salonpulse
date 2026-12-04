import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  appointmentSeed,
  automationSeed,
  campaignSeed,
  clientSeed,
  giftCardSeed,
  membershipSeed,
  notificationSeed,
  productSeed,
  queueSeed,
  serviceSeed,
  staffSeed,
  taskSeed,
} from './data';
import { TODAY, initials } from './lib';
import {
  backupFilename,
  backupSummary,
  createBackup,
  downloadBackupFile,
  parseBackupFile,
} from './backup';
import type {
  Appointment,
  AppointmentStatus,
  Automation,
  Campaign,
  CartItem,
  Client,
  GiftCard,
  MembershipPlan,
  Notification,
  Product,
  QueueEntry,
  Service,
  Staff,
  Task,
  Transaction,
  WorkspaceBackup,
} from './types';

interface SalonState {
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
}

const STORAGE_KEY = 'salonpulse:workspace:v1';

const initialState: SalonState = {
  clients: clientSeed,
  appointments: appointmentSeed,
  staff: staffSeed,
  services: serviceSeed,
  products: productSeed,
  campaigns: campaignSeed,
  automations: automationSeed,
  memberships: membershipSeed,
  giftCards: giftCardSeed,
  queue: queueSeed,
  tasks: taskSeed,
  notifications: notificationSeed,
  cart: [],
  transactions: [
    {
      id: 'tx-seed-1',
      clientName: 'Ava Thompson',
      total: 145,
      tip: 25,
      method: 'Card',
      at: '9:58 AM',
      items: 1,
    },
    {
      id: 'tx-seed-2',
      clientName: 'Ethan Cole',
      total: 73,
      tip: 10,
      method: 'Card',
      at: '11:47 AM',
      items: 2,
    },
  ],
};

function loadState(): SalonState {
  if (typeof window === 'undefined') return initialState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as Partial<SalonState>;
    return {
      ...initialState,
      ...parsed,
      cart: [],
      appointments: parsed.appointments ?? initialState.appointments,
    };
  } catch {
    return initialState;
  }
}

type Tone = 'success' | 'info' | 'warn' | 'error';
type Toast = { id: number; message: string; tone: Tone };

interface SalonContextValue extends SalonState {
  toast: (message: string, tone?: Tone) => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  addClient: (client: Omit<Client, 'id' | 'color' | 'visits' | 'lifetimeSpend' | 'loyaltyPoints'>) => Client;
  addAppointment: (appointment: Omit<Appointment, 'id'>) => Appointment;
  setAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  checkInAppointment: (id: string) => void;
  addToCart: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  setCartQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  checkout: (method: Transaction['method'], tip: number, clientName: string, discount?: number) => number;
  adjustStock: (id: string, delta: number) => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  addService: (service: Omit<Service, 'id'>) => void;
  updateService: (id: string, service: Omit<Service, 'id'>) => void;
  toggleServiceOnline: (id: string) => void;
  toggleClock: (id: string) => void;
  addStaff: (member: Pick<Staff, 'name' | 'role' | 'commission'>) => void;
  setStaffStatus: (id: string, status: Staff['status']) => void;
  toggleCampaign: (id: string) => void;
  addCampaign: (campaign: Omit<Campaign, 'id'>) => void;
  toggleAutomation: (id: string) => void;
  addGiftCard: (card: Omit<GiftCard, 'id' | 'code' | 'status' | 'issued'>) => GiftCard;
  addMembership: (plan: Omit<MembershipPlan, 'id' | 'active'>) => void;
  toggleTask: (id: string) => void;
  updateQueueStatus: (id: string, status: QueueEntry['status']) => void;
  addQueueEntry: (entry: Omit<QueueEntry, 'id' | 'waitingSince' | 'color'>) => void;
  markNotificationsRead: () => void;
  downloadWorkspace: () => { filename: string; backup: WorkspaceBackup };
  restoreWorkspace: (raw: string) => { ok: boolean; error?: string; summary?: string };
  resetDemo: () => void;
}

const SalonContext = createContext<SalonContextValue | null>(null);

const palette = ['#E8674A', '#2F7D6D', '#7C63B0', '#C29238', '#327AA3', '#D06E9A', '#93573D'];

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function SalonProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SalonState>(loadState);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timerIds = useRef<number[]>([]);

  useEffect(() => {
    try {
      const persisted = { ...state, cart: [] };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Persistence is a demo convenience; never block the UI on it.
    }
  }, [state]);

  useEffect(
    () => () => {
      timerIds.current.forEach((id) => window.clearTimeout(id));
    },
    [],
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, tone: Tone = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((current) => [...current.slice(-3), { id, message, tone }]);
      const timer = window.setTimeout(() => dismissToast(id), 4200);
      timerIds.current.push(timer);
    },
    [dismissToast],
  );

  const addClient = useCallback<SalonContextValue['addClient']>((input) => {
    const client: Client = {
      ...input,
      id: nextId('c'),
      color: palette[Math.floor(Math.random() * palette.length)],
      visits: 0,
      lifetimeSpend: 0,
      loyaltyPoints: 0,
    };
    setState((current) => ({ ...current, clients: [client, ...current.clients] }));
    return client;
  }, []);

  const addAppointment = useCallback<SalonContextValue['addAppointment']>((input) => {
    const appointment: Appointment = { ...input, id: nextId('a') };
    setState((current) => ({
      ...current,
      appointments: [...current.appointments, appointment],
    }));
    return appointment;
  }, []);

  const setAppointmentStatus = useCallback<SalonContextValue['setAppointmentStatus']>((id, status) => {
    setState((current) => ({
      ...current,
      appointments: current.appointments.map((appointment) =>
        appointment.id === id ? { ...appointment, status } : appointment,
      ),
    }));
  }, []);

  const checkInAppointment = useCallback<SalonContextValue['checkInAppointment']>(
    (id) => {
      setState((current) => {
        const appointment = current.appointments.find((item) => item.id === id);
        if (!appointment) return current;
        const alreadyQueued = current.queue.some((item) => item.clientId === appointment.clientId);
        const queue: QueueEntry[] = alreadyQueued
          ? current.queue.map((item) =>
              item.clientId === appointment.clientId ? { ...item, status: 'Checked in' } : item,
            )
          : [
              ...current.queue,
              {
                id: nextId('q'),
                clientId: appointment.clientId,
                clientName: appointment.clientName,
                service: appointment.serviceName,
                staffName: appointment.staffName,
                waitingSince: new Date().toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                }),
                status: 'Checked in' as const,
                color:
                  current.clients.find((client) => client.id === appointment.clientId)?.color ??
                  '#E8674A',
              },
            ];
        return {
          ...current,
          appointments: current.appointments.map((item) =>
            item.id === id ? { ...item, status: 'checked-in' } : item,
          ),
          queue,
        };
      });
      toast('Client checked in. Front desk queue updated.');
    },
    [toast],
  );

  const addToCart = useCallback<SalonContextValue['addToCart']>((item, qty = 1) => {
    setState((current) => {
      const existing = current.cart.find((line) => line.id === item.id && line.staffId === item.staffId);
      if (existing) {
        return {
          ...current,
          cart: current.cart.map((line) =>
            line === existing ? { ...line, qty: line.qty + qty } : line,
          ),
        };
      }
      return { ...current, cart: [...current.cart, { ...item, qty }] };
    });
  }, []);

  const setCartQty = useCallback<SalonContextValue['setCartQty']>((id, qty) => {
    setState((current) => ({
      ...current,
      cart:
        qty <= 0
          ? current.cart.filter((line) => line.id !== id)
          : current.cart.map((line) => (line.id === id ? { ...line, qty } : line)),
    }));
  }, []);

  const removeFromCart = useCallback<SalonContextValue['removeFromCart']>((id) => {
    setState((current) => ({ ...current, cart: current.cart.filter((line) => line.id !== id) }));
  }, []);

  const clearCart = useCallback(() => {
    setState((current) => ({ ...current, cart: [] }));
  }, []);

  const checkout = useCallback<SalonContextValue['checkout']>(
    (method, tip, clientName, discount = 0) => {
      let total = 0;
      setState((current) => {
        const subtotal = current.cart.reduce((sum, line) => sum + line.price * line.qty, 0);
        const taxable = Math.max(0, subtotal - discount);
        const tax = taxable * 0.0825;
        total = taxable + tax + tip;
        const transaction: Transaction = {
          id: nextId('tx'),
          clientName: clientName || 'Walk-in guest',
          total: taxable + tax,
          tip,
          method,
          at: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
          items: current.cart.reduce((sum, line) => sum + line.qty, 0),
        };
        return {
          ...current,
          cart: [],
          products: current.products.map((product) => {
            const line = current.cart.find(
              (item) => item.kind === 'Product' && item.id === product.id,
            );
            return line
              ? { ...product, stock: Math.max(0, product.stock - line.qty) }
              : product;
          }),
          transactions: [transaction, ...current.transactions],
        };
      });
      return total;
    },
    [],
  );

  const adjustStock = useCallback<SalonContextValue['adjustStock']>((id, delta) => {
    setState((current) => ({
      ...current,
      products: current.products.map((product) =>
        product.id === id ? { ...product, stock: Math.max(0, product.stock + delta) } : product,
      ),
    }));
  }, []);

  const addProduct = useCallback<SalonContextValue['addProduct']>((input) => {
    setState((current) => ({
      ...current,
      products: [{ ...input, id: nextId('p') }, ...current.products],
    }));
  }, []);

  const addService = useCallback<SalonContextValue['addService']>((input) => {
    setState((current) => ({
      ...current,
      services: [{ ...input, id: nextId('s') }, ...current.services],
    }));
  }, []);

  const updateService = useCallback<SalonContextValue['updateService']>((id, input) => {
    setState((current) => ({
      ...current,
      services: current.services.map((service) =>
        service.id === id ? { ...input, id } : service,
      ),
    }));
  }, []);

  const toggleServiceOnline = useCallback<SalonContextValue['toggleServiceOnline']>((id) => {
    setState((current) => ({
      ...current,
      services: current.services.map((service) =>
        service.id === id ? { ...service, online: !service.online } : service,
      ),
    }));
  }, []);

  const toggleClock = useCallback<SalonContextValue['toggleClock']>((id) => {
    setState((current) => ({
      ...current,
      staff: current.staff.map((member) => {
        if (member.id !== id) return member;
        const clockedIn = !member.clockedIn;
        return {
          ...member,
          clockedIn,
          status: clockedIn ? 'on-floor' : 'off',
          hoursToday: clockedIn ? Math.max(member.hoursToday, 0.5) : member.hoursToday,
        };
      }),
    }));
  }, []);

  const setStaffStatus = useCallback<SalonContextValue['setStaffStatus']>((id, status) => {
    setState((current) => ({
      ...current,
      staff: current.staff.map((member) => (member.id === id ? { ...member, status } : member)),
    }));
  }, []);

  const addStaff = useCallback<SalonContextValue['addStaff']>((input) => {
    const color = palette[Math.floor(Math.random() * palette.length)];
    const member: Staff = {
      id: nextId('staff'),
      name: input.name,
      role: input.role,
      initials: initials(input.name),
      color,
      status: 'off',
      utilization: 0,
      rating: 0,
      commission: input.commission,
      clockedIn: false,
      hoursToday: 0,
      services: [],
    };
    setState((current) => ({ ...current, staff: [...current.staff, member] }));
  }, []);

  const toggleCampaign = useCallback<SalonContextValue['toggleCampaign']>((id) => {
    setState((current) => ({
      ...current,
      campaigns: current.campaigns.map((campaign) =>
        campaign.id === id
          ? {
              ...campaign,
              status:
                campaign.status === 'Active'
                  ? 'Paused'
                  : campaign.status === 'Paused'
                    ? 'Active'
                    : campaign.status,
            }
          : campaign,
      ),
    }));
  }, []);

  const addCampaign = useCallback<SalonContextValue['addCampaign']>((input) => {
    setState((current) => ({
      ...current,
      campaigns: [{ ...input, id: nextId('camp') }, ...current.campaigns],
    }));
  }, []);

  const toggleAutomation = useCallback<SalonContextValue['toggleAutomation']>((id) => {
    setState((current) => ({
      ...current,
      automations: current.automations.map((automation) =>
        automation.id === id ? { ...automation, active: !automation.active } : automation,
      ),
    }));
  }, []);

  const addGiftCard = useCallback<SalonContextValue['addGiftCard']>((input) => {
    const card: GiftCard = {
      ...input,
      id: nextId('g'),
      code: `SP-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random()
        .toString(36)
        .slice(2, 6)
        .toUpperCase()}`,
      status: 'Active',
      issued: TODAY,
    };
    setState((current) => ({ ...current, giftCards: [card, ...current.giftCards] }));
    return card;
  }, []);

  const addMembership = useCallback<SalonContextValue['addMembership']>((input) => {
    setState((current) => ({
      ...current,
      memberships: [{ ...input, id: nextId('m'), active: true }, ...current.memberships],
    }));
  }, []);

  const toggleTask = useCallback<SalonContextValue['toggleTask']>((id) => {
    setState((current) => ({
      ...current,
      tasks: current.tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    }));
  }, []);

  const updateQueueStatus = useCallback<SalonContextValue['updateQueueStatus']>((id, status) => {
    setState((current) => ({
      ...current,
      queue: current.queue.map((entry) => (entry.id === id ? { ...entry, status } : entry)),
    }));
  }, []);

  const addQueueEntry = useCallback<SalonContextValue['addQueueEntry']>((input) => {
    const entry: QueueEntry = {
      ...input,
      id: nextId('q'),
      waitingSince: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      color: palette[Math.floor(Math.random() * palette.length)],
    };
    setState((current) => ({ ...current, queue: [...current.queue, entry] }));
  }, []);

  const markNotificationsRead = useCallback(() => {
    setState((current) => ({
      ...current,
      notifications: current.notifications.map((notification) => ({ ...notification, read: true })),
    }));
  }, []);

  const resetDemo = useCallback(() => {
    setState(initialState);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const downloadWorkspace = useCallback<SalonContextValue['downloadWorkspace']>(() => {
    const backup = createBackup(state);
    const filename = backupFilename();
    downloadBackupFile(backup, filename);
    return { filename, backup };
  }, [state]);

  const restoreWorkspace = useCallback<SalonContextValue['restoreWorkspace']>((raw) => {
    const result = parseBackupFile(raw);
    if (!result.ok) {
      return { ok: false, error: result.error };
    }
    setState({
      ...initialState,
      ...result.backup.data,
      cart: result.backup.data.cart ?? [],
    });
    return { ok: true, summary: backupSummary(result.backup) };
  }, []);

  const value = useMemo<SalonContextValue>(
    () => ({
      ...state,
      toast,
      toasts,
      dismissToast,
      addClient,
      addAppointment,
      setAppointmentStatus,
      checkInAppointment,
      addToCart,
      setCartQty,
      removeFromCart,
      clearCart,
      checkout,
      adjustStock,
      addProduct,
      addService,
      updateService,
      toggleServiceOnline,
      toggleClock,
      setStaffStatus,
      addStaff,
      toggleCampaign,
      addCampaign,
      toggleAutomation,
      addGiftCard,
      addMembership,
      toggleTask,
      updateQueueStatus,
      addQueueEntry,
      markNotificationsRead,
      downloadWorkspace,
      restoreWorkspace,
      resetDemo,
    }),
    [
      state,
      toast,
      toasts,
      dismissToast,
      addClient,
      addAppointment,
      setAppointmentStatus,
      checkInAppointment,
      addToCart,
      setCartQty,
      removeFromCart,
      clearCart,
      checkout,
      adjustStock,
      addProduct,
      addService,
      updateService,
      toggleServiceOnline,
      toggleClock,
      setStaffStatus,
      addStaff,
      toggleCampaign,
      addCampaign,
      toggleAutomation,
      addGiftCard,
      addMembership,
      toggleTask,
      updateQueueStatus,
      addQueueEntry,
      markNotificationsRead,
      downloadWorkspace,
      restoreWorkspace,
      resetDemo,
    ],
  );

  return <SalonContext.Provider value={value}>{children}</SalonContext.Provider>;
}

export function useSalon(): SalonContextValue {
  const context = useContext(SalonContext);
  if (!context) throw new Error('useSalon must be used inside SalonProvider');
  return context;
}

export function useProfile() {
  return useMemo(
    () => ({
      name: 'Jordan Lee',
      role: 'Owner',
      initials: initials('Jordan Lee'),
      location: 'SalonPulse SoHo',
    }),
    [],
  );
}
