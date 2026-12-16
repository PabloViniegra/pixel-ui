import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Container,
  Field,
  Input,
  Link,
  PasswordInput,
  PinInput,
  Stack,
  Text,
} from '@pablo-v/react';
import { type FormEvent, useState } from 'react';

type Step = 'password' | 'code';

interface LoginProps {
  signIn: (email: string, password: string) => Promise<{ needsCode: boolean }>;
  verifyCode: (code: string) => Promise<boolean>;
  onSignedIn: () => void;
}

export function Login({ signIn, verifyCode, onSignedIn }: LoginProps) {
  const [step, setStep] = useState<Step>('password');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState('');

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      const { needsCode } = await signIn(String(data.get('email')), String(data.get('password')));
      if (needsCode) setStep('code');
      else onSignedIn();
    } catch {
      setError('Email or password is incorrect.');
    } finally {
      setPending(false);
    }
  }

  async function submitCode(value: string) {
    setPending(true);
    setError(null);
    try {
      if (await verifyCode(value)) {
        onSignedIn();
        return;
      }
      setError('That code did not match. Try the newest one from your app.');
    } catch {
      setError('Could not verify the code. Try again.');
    } finally {
      setPending(false);
    }
    setCode('');
  }

  function backToPassword() {
    setStep('password');
    setError(null);
    setCode('');
  }

  return (
    <Container size="sm" as="main">
      <Card>
        {step === 'password' ? (
          <form onSubmit={submitPassword} noValidate>
            <CardHeader>
              <CardTitle pixel>Sign in</CardTitle>
              <CardDescription>Use your work email.</CardDescription>
            </CardHeader>
            <CardContent>
              <Stack gap={4}>
                {error && <Alert tone="danger">{error}</Alert>}
                <Field label="Email" required>
                  <Input name="email" type="email" autoComplete="username" autoFocus />
                </Field>
                <Field label="Password" required>
                  <PasswordInput name="password" />
                </Field>
              </Stack>
            </CardContent>
            <CardFooter>
              <Stack direction="row" justify="between" align="center" style={{ flex: 1 }}>
                <Link href="/forgot-password" tone="muted">
                  Forgot password?
                </Link>
                <Button type="submit" loading={pending}>
                  Continue
                </Button>
              </Stack>
            </CardFooter>
          </form>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submitCode(code);
            }}
          >
            <CardHeader>
              <CardTitle pixel>Two-factor code</CardTitle>
              <CardDescription>Enter the 6-digit code from your authenticator app.</CardDescription>
            </CardHeader>
            <CardContent>
              <Field label="Verification code" error={error}>
                <PinInput
                  length={6}
                  value={code}
                  onValueChange={setCode}
                  onComplete={submitCode}
                  disabled={pending}
                  autoFocus
                />
              </Field>
            </CardContent>
            <CardFooter>
              <Stack gap={3} style={{ flex: 1 }}>
                <Stack direction="row" justify="between" align="center">
                  <Button type="button" variant="ghost" onClick={backToPassword}>
                    Back
                  </Button>
                  <Button type="submit" loading={pending} disabled={code.length < 6}>
                    Verify
                  </Button>
                </Stack>
                <Text size="sm" tone="muted">
                  Lost your device? <Link href="/recovery">Use a recovery code</Link>.
                </Text>
              </Stack>
            </CardFooter>
          </form>
        )}
      </Card>
    </Container>
  );
}
