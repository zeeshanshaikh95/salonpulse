import { useState } from 'react';
import {
  Check,
  CreditCard,
  Download,
  Gift,
  Mail,
  Plus,
  Search,
  Send,
  Sparkles,
  WalletCards,
} from 'lucide-react';
import { useSalon } from '../../store';
import { Modal, PageHeader, SearchInput, StatusBadge } from '../../components/ui';
import { currency, prettyDate } from '../../lib';

const cardDesigns = [
  { id: 'ritual', name: 'Ritual', bg: '#14110f', accent: '#d8f273', text: 'A little time. A lot of you.' },
  { id: 'glow', name: 'Glow', bg: '#E8674A', accent: '#fbe2dc', text: 'For the person who glows.' },
  { id: 'calm', name: 'Calm', bg: '#2F7D6D', accent: '#dcece7', text: 'Slow down. Stay awhile.' },
];

export function GiftCardsPage() {
  const { giftCards, addGiftCard, toast } = useSalon();
  const [query, setQuery] = useState('');
  const [issueOpen, setIssueOpen] = useState(false);
  const [amount, setAmount] = useState(150);
  const [design, setDesign] = useState('ritual');
  const [issued, setIssued] = useState<{ code: string; amount: number; recipient: string } | null>(null);
  const [recipient, setRecipient] = useState('Naomi Watts');
  const [giftEmail, setGiftEmail] = useState('naomi@email.com');
  const [giftFrom, setGiftFrom] = useState('Jordan Lee');
  const [giftNote, setGiftNote] = useState('A little time for you. Enjoy every minute.');

  const filtered = giftCards.filter(
    (card) =>
      card.code.toLowerCase().includes(query.toLowerCase()) ||
      card.recipient.toLowerCase().includes(query.toLowerCase()) ||
      card.purchaser.toLowerCase().includes(query.toLowerCase()),
  );
  const sold = giftCards.reduce((sum, card) => sum + card.value, 0);
  const outstanding = giftCards.reduce((sum, card) => sum + card.balance, 0);
  const redeemed = sold - outstanding;
  const activeDesign = cardDesigns.find((item) => item.id === design)!;

  return (
    <>
      <PageHeader
        eyebrow="Gift cards"
        title="A thoughtful gift, tracked."
        description="Sell digital and physical gift cards, check balances and turn a gift into a first visit."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => toast('Gift card report exported.')}>
              <Download /> Export report
            </button>
            <button className="btn btn-primary" onClick={() => setIssueOpen(true)}>
              <Plus /> Issue gift card
            </button>
          </>
        }
      />

      <div className="gift-stats">
        <div><span>Sold this month</span><b>{currency(sold)}</b><em>+18% vs last month</em></div>
        <div><span>Outstanding balance</span><b>{currency(outstanding)}</b><em>{giftCards.filter((card) => card.status === 'Active').length} active cards</em></div>
        <div><span>Redeemed</span><b>{currency(redeemed)}</b><em>Liability reducing</em></div>
        <div><span>Average value</span><b>{currency(Math.round(sold / giftCards.length))}</b><em>Most popular: $150</em></div>
      </div>

      <div className="gift-layout">
        <section className="gift-builder">
          <div className="gift-builder-head">
            <div>
              <span className="panel-kicker">Live gift card</span>
              <h2>Make someone’s day</h2>
            </div>
            <span className="badge badge-teal"><Sparkles /> Live preview</span>
          </div>
          <div
            className="gift-card-visual"
            style={{ background: activeDesign.bg, color: activeDesign.accent }}
          >
            <div className="gift-card-top">
              <span className="pulse-logo light">
                <span className="pulse-mark" style={{ background: activeDesign.accent, color: activeDesign.bg }}>
                  <svg viewBox="0 0 32 32" fill="none">
                    <path d="M3 17h5l2.2-6 3.9 13 3.7-17 3.6 14 2.1-4h5.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="pulse-word">Salon<span style={{ color: activeDesign.accent }}>Pulse</span></span>
              </span>
              <span className="gift-card-brand">THE GILDED ROOM</span>
            </div>
            <div className="gift-card-amount">
              <span>GIFT CARD</span>
              <b>{currency(amount)}</b>
            </div>
            <div className="gift-card-bottom">
              <span>{activeDesign.text}</span>
              <span className="mono">SP-••••-••••</span>
            </div>
            <div className="gift-card-shine" />
          </div>
          <div className="gift-controls">
            <span className="field-label">Amount</span>
            <div className="gift-amounts">
              {[50, 100, 150, 250, 500].map((value) => (
                <button key={value} className={amount === value ? 'active' : ''} onClick={() => setAmount(value)}>
                  {currency(value)}
                </button>
              ))}
            </div>
            <span className="field-label">Design</span>
            <div className="gift-designs">
              {cardDesigns.map((item) => (
                <button
                  key={item.id}
                  className={design === item.id ? 'active' : ''}
                  onClick={() => setDesign(item.id)}
                  style={{ background: item.bg }}
                  aria-label={item.name}
                >
                  {design === item.id && <Check />}
                </button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary btn-block" onClick={() => setIssueOpen(true)}>
            <Gift /> Issue this gift card
          </button>
        </section>

        <section className="panel gift-list-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Ledger</span>
              <h2>Gift cards</h2>
            </div>
            <span className="badge badge-outline">{filtered.length} cards</span>
          </div>
          <div className="gift-list-search">
            <SearchInput value={query} onChange={setQuery} placeholder="Search code, recipient or purchaser" />
          </div>
          <div className="gift-card-list">
            {filtered.map((card) => (
              <div className="gift-row" key={card.id}>
                <span className="gift-row-icon"><Gift /></span>
                <div className="gift-row-main">
                  <b>{card.recipient}</b>
                  <span className="mono">{card.code}</span>
                  <em>From {card.purchaser} · {prettyDate(card.issued)}</em>
                </div>
                <div className="gift-row-balance">
                  <b>{currency(card.balance)}</b>
                  <span>of {currency(card.value)}</span>
                </div>
                <StatusBadge status={card.status} />
                <button className="icon-btn sm" onClick={() => toast(`Gift card ${card.code} opened.`, 'info')} aria-label="Open gift card">
                  <WalletCards />
                </button>
              </div>
            ))}
          </div>
          <div className="gift-list-foot">
            <span><CreditCard /> Redeem at checkout</span>
            <span><Send /> Resend by email</span>
          </div>
        </section>
      </div>

      {issueOpen && (
        <Modal
          title="Issue a gift card"
          description="We’ll generate a code and email it to the recipient."
          onClose={() => setIssueOpen(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setIssueOpen(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  const card = addGiftCard({
                    value: amount,
                    balance: amount,
                    recipient: recipient || 'A friend',
                    purchaser: giftFrom || 'The Gilded Room',
                  });
                  setIssued({ code: card.code, amount, recipient: card.recipient });
                  setIssueOpen(false);
                  toast('Gift card issued and emailed.');
                }}
              >
                <Send /> Issue & email
              </button>
            </>
          }
        >
          <div className="appointment-form">
            <div className="form-row">
              <div className="field">
                <label htmlFor="gift-recipient">Recipient name</label>
                <input id="gift-recipient" className="input" value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder="Naomi Watts" />
              </div>
              <div className="field">
                <label htmlFor="gift-email">Recipient email</label>
                <input id="gift-email" className="input" type="email" value={giftEmail} onChange={(event) => setGiftEmail(event.target.value)} placeholder="naomi@email.com" />
              </div>
            </div>
            <div className="form-row">
              <div className="field">
                <label htmlFor="gift-value">Value</label>
                <input id="gift-value" className="input" value={amount} onChange={(event) => setAmount(Number(event.target.value.replace(/\D/g, '')) || 0)} inputMode="numeric" />
              </div>
              <div className="field">
                <label htmlFor="gift-from">From</label>
                <input id="gift-from" className="input" value={giftFrom} onChange={(event) => setGiftFrom(event.target.value)} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="gift-note">Message</label>
              <textarea id="gift-note" className="textarea" value={giftNote} onChange={(event) => setGiftNote(event.target.value)} placeholder="A little time for you. Enjoy every minute." />
            </div>
            <div className="gift-notice">
              <Mail size={14} /> Delivered instantly. Can be redeemed online or in the salon.
            </div>
          </div>
        </Modal>
      )}

      {issued && (
        <Modal
          title="Gift card issued"
          description="Ready to make someone’s week."
          onClose={() => setIssued(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setIssued(null)}>Done</button>
              <button className="btn btn-primary" onClick={() => { toast('Gift card emailed again.'); setIssued(null); }}>
                <Mail /> Resend email
              </button>
            </>
          }
        >
          <div className="issued-card">
            <div className="issued-check"><Check /></div>
            <b>{currency(issued.amount)}</b>
            <span>for {issued.recipient}</span>
            <div className="issued-code">
              <span>CODE</span>
              <b className="mono">{issued.code}</b>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
