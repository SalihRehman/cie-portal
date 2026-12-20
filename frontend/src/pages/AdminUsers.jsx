import { useState } from 'react';
import Badge from '../components/Badge.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import DataTable from '../components/DataTable.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';
import QueryError from '../components/QueryError.jsx';
import SearchInput from '../components/SearchInput.jsx';
import Select from '../components/Select.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useList } from '../hooks/useList.js';
import { api } from '../services/api.js';
import { fmtDate } from '../utils/format.js';
import { opts } from '../utils/options.js';

const ROLES = ['admin', 'editor', 'viewer'];
const ROLE_TONE = { admin: 'danger', editor: 'info', viewer: 'neutral' };

export default function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const list = useList('/admin/users', { sort: { key: 'created_at', dir: 'desc' }, filters: { role: '' } });
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await api(`/admin/users/${pending.user.id}`, { method: 'PATCH', body: { role: pending.role } });
      toast.success(`${pending.user.email} is now ${pending.role}`);
      list.reload();
      setPending(null);
    } catch (ex) {
      toast.error(ex.message);
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'email', label: 'Email', sortable: true, render: (r) => (r.id === me.id ? <>{r.email} <Badge tone="primary">you</Badge></> : r.email) },
    { key: 'role', label: 'Role', sortable: true, render: (r) => <Badge tone={ROLE_TONE[r.role]}>{r.role}</Badge> },
    { key: 'created_at', label: 'Joined', sortable: true, render: (r) => fmtDate(r.created_at) },
    {
      key: 'change',
      label: 'Change role',
      render: (r) => (
        <select
          className="select__control"
          aria-label={`Change role for ${r.email}`}
          value={r.role}
          disabled={r.id === me.id}
          title={r.id === me.id ? 'You cannot change your own role' : undefined}
          onChange={(e) => setPending({ user: r, role: e.target.value })}
        >
          {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
        </select>
      ),
    },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>User management</h1>
          <p className="muted">Manage roles for members of your organization.</p>
        </div>
      </div>

      <div className="toolbar">
        <SearchInput onSearch={list.search} label="Search users" placeholder="Search by email…" />
        <Select id="f-role" label="Role" placeholder="All" options={opts(ROLES)} value={list.filters.role} onChange={(e) => list.setFilter('role', e.target.value)} />
      </div>

      {list.error ? (
        <QueryError error={list.error} onRetry={list.reload} />
      ) : (
        <>
          <DataTable caption="Users" columns={columns} rows={list.rows} loading={list.loading} sort={list.sort} onSort={list.toggleSort}
            empty={<EmptyState title="No users found" description="Try clearing the filter or search." />} />
          <Pagination page={list.page} size={list.size} total={list.total} onPage={list.setPage} />
        </>
      )}

      <ConfirmDialog
        open={!!pending}
        title="Change role"
        message={pending ? `Change ${pending.user.email} from ${pending.user.role} to ${pending.role}?` : ''}
        confirmLabel="Change role"
        danger={pending?.role === 'admin' || pending?.user.role === 'admin'}
        busy={busy}
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      />
    </>
  );
}
