import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NewProjectForm } from '../guides/react-hook-form.js';
import { InvoiceTable } from '../guides/tanstack-table.js';
import { Analytics } from '../patterns/analytics.js';
import { type Member, type MemberQuery, MembersGrid } from '../patterns/data-grid.js';
import { DeployConsole } from '../patterns/deploy-console.js';
import { Login } from '../patterns/login-2fa.js';
import { Settings } from '../patterns/settings.js';
import { TwoFactorSetup } from '../patterns/two-factor-setup.js';

function renderMembersGrid() {
  const members: Member[] = Array.from({ length: 25 }, (_, i) => ({
    id: `m${i + 1}`,
    name: `Member ${String(i + 1).padStart(2, '0')}`,
    email: `member${i + 1}@example.com`,
    role: 'Member',
    status: i % 5 === 0 ? 'invited' : 'active',
    lastActive: '2 days ago',
  }));
  const fetchMembers = vi.fn(async (query: MemberQuery) => {
    const matches = members.filter((m) => m.name.toLowerCase().includes(query.search));
    const start = query.pageIndex * query.pageSize;
    return { rows: matches.slice(start, start + query.pageSize), total: matches.length };
  });
  const onRemove = vi.fn();
  const user = userEvent.setup();
  render(<MembersGrid fetchMembers={fetchMembers} onRemove={onRemove} onChangeRole={vi.fn()} />);
  return { fetchMembers, onRemove, user };
}

describe('patterns', () => {
  it('login moves to the code step when the account needs one', async () => {
    const signIn = vi.fn().mockResolvedValue({ needsCode: true });
    render(<Login signIn={signIn} verifyCode={vi.fn()} onSignedIn={vi.fn()} />);
    await userEvent.type(screen.getByLabelText(/Email/), 'ada@example.com');
    await userEvent.type(screen.getByLabelText(/^Password/), 'hunter2hunter2');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(signIn).toHaveBeenCalledWith('ada@example.com', 'hunter2hunter2');
    expect(await screen.findByText('Two-factor code')).toBeInTheDocument();
  });

  it('login reports a failed code check and clears it on Back', async () => {
    const signIn = vi.fn().mockResolvedValue({ needsCode: true });
    const verifyCode = vi.fn().mockRejectedValue(new Error('offline'));
    render(<Login signIn={signIn} verifyCode={verifyCode} onSignedIn={vi.fn()} />);
    await userEvent.type(screen.getByLabelText(/Email/), 'ada@example.com');
    await userEvent.type(screen.getByLabelText(/^Password/), 'hunter2hunter2');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await screen.findByText('Two-factor code');
    await userEvent.keyboard('123456');
    await waitFor(() => expect(verifyCode).toHaveBeenCalledWith('123456'));
    expect(await screen.findAllByText('Could not verify the code. Try again.')).not.toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: /Back/ }));
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument();
    expect(screen.queryByText('Could not verify the code. Try again.')).not.toBeInTheDocument();
  });

  it('settings refuses an empty display name', async () => {
    const save = vi.fn();
    const profile = {
      name: '',
      email: 'ada@example.com',
      bio: '',
      timezone: 'Europe/Madrid',
      weeklyDigest: true,
      deployAlerts: false,
    };
    render(<Settings profile={profile} save={save} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(screen.getByLabelText(/Display name/)).toHaveAccessibleDescription(
      'Enter a display name.',
    );
    expect(save).not.toHaveBeenCalled();
  });

  it('deploy console offers cancel while building', () => {
    render(
      <DeployConsole
        deploy={{
          id: 'dpl_1',
          commit: 'a1b2c3d4e5',
          branch: 'main',
          state: 'building',
          progress: 40,
          events: [
            { id: '1', title: 'Queued', time: '1m ago', dateTime: '2026-01-01', tone: 'default' },
          ],
          logs: [{ id: 1, text: 'Installing dependencies' }],
        }}
        onCancel={vi.fn()}
        onRedeploy={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'Cancel deploy' })).toBeInTheDocument();
    expect(screen.getByText('Installing dependencies')).toBeInTheDocument();
  });

  it('analytics filters endpoints and shows an empty state', async () => {
    const endpoint = (route: string, requests: number) => ({
      route,
      requests,
      p95: 120,
      errorRate: 0.01,
      hourly: [1, 2, 3],
    });
    render(
      <Analytics
        stats={[
          {
            label: 'Requests',
            value: '1.2M',
            change: '+4%',
            trend: [1, 3, 2],
            format: String,
          },
        ]}
        endpoints={[endpoint('/api/users', 10), endpoint('/api/orders', 20)]}
        uptime={[
          { label: 'Mon', status: 'up' },
          { label: 'Tue', status: 'down' },
        ]}
        traffic={[4, 8, null]}
      />,
    );
    const filter = screen.getByLabelText('Filter endpoints');
    await userEvent.type(filter, 'orders');
    expect(screen.queryByText('/api/users')).not.toBeInTheDocument();
    await userEvent.type(filter, 'zzz');
    expect(screen.getByText('No endpoints match')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /API, last 90 days: 50% uptime/ })).toBeInTheDocument();
  });

  it('two-factor setup shows the QR code and clears a wrong code', async () => {
    const verify = vi.fn().mockResolvedValue(false);
    const onEnabled = vi.fn();
    render(
      <TwoFactorSetup
        issuer="Acme"
        account="ada@example.com"
        secret="JBSWY3DPEHPK3PXP"
        verify={verify}
        onEnabled={onEnabled}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByRole('img', { name: /QR code to add Acme/ })).toBeInTheDocument();
    expect(screen.getByText('JBSW Y3DP EHPK 3PXP')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('textbox')[0] as HTMLElement);
    await userEvent.keyboard('123456');
    await waitFor(() => expect(verify).toHaveBeenCalledWith('123456'));
    expect(await screen.findAllByText(/That code did not match/)).not.toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Turn on' })).toBeDisabled();
    expect(onEnabled).not.toHaveBeenCalled();
  });

  it('data grid fetches server pages and returns to the first page when sorted', async () => {
    const { fetchMembers, user } = renderMembersGrid();
    expect(screen.getByText('Loading members…')).toBeInTheDocument();
    expect(await screen.findByText('Member 01')).toBeInTheDocument();
    expect(screen.getByText('25 members')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    await screen.findByText('Member 11');
    expect(fetchMembers).toHaveBeenLastCalledWith(
      expect.objectContaining({ pageIndex: 1, pageSize: 10 }),
      expect.any(AbortSignal),
    );

    await user.click(screen.getByRole('button', { name: /Name/ }));
    expect(fetchMembers).toHaveBeenLastCalledWith(
      expect.objectContaining({ pageIndex: 0, sorting: [{ id: 'name', desc: false }] }),
      expect.any(AbortSignal),
    );
  });

  it('data grid shows no matches for a search and restores rows when cleared', async () => {
    const { user } = renderMembersGrid();
    await screen.findByText('Member 01');
    await user.type(screen.getByRole('searchbox', { name: 'Search members' }), 'zzz');
    expect(await screen.findByText('No members match')).toBeInTheDocument();
    await user.clear(screen.getByRole('searchbox', { name: 'Search members' }));
    await screen.findByText('Member 01');
  });

  it('data grid removes selected members in bulk and lets users hide columns', async () => {
    const { onRemove, user } = renderMembersGrid();
    await screen.findByText('Member 01');
    await user.click(screen.getByRole('checkbox', { name: 'Select Member 01' }));
    await user.click(screen.getByRole('checkbox', { name: 'Select Member 02' }));
    await user.click(screen.getByRole('button', { name: 'Remove 2 selected' }));
    expect(onRemove).toHaveBeenCalledWith(['m1', 'm2']);

    await user.click(screen.getByRole('button', { name: 'Columns' }));
    await user.click(screen.getByRole('checkbox', { name: 'Email' }));
    expect(screen.queryByRole('columnheader', { name: 'Email' })).toBeNull();
  });

  it('data grid offers a retry when the request fails', async () => {
    const fetchMembers = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ rows: [], total: 0 });
    render(<MembersGrid fetchMembers={fetchMembers} onRemove={vi.fn()} onChangeRole={vi.fn()} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('No members yet')).toBeInTheDocument();
    expect(screen.queryByText('Members could not be loaded')).toBeNull();
  });
});

