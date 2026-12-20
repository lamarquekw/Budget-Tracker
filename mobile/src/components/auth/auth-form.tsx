import { Link } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormScreen } from '@/components/ui/form-screen';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { supabase } from '@/lib/supabase';

type Status =
  | { type: 'idle' | 'sending' }
  | { type: 'error' | 'info'; message: string };

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const isLogin = mode === 'login';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<Status>({ type: 'idle' });

  async function submit() {
    const credentials = { email: email.trim(), password };
    if (!credentials.email || !password) {
      setStatus({ type: 'error', message: 'Enter your email and password.' });
      return;
    }
    if (!isLogin && password.length < 6) {
      setStatus({ type: 'error', message: 'Password must be at least 6 characters.' });
      return;
    }

    setStatus({ type: 'sending' });
    const { data, error } = isLogin
      ? await supabase.auth.signInWithPassword(credentials)
      : await supabase.auth.signUp(credentials);

    if (error) setStatus({ type: 'error', message: error.message });
    else if (!data.session)
      setStatus({ type: 'info', message: 'Check your email to confirm your account, then log in.' });
    // With a session, the root layout switches to the expenses screen by itself.
  }

  return (
    <FormScreen centered>
      <Card>
        <Text variant="title" accessibilityRole="header">
          Budget Tracker
        </Text>
        <Text color="textMuted">
          {isLogin ? 'Log in to see your expenses.' : 'Create an account to start tracking.'}
        </Text>
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
        />
        <TextField
          label={isLogin ? 'Password' : 'Password (at least 6 characters)'}
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          secureTextEntry
          onSubmitEditing={submit}
        />
        {(status.type === 'error' || status.type === 'info') && (
          <Notice tone={status.type}>{status.message}</Notice>
        )}
        <Button
          title={isLogin ? 'Log in' : 'Sign up'}
          onPress={submit}
          loading={status.type === 'sending'}
        />
        <Link href={isLogin ? '/signup' : '/login'} replace style={{ alignSelf: 'center', padding: 12 }}>
          <Text color="link">
            {isLogin ? 'No account yet? Sign up' : 'Already have an account? Log in'}
          </Text>
        </Link>
      </Card>
    </FormScreen>
  );
}
