'use client';
import { useState } from 'react';

type Badge = { id: string; userId: string; name: string; icon: string; awardedFor: string; createdAt: string };

export function BadgesTab({ badges, users, act }: { badges: Badge[]; users: { id: string; name: string }[]; act: (url: string, init?: RequestInit) => Promise<void> }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🏅');
  const [userId, setUserId] = useState('');
  const [awardedFor, setAwardedFor] = useState('');

  async function create() {
    if (!name.trim() || !userId) return;
    await act('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create_badge', name: name.trim(), icon: icon.trim() || '🏅', userId, awardedFor: awardedFor.trim() || 'Custom achievement' }),
    });
    setName(''); setIcon('🏅'); setUserId(''); setAwardedFor('');
  }

  async function remove(id: string) {
    if (!confirm('Revoke this badge?')) return;
    await act('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_badge', id }),
    });
  }

  return (
    <div className="space-y-4">
      <div className="glass p-4">
        <p className="text-sm font-bold">Issue a custom badge</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <input className="input" placeholder="Badge name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="input" placeholder="Icon (emoji)" value={icon} onChange={(e) => setIcon(e.target.value)} maxLength={4} />
          <select className="input" value={userId} onChange={(e) => setUserId(e.target.value)}>
            <option value="">Select student…</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <input className="input" placeholder="Awarded for…" value={awardedFor} onChange={(e) => setAwardedFor(e.target.value)} />
        </div>
        <button className="btn-primary mt-3" onClick={create} disabled={!name.trim() || !userId}>Issue badge</button>
      </div>
      <div className="glass overflow-x-auto p-2">
        <table className="table">
          <thead><tr><th>Icon</th><th>Name</th><th>Student</th><th>Reason</th><th>Date</th><th></th></tr></thead>
          <tbody>
            {badges.length === 0 && <tr><td colSpan={6} className="text-center text-muted">No badges yet.</td></tr>}
            {badges.map((b) => {
              const u = users.find((x) => x.id === b.userId);
              return (
                <tr key={b.id}>
                  <td className="text-2xl">{b.icon}</td>
                  <td>{b.name}</td>
                  <td className="text-muted">{u?.name || '—'}</td>
                  <td className="text-muted">{b.awardedFor}</td>
                  <td className="text-muted">{new Date(b.createdAt).toLocaleDateString()}</td>
                  <td><button className="text-xs text-red-400 hover:underline" onClick={() => remove(b.id)}>Revoke</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
