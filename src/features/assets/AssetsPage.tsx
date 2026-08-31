import { useEffect, useState, type FormEvent } from 'react';
import { Drawer } from '../../components/Drawer';
import { assetsApi, type AssetDto, type AssetCondition } from './assets.api';

const CONDITIONS: AssetCondition[] = ['New', 'Good', 'Fair', 'Poor', 'Damaged'];

function assetStatusClass(status: string): string {
  switch (status) {
    case 'Available':
      return 'positive';
    case 'Assigned':
      return 'info';
    default:
      return 'neutral';
  }
}

export function AssetsPage() {
  const [assets, setAssets] = useState<AssetDto[]>([]);
  const [tag, setTag] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [cost, setCost] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [assignEmployeeId, setAssignEmployeeId] = useState<Record<number, string>>({});
  const [assignCondition, setAssignCondition] = useState<Record<number, AssetCondition>>({});
  const [returnCondition, setReturnCondition] = useState<Record<number, AssetCondition>>({});

  async function refresh() {
    setAssets(await assetsApi.list());
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    await assetsApi.create(tag, name, category, cost ? Number(cost) : undefined);
    setTag('');
    setName('');
    setCategory('');
    setCost('');
    setDrawerOpen(false);
    await refresh();
  }

  async function handleAssign(assetId: number) {
    setError(null);
    const employeeId = Number(assignEmployeeId[assetId]);
    const condition = assignCondition[assetId] ?? 'Good';
    if (!employeeId) return alert('Enter an employee ID first.');
    try {
      await assetsApi.assign(assetId, employeeId, condition);
      await refresh();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Assignment failed.');
    }
  }

  async function handleReturn(assetId: number) {
    const condition = returnCondition[assetId] ?? 'Good';
    try {
      await assetsApi.returnAsset(assetId, condition);
      await refresh();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Return failed.');
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <h1>Asset Management</h1>
          <p>Track company assets — assignment, condition, and return history.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="primary-btn" onClick={() => setDrawerOpen(true)}>+ New Asset</button>
        </div>
      </div>

      {error && <p className="message error">{error}</p>}

      <div className="card">
        <div className="card-header"><div><h2>Inventory</h2></div></div>
        <div className="table-scroll">
          <table className="erp-table">
            <thead><tr><th>Tag</th><th>Name</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a.id}>
                  <td>{a.assetTag}</td>
                  <td>{a.name}</td>
                  <td>{a.category}</td>
                  <td><span className={`status-badge ${assetStatusClass(a.status)}`}>{a.status}</span></td>
                  <td>
                    {a.status === 'Available' && (
                      <div className="inline-fields">
                        <input type="number" placeholder="Employee ID" style={{ width: 90 }}
                          onChange={(e) => setAssignEmployeeId({ ...assignEmployeeId, [a.id]: e.target.value })} />
                        <select onChange={(e) => setAssignCondition({ ...assignCondition, [a.id]: e.target.value as AssetCondition })}>
                          {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <button type="button" className="table-btn approve" onClick={() => handleAssign(a.id)}>Assign</button>
                      </div>
                    )}
                    {a.status === 'Assigned' && (
                      <div className="inline-fields">
                        <select onChange={(e) => setReturnCondition({ ...returnCondition, [a.id]: e.target.value as AssetCondition })}>
                          {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <button type="button" className="table-btn edit" onClick={() => handleReturn(a.id)}>Return</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {assets.length === 0 && (
                <tr><td colSpan={5} className="empty-state">No assets in inventory.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={drawerOpen}
        title="New Asset"
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className="secondary-btn" onClick={() => setDrawerOpen(false)}>Cancel</button>
            <button type="submit" form="create-asset-form" className="primary-btn">Add Asset</button>
          </>
        }
      >
        <form id="create-asset-form" className="form-grid cols-1" onSubmit={handleCreate}>
          <div className="form-group">
            <label>Asset Tag</label>
            <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="e.g. LAP-0042" required />
          </div>
          <div className="form-group">
            <label>Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Category</label>
            <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Laptop, Phone…" required />
          </div>
          <div className="form-group">
            <label>Purchase Cost</label>
            <input type="number" value={cost} onChange={(e) => setCost(e.target.value)} />
          </div>
        </form>
      </Drawer>
    </div>
  );
}
