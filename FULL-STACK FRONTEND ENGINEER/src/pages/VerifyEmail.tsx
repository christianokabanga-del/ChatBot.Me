import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useVerifyEmail, useResendVerification } from '../hooks/useAuth'
import { MessageSquare, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { Button } from '../components/ui/Button'

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const verifyEmail = useVerifyEmail()
  const resendVerification = useResendVerification()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    token ? 'loading' : 'error'
  )

  useEffect(() => {
    if (token) {
      verifyEmail.mutate(
        { token },
        {
          onSuccess: () => setStatus('success'),
          onError: () => setStatus('error'),
        }
      )
    }
  }, [token])

  return (
    <div className="flex min-h-screen items-center justify-center bg-(--color-bg-secondary) p-4">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-(--color-primary)">
          <MessageSquare className="h-6 w-6 text-white" />
        </div>

        {status === 'loading' && (
          <>
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-(--color-primary)" />
            <h1 className="text-2xl font-bold">Verifying your email...</h1>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="mx-auto h-12 w-12 text-(--color-success)" />
            <h1 className="text-2xl font-bold">Email verified!</h1>
            <p className="text-sm text-(--color-text-secondary)">
              Your email has been successfully verified.
            </p>
            <Link to="/login">
              <Button>Go to Login</Button>
            </Link>
          </>
        )}

        {status === 'error' && !token && (
          <>
            <XCircle className="mx-auto h-12 w-12 text-(--color-warning)" />
            <h1 className="text-2xl font-bold">No verification token</h1>
            <p className="text-sm text-(--color-text-secondary)">
              Please check your email for the verification link.
            </p>
            <Button
              onClick={() => resendVerification.mutate()}
              loading={resendVerification.isPending}
              variant="secondary"
            >
              Resend verification email
            </Button>
          </>
        )}

        {status === 'error' && token && (
          <>
            <XCircle className="mx-auto h-12 w-12 text-(--color-danger)" />
            <h1 className="text-2xl font-bold">Verification failed</h1>
            <p className="text-sm text-(--color-text-secondary)">
              {verifyEmail.error
                ? (verifyEmail.error as { response?: { data?: { error?: string } } })?.response
                    ?.data?.error
                : 'This link may have expired.'}
            </p>
            <Button
              onClick={() => resendVerification.mutate()}
              loading={resendVerification.isPending}
              variant="secondary"
            >
              Resend verification email
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
