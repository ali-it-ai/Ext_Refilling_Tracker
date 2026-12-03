"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { signIn, type SignInState } from "@/lib/auth-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});
  const [show, setShow] = useState(false);

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="next" value={next} />
          {state.error && <Alert tone="danger">{state.error}</Alert>}
          <Field label="Login ID">
            <Input name="loginId" autoComplete="username" required defaultValue="admin" />
          </Field>
          <Field label="Password">
            <div className="relative">
              <Input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className="pr-11" />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </Field>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <p className="text-center text-xs text-muted-foreground">Forgot your password? Ask your admin to reset it.</p>
        <p className="rounded-md bg-muted px-3 py-2 text-center text-xs text-muted-foreground">
          Demo: <b>admin</b> / <b>demo123</b> (manager) · <b>store</b> / <b>demo123</b> (entry)
        </p>
      </CardContent>
    </Card>
  );
}
