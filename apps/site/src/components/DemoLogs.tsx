import {
  Badge,
  Button,
  type LogLine,
  Progress,
  RefreshIcon,
  Stepper,
  Terminal,
} from '@pablo-v/react';
import { useEffect, useState } from 'react';

export const phases = ['Clone', 'Install', 'Build', 'Deploy'];

const script: (LogLine & { phase: number })[] = [
  { id: 1, phase: 0, time: '12:04:00', text: 'Cloning acme-web@main (a1f9c2e)' },
  { id: 2, phase: 0, time: '12:04:01', level: 'debug', text: 'Restored build cache (212 MB)' },
  { id: 3, phase: 1, time: '12:04:03', text: 'Installing dependencies with pnpm' },
  { id: 4, phase: 1, time: '12:04:09', level: 'success', text: 'Installed 412 packages' },
  { id: 5, phase: 2, time: '12:04:11', text: 'Compiling 36 packages' },
  { id: 6, phase: 2, time: '12:04:19', level: 'warn', text: 'Using cached fonts' },
  { id: 7, phase: 2, time: '12:04:21', text: 'Generated 48 static pages' },
  { id: 8, phase: 3, time: '12:04:22', text: 'Uploading to fra1, iad1, hnd1' },
  { id: 9, phase: 3, time: '12:04:24', level: 'success', text: 'Deployed to a1f9c2e.acme.dev' },
];

export const buildLogText = script.map((line) => `${line.time} ${line.text}`).join('\n');

export type DeployRun = ReturnType<typeof useDeployRun>;

/** Lives in the dashboard, not the Logs view, so a run keeps going while another view is open. */
export function useDeployRun() {
  const [started, setStarted] = useState(false);
  const [shown, setShown] = useState(0);
  const done = shown === script.length;
  const running = started && !done;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setShown(shown + 1), 450);
    return () => window.clearTimeout(timer);
  }, [running, shown]);

  const deploy = () => {
    if (running) return;
    setStarted(true);
    setShown(0);
  };

  return { started, shown, done, running, deploy };
}

export function DemoLogs({
  run: { started, shown, done, running },
  onDeploy,
}: {
  run: DeployRun;
  onDeploy: () => void;
}) {
  const lines = script.slice(0, shown);
  const phase = done ? phases.length : (lines.at(-1)?.phase ?? 0);
  const status = !started ? 'Queued' : done ? 'Ready' : 'Building';

  return (
    <div className="demo__logs">
      <div className="demo__logs-head">
        <Stepper
          aria-label="Deploy phases"
          steps={phases.map((label) => ({ label }))}
          current={started ? phase : -1}
        />
        <Button size="sm" iconStart={<RefreshIcon />} onClick={onDeploy} disabled={running}>
          {started ? 'Redeploy' : 'Deploy main'}
        </Button>
      </div>
      <Progress label="Deploy progress" value={(shown / script.length) * 100} showValue />
      <Terminal
        title="acme-web · main"
        lines={lines}
        streaming={running}
        maxHeight={260}
        placeholder="Deploy main to stream its build log."
        status={
          <Badge
            tone={done ? 'success' : started ? 'warning' : 'neutral'}
            dot={running ? 'pulse' : true}
          >
            {status}
          </Badge>
        }
      />
    </div>
  );
}
