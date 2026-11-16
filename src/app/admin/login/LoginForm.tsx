"use client";
import { useActionState } from "react";
import { signIn } from "../actions";
import { Submit, field, label } from "../ui";

export default function LoginForm() {
  const [state, action] = useActionState(signIn, null);
  return (
    <form action={action} className="mt-6 space-y-4">
      <label className={label}>
        Email
        <input name="email" type="email" autoComplete="username" spellCheck={false} required className={field} />
      </label>
      <label className={label}>
        Mật khẩu
        <input name="password" type="password" autoComplete="current-password" required className={field} />
      </label>
      {state?.error && (
        <p role="alert" className="text-[15px] text-red-deep">
          {state.error}
        </p>
      )}
      <Submit className="w-full">Đăng nhập</Submit>
    </form>
  );
}
