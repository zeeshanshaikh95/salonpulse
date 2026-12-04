import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  ClipboardList,
  Download,
  FileSpreadsheet,
  Minus,
  Package,
  PackageCheck,
  Plus,
  Search,
  ShoppingBag,
  Truck,
  WalletCards,
} from 'lucide-react';
import { useSalon } from '../../store';
import { Modal, PageHeader, Progress, SearchInput } from '../../components/ui';
import { currency } from '../../lib';
import type { Product } from '../../types';

const tabs = ['All stock', 'Low stock', 'Retail', 'Back-bar'];

export function InventoryPage() {
  const { products, adjustStock, addProduct, toast } = useSalon();
  const [tab, setTab] = useState('All stock');
  const [query, setQuery] = useState('');
  const [receiveOpen, setReceiveOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const filtered = useMemo(() => {
    const list = products.filter((product) => {
      const matchesQuery =
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.sku.toLowerCase().includes(query.toLowerCase()) ||
        product.brand.toLowerCase().includes(query.toLowerCase());
      if (tab === 'Low stock') return matchesQuery && product.stock <= product.reorderAt;
      return matchesQuery;
    });
    if (tab === 'Low stock') return [...list].sort((a, b) => a.stock / a.reorderAt - b.stock / b.reorderAt);
    return list;
  }, [products, query, tab]);

  const stockValue = products.reduce((sum, product) => sum + product.stock * product.cost, 0);
  const retailValue = products.reduce((sum, product) => sum + product.stock * product.price, 0);
  const lowStock = products.filter((product) => product.stock <= product.reorderAt).length;
  const retailRevenue = 4280;

  return (
    <>
      <PageHeader
        eyebrow="Stock"
        title="Never lose the thread."
        description="Products you sell to clients and the products your team uses every day. We will tell you when something is running low."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => toast('Inventory exported as CSV.')}>
              <Download /> Export stock
            </button>
            <button className="btn btn-outline" onClick={() => setReceiveOpen(true)}>
              <Truck /> Receive stock
            </button>
            <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
              <Plus /> Add product
            </button>
          </>
        }
      />

      <div className="inventory-stats">
        <div><span>Stock on hand</span><b>{products.reduce((sum, product) => sum + product.stock, 0)}</b><em>{currency(stockValue)} at cost</em></div>
        <div><span>Retail value</span><b>{currency(retailValue)}</b><em>At full price</em></div>
        <div><span>Needs reordering</span><b className={lowStock ? 'stat-alert' : ''}>{lowStock}</b><em>Below reorder point</em></div>
        <div><span>Retail revenue</span><b>{currency(retailRevenue)}</b><em>34% attach rate</em></div>
      </div>

      <div className="inventory-toolbar">
        <div className="tabs">
          {tabs.map((item) => (
            <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>
              {item}
              {item === 'Low stock' && <span className="tab-count">{lowStock}</span>}
            </button>
          ))}
        </div>
        <SearchInput value={query} onChange={setQuery} placeholder="Search product, brand or SKU" />
        <button className="btn btn-outline btn-sm" onClick={() => toast('Purchase order draft created.', 'success')}>
          <ClipboardList /> Create PO
        </button>
      </div>

      {lowStock > 0 && (
        <div className="stock-alert">
          <span className="stock-alert-icon"><Boxes /></span>
          <div>
            <b>{lowStock} products are running low</b>
            <span>Reorder now to avoid gaps in your back-bar over the weekend.</span>
          </div>
          <button className="btn btn-sm btn-ink" onClick={() => setTab('Low stock')}>
            Review low stock
          </button>
        </div>
      )}

      <div className="table-card">
        <div className="data-table-wrap">
          <table className="data-table inventory-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Stock</th>
                <th>Cost</th>
                <th>Retail</th>
                <th>Margin</th>
                <th>Adjust</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const ratio = Math.min(100, (product.stock / Math.max(1, product.reorderAt * 3)) * 100);
                const low = product.stock <= product.reorderAt;
                return (
                  <tr key={product.id}>
                    <td>
                      <div className="table-person">
                        <span className={`product-thumb ${low ? 'low' : ''}`}><Package /></span>
                        <span>
                          <b>{product.name}</b>
                          <em>{product.brand} · {product.category}</em>
                        </span>
                      </div>
                    </td>
                    <td><span className="mono">{product.sku}</span></td>
                    <td>
                      <div className="stock-cell">
                        <div>
                          <b className={low ? 'low-text' : ''}>{product.stock}</b>
                          <span>/ reorder at {product.reorderAt}</span>
                        </div>
                        <Progress value={ratio} color={low ? 'var(--coral)' : 'var(--teal)'} height={4} />
                      </div>
                    </td>
                    <td>{currency(product.cost, 2)}</td>
                    <td className="table-money">{currency(product.price, 2)}</td>
                    <td><span className="badge badge-teal">{Math.round(((product.price - product.cost) / product.price) * 100)}%</span></td>
                    <td>
                      <div className="stock-actions">
                        <button onClick={() => adjustStock(product.id, -1)} aria-label="Decrease stock"><Minus /></button>
                        <button onClick={() => adjustStock(product.id, 1)} aria-label="Increase stock"><Plus /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="empty">
            <Package size={24} />
            <strong>No products match that.</strong>
            <span>Try a different search or tab.</span>
          </div>
        )}
        <div className="table-foot">
          <span>{filtered.length} products · {currency(stockValue)} at cost</span>
          <span className="mono">Last counted today at 08:12</span>
        </div>
      </div>

      <div className="inventory-lower">
        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Purchase orders</span>
              <h2>Incoming & drafts</h2>
            </div>
            <button className="panel-link" onClick={() => toast('Purchase order list opened.', 'info')}>
              View all <ArrowUpRight />
            </button>
          </div>
          <div className="po-list">
            {[
              { id: 'PO-1042', supplier: 'Ondine Professional', items: 6, total: 486, status: 'In transit', eta: 'Tue 14 May', color: 'var(--blue)' },
              { id: 'PO-1041', supplier: 'Atelier No. 8', items: 3, total: 214, status: 'Received', eta: 'Yesterday', color: 'var(--teal)' },
              { id: 'PO-1040', supplier: 'Mira Skin Lab', items: 8, total: 692, status: 'Draft', eta: 'Not sent', color: 'var(--gold)' },
            ].map((po) => (
              <div className="po-row" key={po.id}>
                <span className="po-icon" style={{ color: po.color }}><FileSpreadsheet /></span>
                <div>
                  <b>{po.id} · {po.supplier}</b>
                  <span>{po.items} line items · {currency(po.total)}</span>
                </div>
                <span className="badge" style={{ background: `color-mix(in srgb, ${po.color} 14%, white)`, color: po.color }}>{po.status}</span>
                <span className="po-eta">{po.eta}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel stock-health-panel">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">This quarter</span>
              <h2>Retail rhythm</h2>
            </div>
            <ShoppingBag />
          </div>
          <div className="retail-big">
            <div>
              <span>Retail revenue</span>
              <b>$12,480</b>
              <em><ArrowUpRight /> 18% vs last quarter</em>
            </div>
            <div>
              <span>Attach rate</span>
              <b>34%</b>
              <em>Target 40%</em>
            </div>
          </div>
          <div className="retail-bars">
            {[
              ['Repair Ritual Shampoo', 82, '#E8674A'],
              ['Bond Builder No. 3', 64, '#2F7D6D'],
              ['Glass Skin Serum', 58, '#C29238'],
              ['Cloud Nine Spray', 47, '#327AA3'],
            ].map(([name, value, color]) => (
              <div key={name as string}>
                <span>{name}</span>
                <Progress value={Number(value)} color={color as string} height={5} />
                <b>{value}%</b>
              </div>
            ))}
          </div>
          <div className="stock-health-foot">
            <WalletCards />
            <span>Retail is 34% of revenue. Two more add-ons per stylist would hit your 40% target.</span>
          </div>
        </section>
      </div>

      {receiveOpen && (
        <ReceiveStockModal
          onClose={() => setReceiveOpen(false)}
          onReceive={(id, qty) => {
            adjustStock(id, qty);
            setReceiveOpen(false);
            toast(`${qty} units received into stock.`);
          }}
        />
      )}

      {addOpen && (
        <AddProductModal
          onClose={() => setAddOpen(false)}
          onSave={(product) => {
            addProduct(product);
            setAddOpen(false);
            toast(`${product.name} added to inventory.`);
          }}
        />
      )}
    </>
  );
}

function ReceiveStockModal({
  onClose,
  onReceive,
}: {
  onClose: () => void;
  onReceive: (id: string, qty: number) => void;
}) {
  const { products } = useSalon();
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [qty, setQty] = useState('12');
  const product = products.find((item) => item.id === productId);

  return (
    <Modal
      title="Receive stock"
      description="Add units to the shelf and update the stock count instantly."
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onReceive(productId, Number(qty) || 0)}>
            <PackageCheck /> Receive {qty || 0} units
          </button>
        </>
      }
    >
      <div className="appointment-form">
        <div className="field">
          <label htmlFor="receive-product">Product</label>
          <select id="receive-product" className="select" value={productId} onChange={(event) => setProductId(event.target.value)}>
            {products.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.stock} in stock</option>)}
          </select>
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="receive-qty">Quantity received</label>
            <input id="receive-qty" className="input" value={qty} onChange={(event) => setQty(event.target.value.replace(/\D/g, ''))} inputMode="numeric" />
          </div>
          <div className="field">
            <label htmlFor="receive-supplier">Supplier</label>
            <select id="receive-supplier" className="select">
              <option>{product?.brand}</option>
              <option>Other supplier</option>
            </select>
          </div>
        </div>
        <div className="receive-preview">
          <span>New stock level</span>
          <b>{(product?.stock ?? 0) + (Number(qty) || 0)}</b>
          <em>was {product?.stock}</em>
        </div>
      </div>
    </Modal>
  );
}

function AddProductModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (product: Omit<Product, 'id'>) => void;
}) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState('38');
  const [cost, setCost] = useState('14');
  const [stock, setStock] = useState('12');
  const [reorder, setReorder] = useState('6');

  return (
    <Modal
      title="Add a product"
      description="Retail or back-bar. We’ll start tracking it from zero."
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            disabled={!name.trim()}
            onClick={() =>
              onSave({
                name: name.trim(),
                brand: brand || 'House brand',
                sku: `SP-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
                price: Number(price) || 0,
                cost: Number(cost) || 0,
                stock: Number(stock) || 0,
                reorderAt: Number(reorder) || 5,
                category: 'Retail',
              })
            }
          >
            <Plus /> Add product
          </button>
        </>
      }
    >
      <div className="appointment-form">
        <div className="form-row">
          <div className="field">
            <label htmlFor="product-name">Product name</label>
            <input id="product-name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Repair Ritual Shampoo" />
          </div>
          <div className="field">
            <label htmlFor="product-brand">Brand</label>
            <input id="product-brand" className="input" value={brand} onChange={(event) => setBrand(event.target.value)} placeholder="Ondine" />
          </div>
        </div>
        <div className="form-row three">
          <div className="field">
            <label htmlFor="product-cost">Cost</label>
            <input id="product-cost" className="input" value={cost} onChange={(event) => setCost(event.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" />
          </div>
          <div className="field">
            <label htmlFor="product-price">Retail price</label>
            <input id="product-price" className="input" value={price} onChange={(event) => setPrice(event.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" />
          </div>
          <div className="field">
            <label htmlFor="product-stock">Opening stock</label>
            <input id="product-stock" className="input" value={stock} onChange={(event) => setStock(event.target.value.replace(/\D/g, ''))} inputMode="numeric" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="product-reorder">Reorder point</label>
          <input id="product-reorder" className="input" value={reorder} onChange={(event) => setReorder(event.target.value.replace(/\D/g, ''))} inputMode="numeric" />
        </div>
        <div className="form-hint">
          <Search size={13} /> Low stock alerts will appear in your dashboard and notifications.
        </div>
      </div>
    </Modal>
  );
}
