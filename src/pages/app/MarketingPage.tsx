import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Eye,
  Globe,
  Mail,
  Megaphone,
  MessageSquare,
  Pause,
  Play,
  Plus,
  Send,
  Star,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { useSalon } from '../../store';
import { Modal, PageHeader, Progress, SearchInput, StatusBadge, Switch } from '../../components/ui';
import { currency, prettyDate } from '../../lib';
import type { Campaign } from '../../types';

const channelIcons = {
  Email: Mail,
  SMS: MessageSquare,
  WhatsApp: MessageSquare,
  Social: Globe,
};

export function MarketingPage() {
  const {
    campaigns,
    automations,
    clients,
    toggleCampaign,
    toggleAutomation,
    addCampaign,
    toast,
  } = useSalon();
  const [params, setParams] = useSearchParams();
  const [createOpen, setCreateOpen] = useState(params.get('new') === '1');
  const [tab, setTab] = useState<'campaigns' | 'automations' | 'reputation'>('campaigns');
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () => campaigns.filter((campaign) => campaign.name.toLowerCase().includes(query.toLowerCase())),
    [campaigns, query],
  );
  const active = campaigns.filter((campaign) => campaign.status === 'Active').length;
  const attributed = campaigns.reduce((sum, campaign) => sum + campaign.revenue, 0);
  const sent = campaigns.reduce((sum, campaign) => sum + campaign.sent, 0);
  const avgOpen = Math.round(
    campaigns.filter((campaign) => campaign.openRate > 0).reduce((sum, campaign) => sum + campaign.openRate, 0) /
      Math.max(1, campaigns.filter((campaign) => campaign.openRate > 0).length),
  );

  return (
    <>
      <PageHeader
        eyebrow="Client messages"
        title="Marketing with a memory."
        description="No AI, no guesswork. Clear segments, honest messages and revenue you can trace back to the send."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => toast('Audience export prepared.', 'info')}>
              <Users /> Audience
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                setCreateOpen(true);
                setParams({ new: '1' });
              }}
            >
              <Plus /> New campaign
            </button>
          </>
        }
      />

      <div className="marketing-stats">
        <div><span>Sales from messages</span><b>{currency(attributed)}</b><em><TrendingUp /> +22% vs last month</em></div>
        <div><span>Messages sent</span><b>{sent.toLocaleString()}</b><em>{active} active campaigns</em></div>
        <div><span>Messages opened</span><b>{avgOpen}%</b><em>Industry avg. 31%</em></div>
        <div><span>Review rating</span><b>4.9</b><em><Star size={12} fill="currentColor" /> 1,240 reviews</em></div>
      </div>

      <div className="marketing-toolbar">
        <div className="tabs">
          <button className={tab === 'campaigns' ? 'active' : ''} onClick={() => setTab('campaigns')}>
            Campaigns
          </button>
          <button className={tab === 'automations' ? 'active' : ''} onClick={() => setTab('automations')}>
            Automations <span className="tab-count">{automations.filter((item) => item.active).length}</span>
          </button>
          <button className={tab === 'reputation' ? 'active' : ''} onClick={() => setTab('reputation')}>
            Reviews
          </button>
        </div>
        {tab === 'campaigns' && <SearchInput value={query} onChange={setQuery} placeholder="Search campaigns" />}
        <span className="ai-free-pill"><Zap /> AI-free, always</span>
      </div>

      {tab === 'campaigns' && (
        <div className="marketing-layout">
          <section className="panel campaigns-panel">
            <div className="panel-head">
              <div>
                <span className="panel-kicker">{campaigns.length} campaigns</span>
                <h2>Every send, accounted for</h2>
              </div>
              <span className="badge badge-teal">{active} live</span>
            </div>
            <div className="campaign-table">
              <div className="campaign-table-head">
                <span>Campaign</span>
                <span>Audience</span>
                <span>Sent</span>
                <span>Open</span>
                <span>Revenue</span>
                <span>Status</span>
                <span />
              </div>
              {filtered.map((campaign) => {
                const Icon = channelIcons[campaign.channel];
                return (
                  <div className="campaign-row" key={campaign.id}>
                    <div className="campaign-name">
                      <span className={`channel-icon channel-${campaign.channel.toLowerCase()}`}><Icon /></span>
                      <span>
                        <b>{campaign.name}</b>
                        <em>{campaign.channel} · {prettyDate(campaign.date)}</em>
                      </span>
                    </div>
                    <span className="campaign-audience">{campaign.audience}</span>
                    <span>{campaign.sent.toLocaleString()}</span>
                    <span>{campaign.openRate ? `${campaign.openRate}%` : '—'}</span>
                    <span className="campaign-revenue">{campaign.revenue ? currency(campaign.revenue) : '—'}</span>
                    <StatusBadge status={campaign.status} />
                    <div className="campaign-actions">
                      {(campaign.status === 'Active' || campaign.status === 'Paused') && (
                        <button
                          className="icon-btn sm"
                          onClick={() => {
                            toggleCampaign(campaign.id);
                            toast(campaign.status === 'Active' ? 'Campaign paused.' : 'Campaign resumed.', 'info');
                          }}
                          aria-label="Toggle campaign"
                        >
                          {campaign.status === 'Active' ? <Pause /> : <Play />}
                        </button>
                      )}
                      <button className="icon-btn sm" onClick={() => toast('Campaign report opened.', 'info')} aria-label="Campaign report">
                        <ArrowUpRight />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="marketing-side">
            <section className="panel audience-panel">
              <div className="panel-head">
                <div>
                  <span className="panel-kicker">Audiences</span>
                  <h2>Ready-made segments</h2>
                </div>
                <Users />
              </div>
              <div className="audience-list">
                {[
                  ['VIP clients', 42, 'Average spend $280+', '#E8674A'],
                  ['Lapsed 90+ days', 68, 'Worth a gentle nudge', '#C29238'],
                  ['New this month', 18, 'Send a welcome ritual', '#2F7D6D'],
                  ['Colour clients', 96, 'Due a gloss refresh', '#7C63B0'],
                  ['Bridal leads', 12, 'Upcoming wedding dates', '#327AA3'],
                ].map(([name, count, detail, color]) => (
                  <button className="audience-row" key={name as string} onClick={() => toast(`Audience “${name}” selected.`, 'info')}>
                    <span className="audience-dot" style={{ background: color as string }} />
                    <span>
                      <b>{name}</b>
                      <em>{detail}</em>
                    </span>
                    <b>{count}</b>
                  </button>
                ))}
              </div>
              <button className="btn btn-outline btn-sm btn-block" onClick={() => toast('Segment builder opened.', 'info')}>
                <Plus /> Build a segment
              </button>
            </section>

            <section className="panel send-preview">
              <span className="panel-kicker">Next scheduled</span>
              <div className="send-preview-head">
                <span className="badge badge-blue"><CalendarDays /> {prettyDate(campaigns.find((item) => item.status === 'Scheduled')?.date ?? '2026-05-18')}</span>
                <span>10:00 AM</span>
              </div>
              <h3>The bridal edit</h3>
              <p>To 12 bridal leads. Plain text, warm, one clear next step.</p>
              <div className="email-preview">
                <div><span>From</span><b>The Gilded Room</b></div>
                <div><span>Subject</span><b>Your wedding hair, sorted.</b></div>
                <p>Hi Zara — your trial is on our mind. We’ve opened two private bridal slots…</p>
              </div>
              <button className="btn btn-outline btn-sm btn-block" onClick={() => toast('Campaign editor opened.', 'info')}>
                <Eye /> Preview & edit
              </button>
            </section>
          </aside>
        </div>
      )}

      {tab === 'automations' && (
        <div className="automation-page">
          <div className="automation-banner">
            <span className="automation-banner-icon"><Zap /></span>
            <div>
              <b>Rules you can read in one breath.</b>
              <span>If this happens, do that. Every automation is visible, editable and reversible.</span>
            </div>
            <span className="badge badge-lime">AI-free</span>
          </div>
          <div className="automation-page-grid">
            {automations.map((automation) => (
              <article className={`automation-item${automation.active ? ' active' : ''}`} key={automation.id}>
                <div className="automation-item-head">
                  <span className="automation-trigger"><Zap /></span>
                  <Switch checked={automation.active} onChange={() => toggleAutomation(automation.id)} />
                </div>
                <h3>{automation.name}</h3>
                <div className="automation-rule">
                  <div><span>WHEN</span><b>{automation.trigger}</b></div>
                  <div><span>THEN</span><b>{automation.action}</b></div>
                </div>
                <div className="automation-item-stats">
                  <div><span>Runs</span><b>{automation.runs.toLocaleString()}</b></div>
                  <div><span>Conversion</span><b>{automation.conversion}%</b></div>
                  <Progress value={automation.conversion} color={automation.active ? 'var(--teal)' : 'var(--muted-2)'} height={4} />
                </div>
                <button className="text-button" onClick={() => toast('Automation editor opened.', 'info')}>
                  Edit rule <ArrowUpRight />
                </button>
              </article>
            ))}
            <button className="automation-add" onClick={() => toast('New automation builder opened.', 'info')}>
              <Plus />
              <b>Build a new rule</b>
              <span>Start from a trigger, not a template.</span>
            </button>
          </div>
          <div className="automation-log">
            <div className="panel-head">
              <div>
                <span className="panel-kicker">Last 24 hours</span>
                <h2>What ran while you worked</h2>
              </div>
              <span className="badge badge-outline">Audit log</span>
            </div>
            {[
              ['Appointment reminder', '26 sent', '2 min ago', 'var(--teal)'],
              ['Rebook nudge', '3 booked · $480', '18 min ago', 'var(--coral)'],
              ['Review request', '4 sent · 2 reviews', '1 hr ago', 'var(--gold)'],
              ['Low stock alert', '2 products flagged', '3 hrs ago', 'var(--plum)'],
            ].map(([name, detail, time, color]) => (
              <div className="automation-log-row" key={name as string}>
                <span className="audience-dot" style={{ background: color as string }} />
                <b>{name}</b>
                <span>{detail}</span>
                <em>{time}</em>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reputation' && (
        <div className="reputation-layout">
          <section className="panel reputation-summary">
            <span className="panel-kicker">Reviews</span>
            <div className="reputation-score">
              <b>4.9</b>
              <div>
                <span>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={17} fill="currentColor" />)}</span>
                <em>1,240 reviews across Google and Instagram</em>
              </div>
            </div>
            <div className="rating-bars">
              {[5, 4, 3, 2, 1].map((rating, index) => (
                <div key={rating}>
                  <span>{rating}</span>
                  <Progress value={[92, 6, 1, 0.5, 0.5][index]} color="var(--gold)" height={5} />
                  <b>{[92, 6, 1, 1, 0][index]}%</b>
                </div>
              ))}
            </div>
            <div className="reputation-stats">
              <div><span>Response rate</span><b>98%</b></div>
              <div><span>Avg. response</span><b>3.2 hrs</b></div>
              <div><span>New this month</span><b>42</b></div>
            </div>
          </section>

          <section className="panel review-panel">
            <div className="panel-head">
              <div>
                <span className="panel-kicker">Latest reviews</span>
                <h2>In their words</h2>
              </div>
              <button className="panel-link" onClick={() => toast('Review inbox opened.', 'info')}>
                Open inbox <ArrowUpRight />
              </button>
            </div>
            <div className="review-list">
              {[
                ['Naomi W.', 5, 'Maya listened to every tiny detail. I have never had a cut grow out this well.', '2 hours ago', '#E8674A', false],
                ['Marcus L.', 5, 'The colour is exactly the reference — and the head massage was a bonus.', 'Yesterday', '#2F7D6D', true],
                ['Ella C.', 4, 'Beautiful space and a lovely manicure. Slight wait, but the team kept me posted.', '2 days ago', '#C29238', false],
              ].map(([name, rating, text, time, color, replied]) => (
                <div className="review-row" key={name as string}>
                  <div className="review-head">
                    <span className="review-avatar" style={{ background: `color-mix(in srgb, ${color} 16%, white)`, color: color as string }}>{String(name).slice(0, 2)}</span>
                    <div>
                      <b>{name}</b>
                      <span>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={10} fill={star <= Number(rating) ? 'currentColor' : 'none'} />)} · {time}</span>
                    </div>
                    {replied ? <span className="badge badge-teal">Replied</span> : <button className="btn btn-sm btn-outline" onClick={() => toast('Reply composer opened.', 'info')}>Reply</button>}
                  </div>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="panel review-request-panel">
            <div className="panel-head">
              <div>
                <span className="panel-kicker">Review engine</span>
                <h2>Ask at the right moment</h2>
              </div>
              <Star />
            </div>
            <div className="review-request-flow">
              <div><span>1</span><p><b>Two hours after checkout</b><em>Send a one-tap review link by SMS.</em></p></div>
              <div><span>2</span><p><b>If 5 stars</b><em>Invite them to share on Google.</em></p></div>
              <div><span>3</span><p><b>If under 5 stars</b><em>Route privately to the manager first.</em></p></div>
            </div>
            <div className="review-request-foot">
              <Check />
              <span>27% of guests leave a review. No incentives, no filters.</span>
            </div>
          </section>
        </div>
      )}

      {(createOpen || params.get('new') === '1') && (
        <CampaignModal
          onClose={() => {
            setCreateOpen(false);
            setParams({});
          }}
          onSave={(campaign) => {
            addCampaign(campaign);
            setCreateOpen(false);
            setParams({});
            toast('Campaign scheduled. You can edit it until it sends.');
          }}
          clientCount={clients.length}
        />
      )}
    </>
  );
}

function CampaignModal({
  onClose,
  onSave,
  clientCount,
}: {
  onClose: () => void;
  onSave: (campaign: Omit<Campaign, 'id'>) => void;
  clientCount: number;
}) {
  const [name, setName] = useState('');
  const [channel, setChannel] = useState<Campaign['channel']>('Email');
  const [audience, setAudience] = useState('All clients');
  const [message, setMessage] = useState('Hi {{first_name}}, we saved you a little time this week…');
  const [when, setWhen] = useState('schedule');

  return (
    <Modal
      title="New campaign"
      description="A clear message, a real audience, and a send time you choose."
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            disabled={!name.trim()}
            onClick={() =>
              onSave({
                name: name.trim(),
                channel,
                audience,
                status: when === 'now' ? 'Active' : 'Scheduled',
                sent: when === 'now' ? 842 : 0,
                openRate: 0,
                revenue: 0,
                date: when === 'now' ? new Date().toISOString().slice(0, 10) : '2026-05-18',
              })
            }
          >
            <Send /> {when === 'now' ? 'Send now' : 'Schedule campaign'}
          </button>
        </>
      }
    >
      <div className="campaign-builder">
        <div className="campaign-builder-main">
          <div className="field">
            <label htmlFor="campaign-name">Campaign name</label>
            <input id="campaign-name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="The glow season edit" />
          </div>
          <div className="form-row">
            <div className="field">
              <label>Channel</label>
              <div className="channel-picker">
                {(['Email', 'SMS', 'WhatsApp', 'Social'] as Campaign['channel'][]).map((item) => {
                  const Icon = channelIcons[item];
                  return (
                    <button key={item} className={channel === item ? 'active' : ''} onClick={() => setChannel(item)}>
                      <Icon /> {item}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="field">
              <label htmlFor="campaign-audience">Audience</label>
              <select id="campaign-audience" className="select" value={audience} onChange={(event) => setAudience(event.target.value)}>
                <option>All clients ({clientCount})</option>
                <option>VIP clients (42)</option>
                <option>Lapsed 90+ days (68)</option>
                <option>New this month (18)</option>
                <option>Colour clients (96)</option>
                <option>Bridal leads (12)</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="campaign-message">Message</label>
            <textarea id="campaign-message" className="textarea" value={message} onChange={(event) => setMessage(event.target.value)} />
            <span className="field-hint">Use {'{{first_name}}'}, {'{{last_service}}'} or {'{{next_visit}}'}. No AI rewriting, just your words.</span>
          </div>
          <div className="send-time">
            <button className={when === 'schedule' ? 'active' : ''} onClick={() => setWhen('schedule')}>
              <CalendarDays /> Schedule
            </button>
            <button className={when === 'now' ? 'active' : ''} onClick={() => setWhen('now')}>
              <Send /> Send now
            </button>
          </div>
        </div>
        <div className="campaign-builder-preview">
          <span className="panel-kicker">Preview</span>
          <div className="preview-phone">
            <div className="preview-phone-head">
              <span className="preview-phone-avatar">GR</span>
              <div><b>The Gilded Room</b><em>now</em></div>
            </div>
            <div className="preview-bubble">
              {message.replace('{{first_name}}', 'Ava').replace('{{last_service}}', 'Signature Cut').replace('{{next_visit}}', 'Friday 16 May')}
            </div>
            <span className="preview-sent">Delivered · SMS</span>
          </div>
          <div className="preview-meta">
            <span><Users /> 842 recipients</span>
            <span><Check /> Opt-outs respected</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