describe('guides', () => {
  it('react-hook-form shows schema errors through Field', async () => {
    const create = vi.fn();
    render(<NewProjectForm create={create} />);
    await userEvent.click(screen.getByRole('button', { name: 'Create project' }));
    const name = screen.getByLabelText(/Project name/);
    await waitFor(() => expect(name).toHaveAttribute('aria-invalid', 'true'));
    expect(name).toHaveAccessibleDescription('Enter a project name.');
    expect(screen.getByRole('checkbox', { name: /terms/ })).toHaveAccessibleDescription(
      'Accept the terms to continue.',
    );
    const launch = within(screen.getByRole('group', { name: /Launch date/ }));
    expect(launch.getAllByRole('spinbutton')[0]).toHaveAccessibleDescription('Pick a launch date.');
    expect(create).not.toHaveBeenCalled();
  });

  it('tanstack-table sorts, filters and selects', async () => {
    const data = [
      { id: 'INV-2', customer: 'Globex', amount: 300, status: 'open' as const },
      { id: 'INV-1', customer: 'Acme', amount: 100, status: 'paid' as const },
    ];
    render(<InvoiceTable data={data} />);
    const firstId = () => screen.getAllByRole('row')[1]?.textContent;

    const amount = screen.getByRole('button', { name: /Amount/ });
    await userEvent.click(amount);
    await userEvent.click(amount);
    await waitFor(() => expect(firstId()).toContain('INV-1'));
    expect(amount.closest('th')).toHaveAttribute('aria-sort', 'ascending');

    await userEvent.click(screen.getByRole('checkbox', { name: 'Select invoice INV-1' }));
    expect(screen.getByText('1 selected')).toBeInTheDocument();

    const all = screen.getByRole('checkbox', { name: /Select all/ });
    await userEvent.click(all);
    expect(all).toBeChecked();
    expect(all).toHaveProperty('indeterminate', false);

    await userEvent.type(screen.getByLabelText('Search invoices'), 'globex');
    await waitFor(() => expect(screen.queryByText('Acme')).not.toBeInTheDocument());

    await userEvent.type(screen.getByLabelText('Search invoices'), 'zzz');
    expect(await screen.findByRole('heading', { name: 'No invoices match' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Amount/ })).toBeInTheDocument();
  });
});
