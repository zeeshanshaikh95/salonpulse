import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Banknote,
  CalendarDays,
  Check,
  ChevronRight,
  CreditCard,
  Gift,
  Minus,
  Package,
  Percent,
  Plus,
  ReceiptText,
  Scissors,
  ShoppingBag,
  Tag,
  UserPlus,
  WalletCards,
  X,
} from 'lucide-react';
import { useSalon } from '../../store';
import { useAuth } from '../../auth/AuthProvider';
import { apiEnabled, createStripeCheckout } from '../../api';
import { Avatar, Modal, PageHeader, SearchInput } from '../../components/ui';
import { currency } from '../../lib';

const categories = ['All', 'Hair', 'Colour', 'Skin', 'Nails', 'Barber', 'Bridal'];

export function PosPage() {
  const auth = useAuth();
  const {
    services,
    products,
    clients,
    staff,
    cart,
    addToCart,
    setCartQty,
    removeFromCart,
    clearCart,
    checkout,
    transactions,
    queue,
    toast,
  } = useSalon();
  const [tab, setTab] = useState<'Services' | 'Products'>('Services');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [staffId, setStaffId] = useState(staff[0]?.id ?? '');
  const [discountOn, setDiscountOn] = useState(false);
  const [tipPct, setTipPct] = useState(20);
  const [customTip, setCustomTip] = useState('');
  const [payOpen, setPayOpen] = useState(false);
  const [method, setMethod] = useState<'Card' | 'Cash' | 'Gift card'>('Card');
  const [stripeBusy, setStripeBusy] = useState(false);
  const [receipt, setReceipt] = useState<{
    items: { name: string; qty: number; price: number }[];
    subtotal: number;
    discount: number;
    tax: number;
    tip: number;
    total: number;
    method: string;
    client: string;
  } | null>(null);

  const client = clients.find((item) => item.id === clientId);
  const member = staff.find((item) => item.id === staffId);

  const serviceItems = services.filter(
    (service) =>
      (category === 'All' || service.category === category) &&
      service.name.toLowerCase().includes(query.toLowerCase()),
  );
  const productItems = products.filter(
    (product) =>
      (category === 'All' || product.category === category) &&
      (product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.brand.toLowerCase().includes(query.toLowerCase())),
  );

  const subtotal = cart.reduce((sum, line) => sum + line.price * line.qty, 0);
  const discount = discountOn ? Math.round(subtotal * 0.1 * 100) / 100 : 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.0825 * 100) / 100;
  const tip = customTip ? Number(customTip) || 0 : Math.round(taxable * (tipPct / 100) * 100) / 100;
  const total = Math.round((taxable + tax + tip) * 100) / 100;
  const salesToday = transactions.reduce((sum, transaction) => sum + transaction.total, 0);
  const averageSale = transactions.length ? salesToday / transactions.length : 0;
  const readyToPay = queue.filter((entry) => entry.status === 'Ready to pay').length;
  const canStripe =
    apiEnabled &&
    !auth.isDemo &&
    Boolean(auth.session) &&
    (auth.role === 'owner' || auth.role === 'manager');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const stripe = params.get('stripe');
    if (!stripe) return;
    const clean = new URL(window.location.href);
    clean.searchParams.delete('stripe');
    window.history.replaceState({}, '', `${clean.pathname}${clean.search}`);
    if (stripe === 'success') {
      clearCart();
      setPayOpen(false);
      toast('Stripe payment completed. The payment record is being updated.', 'success');
    }
    if (stripe === 'cancel') {
      toast('Stripe checkout was cancelled. Nothing was charged.', 'info');
    }
    // Only run when returning from Stripe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const displayItems = useMemo(
    () => (tab === 'Services' ? serviceItems : productItems),
    [tab, serviceItems, productItems],
  );

  const finishSale = () => {
    const snapshot = cart.map((line) => ({ name: line.name, qty: line.qty, price: line.price }));
    checkout(method, tip, client?.name ?? 'Walk-in guest', discount);
    setReceipt({
      items: snapshot,
      subtotal,
      discount,
      tax,
      tip,
      total,
      method,
      client: client?.name ?? 'Walk-in guest',
    });
    setPayOpen(false);
    setDiscountOn(false);
    setCustomTip('');
    toast(`Payment of ${currency(total, 2)} settled. Receipt ready.`);
  };

  const payWithStripe = async () => {
    if (!auth.session || total <= 0) return;
    setStripeBusy(true);
    try {
      const checkoutSession = await createStripeCheckout(auth.session, {
        amountCents: Math.round(total * 100),
        description: `SalonPulse sale — ${client?.name ?? 'Walk-in guest'}`,
      });
      window.location.assign(checkoutSession.url);
    } catch (error) {
      toast(
        error instanceof Error ? error.message : 'Stripe checkout could not start.',
        'error',
      );
      setStripeBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Payments"
        title="Take a payment."
        description="Add what the client had, add a tip if you like, then take card, cash or a gift card."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => toast('Cash drawer opened.', 'info')}>
              <WalletCards /> Open cash drawer
            </button>
            <button className="btn btn-primary" onClick={() => setPayOpen(true)} disabled={cart.length === 0}>
              <CreditCard /> Take payment
            </button>
          </>
        }
      />

      <div className="pos-stats">
        <div><span>Sales today</span><b>{currency(salesToday)}</b><em>{transactions.length} payment{transactions.length === 1 ? '' : 's'}</em></div>
        <div><span>Unpaid bills</span><b>{readyToPay}</b><em>Ready at checkout</em></div>
        <div><span>Average spend</span><b>{currency(averageSale)}</b><em>Across recorded sales</em></div>
        <div><span>Recorded sales</span><b>{transactions.length}</b><em>This browser session</em></div>
      </div>

      <div className="pos-layout">
        <section className="pos-catalog">
          <div className="pos-catalog-head">
            <div className="tabs">
              <button className={tab === 'Services' ? 'active' : ''} onClick={() => { setTab('Services'); setCategory('All'); }}>
                <Scissors /> Services
              </button>
              <button className={tab === 'Products' ? 'active' : ''} onClick={() => { setTab('Products'); setCategory('All'); }}>
                <Package /> Products
              </button>
            </div>
            <SearchInput value={query} onChange={setQuery} placeholder="Search the menu" />
          </div>
          <div className="category-chips">
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? 'active' : ''}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="pos-item-grid">
            {displayItems.map((item) => {
              const isService = 'duration' in item;
              const disabled = !isService && item.stock <= 0;
              return (
                <button
                  className="pos-item"
                  key={item.id}
                  onClick={() => {
                    addToCart({
                      id: item.id,
                      kind: isService ? 'Service' : 'Product',
                      name: item.name,
                      price: item.price,
                      staffId: isService ? staffId : undefined,
                    });
                    toast(`${item.name} added to the ticket.`, 'info');
                  }}
                  disabled={disabled}
                >
                  <span className="pos-item-top">
                    <span className={`pos-item-icon ${isService ? 'service' : 'product'}`}>
                      {isService ? <Scissors /> : <ShoppingBag />}
                    </span>
                    <span className="pos-item-price">{currency(item.price)}</span>
                  </span>
                  <b>{item.name}</b>
                  <span className="pos-item-meta">
                    {isService ? (
                      <>{item.category} · {item.duration} min</>
                    ) : (
                      <>{item.brand} · {item.stock} in stock</>
                    )}
                  </span>
                  <span className="pos-item-add"><Plus /></span>
                </button>
              );
            })}
            {displayItems.length === 0 && (
              <div className="empty">
                <Package size={22} />
                <strong>Nothing matches that.</strong>
                <span>Try another category or search.</span>
              </div>
            )}
          </div>

          <div className="pos-recent">
            <div className="pos-recent-head">
              <div>
                <span className="panel-kicker">Recent</span>
                <h2>Recent payments</h2>
              </div>
              <span className="badge badge-teal">{transactions.length} today</span>
            </div>
            <div className="recent-rows">
              {transactions.slice(0, 4).map((transaction) => (
                <div className="recent-row" key={transaction.id}>
                  <span className="recent-icon"><ReceiptText /></span>
                  <div>
                    <b>{transaction.clientName}</b>
                    <span>{transaction.items} items · {transaction.at}</span>
                  </div>
                  <span className="badge badge-outline">{transaction.method}</span>
                  <b>{currency(transaction.total, 2)}</b>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="ticket-panel">
          <div className="ticket-head">
            <div>
              <span className="panel-kicker">Current sale</span>
              <h2>New sale</h2>
            </div>
            <button className="text-button" onClick={clearCart} disabled={cart.length === 0}>
              Clear
            </button>
          </div>

          <div className="ticket-client">
            <div className="ticket-client-head">
              <span>Client</span>
              <button className="text-button" onClick={() => toast('Quick-add client opened.', 'info')}>
                <UserPlus /> New
              </button>
            </div>
            <select className="select" value={clientId} onChange={(event) => setClientId(event.target.value)}>
              {clients.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
            <div className="ticket-client-meta">
              <Avatar name={client?.name ?? ''} color={client?.color} size="sm" />
              <span>
                <b>{client?.name}</b>
                <em>{client?.tags.slice(0, 2).join(' · ')} · {client?.loyaltyPoints} pts</em>
              </span>
              <ChevronRight />
            </div>
          </div>

          <div className="ticket-lines">
            {cart.length === 0 ? (
              <div className="ticket-empty">
                <ShoppingBag />
                <b>Your ticket is empty</b>
                <span>Tap a service or product to begin.</span>
              </div>
            ) : (
              cart.map((line) => (
                <div className="ticket-line" key={`${line.id}-${line.staffId}`}>
                  <div className="ticket-line-top">
                    <div>
                      <b>{line.name}</b>
                      <span>{line.kind}{line.kind === 'Service' ? ` · ${member?.name}` : ''}</span>
                    </div>
                    <button
                      className="ticket-remove"
                      onClick={() => removeFromCart(line.id)}
                      aria-label={`Remove ${line.name}`}
                    >
                      <X />
                    </button>
                  </div>
                  <div className="ticket-line-bottom">
                    <div className="qty-control">
                      <button onClick={() => setCartQty(line.id, line.qty - 1)} aria-label="Decrease">
                        <Minus />
                      </button>
                      <span>{line.qty}</span>
                      <button onClick={() => setCartQty(line.id, line.qty + 1)} aria-label="Increase">
                        <Plus />
                      </button>
                    </div>
                    <b>{currency(line.price * line.qty, 2)}</b>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.some((line) => line.kind === 'Service') && (
            <div className="ticket-staff">
              <Tag />
              <span>
                <em>Service credited to</em>
                <select value={staffId} onChange={(event) => setStaffId(event.target.value)}>
                  {staff.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </span>
            </div>
          )}

          <div className="ticket-tip">
            <div className="ticket-tip-head">
              <span>Tip</span>
              <span className="ticket-tip-note">Goes to {member?.name.split(' ')[0]}</span>
            </div>
            <div className="tip-options">
              {[15, 20, 25].map((pct) => (
                <button
                  key={pct}
                  className={!customTip && tipPct === pct ? 'active' : ''}
                  onClick={() => {
                    setTipPct(pct);
                    setCustomTip('');
                  }}
                >
                  {pct}%
                </button>
              ))}
              <label className={`tip-custom${customTip ? ' active' : ''}`}>
                $
                <input
                  value={customTip}
                  onChange={(event) => setCustomTip(event.target.value.replace(/[^\d.]/g, ''))}
                  placeholder="Custom"
                  inputMode="decimal"
                />
              </label>
            </div>
          </div>

          <div className="ticket-discount">
            <button className={discountOn ? 'active' : ''} onClick={() => setDiscountOn((value) => !value)}>
              <Percent />
              Member 10% off
              <span className="ticket-switch">{discountOn ? 'On' : 'Off'}</span>
            </button>
            <button onClick={() => toast('Promo code field opened.', 'info')}>
              <Gift /> Promo code
            </button>
          </div>

          <div className="ticket-totals">
            <div><span>Subtotal</span><b>{currency(subtotal, 2)}</b></div>
            {discount > 0 && <div className="discount"><span>Member discount</span><b>−{currency(discount, 2)}</b></div>}
            <div><span>Tax (8.25%)</span><b>{currency(tax, 2)}</b></div>
            <div><span>Tip</span><b>{currency(tip, 2)}</b></div>
            <div className="ticket-total"><span>Total</span><b>{currency(total, 2)}</b></div>
          </div>

          <button className="btn btn-primary btn-block btn-lg" onClick={() => setPayOpen(true)} disabled={cart.length === 0}>
            <CreditCard /> Take payment
          </button>
          <p className="ticket-foot">
            <CalendarDays /> Receipt by email · {client?.loyaltyPoints ?? 0} + {Math.round(total)} points
          </p>
        </aside>
      </div>

      {payOpen && (
        <Modal
          title="Take payment"
          description={`${cart.length} items · ${client?.name}`}
          onClose={() => setPayOpen(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setPayOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={finishSale}>
                <Check /> Charge {currency(total, 2)}
              </button>
            </>
          }
        >
          <div className="payment-summary">
            <span>Amount due</span>
            <b>{currency(total, 2)}</b>
            <em>Includes {currency(tip, 2)} tip and {currency(tax, 2)} tax</em>
          </div>
          <div className="payment-methods">
            {[
              { id: 'Card', label: 'Card', desc: 'Tap, insert or swipe', icon: CreditCard },
              { id: 'Cash', label: 'Cash', desc: 'Open the drawer', icon: Banknote },
              { id: 'Gift card', label: 'Gift card', desc: 'Scan or enter a code', icon: Gift },
            ].map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  className={method === option.id ? 'active' : ''}
                  onClick={() => setMethod(option.id as typeof method)}
                >
                  <span><Icon /></span>
                  <b>{option.label}</b>
                  <em>{option.desc}</em>
                  {method === option.id && <Check className="payment-check" />}
                </button>
              );
            })}
          </div>
          <div className="payment-card-preview">
            <div className="card-chip" />
            <span>•••• 4242</span>
            <span>SalonPulse Pay</span>
          </div>
          <div className="payment-split">
            <button className="btn btn-ghost btn-sm" onClick={() => toast('Split payment panel opened.', 'info')}>
              <Plus /> Split payment
            </button>
            <span>Card terminal ready</span>
          </div>

          {canStripe && (
            <div className="stripe-pay-block">
              <button
                className="btn btn-ink btn-block"
                onClick={payWithStripe}
                disabled={stripeBusy || total <= 0}
              >
                <CreditCard />
                {stripeBusy ? 'Opening Stripe…' : `Pay ${currency(total, 2)} securely with Stripe`}
              </button>
              <span>Card details stay with Stripe. SalonPulse never sees them.</span>
            </div>
          )}
        </Modal>
      )}

      {receipt && (
        <Modal
          title="Payment received"
          description={`${receipt.method} · ${receipt.client}`}
          onClose={() => setReceipt(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setReceipt(null)}>New sale</button>
              <button className="btn btn-primary" onClick={() => { setReceipt(null); toast('Receipt emailed.'); }}>
                <ArrowRight /> Email receipt
              </button>
            </>
          }
        >
          <div className="receipt">
            <div className="receipt-check"><Check /></div>
            <span className="receipt-amount">{currency(receipt.total, 2)}</span>
            <span className="receipt-method">Paid by {receipt.method}</span>
            <div className="receipt-lines">
              {receipt.items.map((item) => (
                <div key={item.name}><span>{item.qty} × {item.name}</span><b>{currency(item.price * item.qty, 2)}</b></div>
              ))}
              <div><span>Subtotal</span><b>{currency(receipt.subtotal, 2)}</b></div>
              {receipt.discount > 0 && <div><span>Discount</span><b>−{currency(receipt.discount, 2)}</b></div>}
              <div><span>Tax</span><b>{currency(receipt.tax, 2)}</b></div>
              <div><span>Tip</span><b>{currency(receipt.tip, 2)}</b></div>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
