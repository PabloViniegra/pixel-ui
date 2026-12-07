import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Code,
  Grid,
  Heading,
  type LogLine,
  Progress,
  RefreshIcon,
  Stack,
  StopIcon,
  Terminal,
  Text,
  Timeline,
  TimelineItem,
} from '@pablo-v/react';

type DeployState = 'queued' | 'building' | 'ready' | 'failed' | 'canceled';

interface DeployEvent {
  id: string;
  title: string;
  time: string;
  dateTime: string;
  tone: 'default' | 'accent' | 'success' | 'warning' | 'danger';
}

interface Deploy {
  id: string;
  commit: string;
  branch: string;
  state: DeployState;
  /** Build progress 0–100, or `null` while the step count is unknown. */
  progress: number | null;
  events: DeployEvent[];
  logs: LogLine[];
}

interface DeployConsoleProps {
  deploy: Deploy;
  onCancel: () => void;
  onRedeploy: () => void;
}

const stateBadge = {
  queued: { tone: 'neutral', label: 'Queued' },
  building: { tone: 'accent', label: 'Building' },
  ready: { tone: 'success', label: 'Ready' },
  failed: { tone: 'danger', label: 'Failed' },
  canceled: { tone: 'warning', label: 'Canceled' },
} as const;

export function DeployConsole({ deploy, onCancel, onRedeploy }: DeployConsoleProps) {
  const running = deploy.state === 'queued' || deploy.state === 'building';
  const badge = stateBadge[deploy.state];
  const status = (
    <Badge tone={badge.tone} dot={running ? 'pulse' : true}>
      {badge.label}
    </Badge>
  );

  return (
    <Stack as="main" gap={6} style={{ padding: 'var(--pxl-space-8)' }}>
      <Stack direction="row" justify="between" align="center" wrap gap={4}>
        <Stack gap={1}>
          <Heading level={1} size="xl">
            Deploy <Code>{deploy.id}</Code>
          </Heading>
          <Text tone="muted" size="sm">
            <Code>{deploy.commit.slice(0, 7)}</Code> on {deploy.branch}
          </Text>
        </Stack>
        {running ? (
          <Button variant="danger" iconStart={<StopIcon />} onClick={onCancel}>
            Cancel deploy
          </Button>
        ) : (
          <Button variant="secondary" iconStart={<RefreshIcon />} onClick={onRedeploy}>
            Redeploy
          </Button>
        )}
      </Stack>

      {running && (
        <Progress
          label="Build progress"
          value={deploy.progress ?? undefined}
          showValue={deploy.progress !== null}
        />
      )}

      <Grid minChildWidth="18rem" gap={6}>
        <Card>
          <CardHeader>
            <CardTitle>Activity</CardTitle>
            <CardDescription>Steps of this deploy, newest last.</CardDescription>
          </CardHeader>
          <CardContent>
            <Timeline>
              {deploy.events.map((event) => (
                <TimelineItem
                  key={event.id}
                  title={event.title}
                  time={event.time}
                  dateTime={event.dateTime}
                  tone={event.tone}
                />
              ))}
            </Timeline>
          </CardContent>
        </Card>

        <Terminal
          title="Build output"
          status={status}
          lines={deploy.logs}
          streaming={running}
          maxLines={2000}
          maxHeight={480}
          placeholder="This deploy produced no output."
        />
      </Grid>
    </Stack>
  );
}
