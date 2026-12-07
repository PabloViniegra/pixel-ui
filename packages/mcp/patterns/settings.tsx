import {
  BellIcon,
  Button,
  Checkbox,
  Field,
  Heading,
  HomeIcon,
  Input,
  KeyIcon,
  Select,
  Separator,
  SettingsIcon,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarToggle,
  Stack,
  Text,
  Textarea,
  Toaster,
  toast,
  UserIcon,
} from '@pablo-v/react';
import { type FormEvent, useState } from 'react';

interface Profile {
  name: string;
  email: string;
  bio: string;
  timezone: string;
  weeklyDigest: boolean;
  deployAlerts: boolean;
}

interface SettingsProps {
  profile: Profile;
  save: (profile: Profile) => Promise<void>;
}

export function Settings({ profile, save }: SettingsProps) {
  const [pending, setPending] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name')).trim();
    if (!name) {
      setNameError('Enter a display name.');
      return;
    }
    setNameError(null);
    setPending(true);
    try {
      await save({
        name,
        email: profile.email,
        bio: String(data.get('bio')),
        timezone: String(data.get('timezone')),
        weeklyDigest: data.has('weeklyDigest'),
        deployAlerts: data.has('deployAlerts'),
      });
      toast.success('Settings saved');
    } catch {
      toast.error('Could not save settings', {
        description: 'Check your connection and try again.',
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100dvh' }}>
      <Sidebar>
        <SidebarHeader>
          <Text weight="semibold">Acme</Text>
          <SidebarToggle />
        </SidebarHeader>
        <SidebarContent aria-label="Main">
          <SidebarGroup>
            <SidebarItem href="/" icon={<HomeIcon />}>
              Overview
            </SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="Settings">
            <SidebarItem href="/settings/profile" icon={<UserIcon />} current>
              Profile
            </SidebarItem>
            <SidebarItem href="/settings/notifications" icon={<BellIcon />}>
              Notifications
            </SidebarItem>
            <SidebarItem href="/settings/tokens" icon={<KeyIcon />} badge="3">
              API tokens
            </SidebarItem>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarItem href="/settings/workspace" icon={<SettingsIcon />}>
            Workspace
          </SidebarItem>
        </SidebarFooter>
      </Sidebar>

      <Stack as="main" gap={6} style={{ flex: 1, maxWidth: 640, padding: 'var(--pxl-space-8)' }}>
        <Stack gap={1}>
          <Heading level={1} size="xl">
            Profile
          </Heading>
          <Text tone="muted">How you appear to your team.</Text>
        </Stack>

        <form onSubmit={submit} noValidate>
          <Stack gap={6}>
            <Stack as="section" gap={4} aria-labelledby="profile-heading">
              <Heading level={2} size="md" id="profile-heading">
                Public profile
              </Heading>
              <Field label="Display name" required error={nameError}>
                <Input name="name" defaultValue={profile.name} autoComplete="name" />
              </Field>
              <Field label="Email" description="Contact support to change it.">
                <Input value={profile.email} readOnly />
              </Field>
              <Field label="Bio" description="A sentence or two. Markdown is not supported.">
                <Textarea name="bio" defaultValue={profile.bio} rows={3} autoResize />
              </Field>
              <Field label="Time zone">
                <Select name="timezone" defaultValue={profile.timezone}>
                  <option value="Europe/Madrid">Madrid (CET)</option>
                  <option value="Europe/London">London (GMT)</option>
                  <option value="America/New_York">New York (ET)</option>
                  <option value="America/Los_Angeles">Los Angeles (PT)</option>
                </Select>
              </Field>
            </Stack>

            <Separator decorative={false} />

            <Stack as="section" gap={4} aria-labelledby="email-heading">
              <Heading level={2} size="md" id="email-heading">
                Email notifications
              </Heading>
              <Checkbox
                name="weeklyDigest"
                label="Weekly digest"
                defaultChecked={profile.weeklyDigest}
              />
              <Checkbox
                name="deployAlerts"
                label="Failed deploy alerts"
                description="Sent to your email when a production deploy fails."
                defaultChecked={profile.deployAlerts}
              />
            </Stack>

            <Stack direction="row" justify="end" gap={3}>
              <Button type="reset" variant="ghost" onClick={() => setNameError(null)}>
                Discard
              </Button>
              <Button type="submit" loading={pending}>
                Save changes
              </Button>
            </Stack>
          </Stack>
        </form>
      </Stack>
      <Toaster />
    </div>
  );
}
