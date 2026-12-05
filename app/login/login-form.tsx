"use client";

import { useActionState } from "react";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { login } from "./actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      <Field label="User ID">
        <Input name="id" autoComplete="username" autoCapitalize="none" placeholder="jaise: manager" required />
      </Field>
      <Field label="Password">
        <Input name="password" type="password" autoComplete="current-password" required />
      </Field>
      {error && <p className="rounded-md bg-danger-bg px-3 py-2 text-sm font-medium text-danger">{error}</p>}
      <Button type="submit" disabled={pending} className="mt-1">
        <LogIn /> {pending ? "Login ho raha hai…" : "Login"}
      </Button>
    </form>
  );
}
