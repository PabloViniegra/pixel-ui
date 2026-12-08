import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NewProjectForm } from '../guides/react-hook-form.js';
import { InvoiceTable } from '../guides/tanstack-table.js';
import { Analytics } from '../patterns/analytics.js';
import { DeployConsole } from '../patterns/deploy-console.js';
import { Login } from '../patterns/login-2fa.js';
import { Settings } from '../patterns/settings.js';
import { TwoFactorSetup } from '../patterns/two-factor-setup.js';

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
  });
});
