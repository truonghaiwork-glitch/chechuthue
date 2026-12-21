"use client";
import { useActionState, useState } from "react";
import { signIn } from "../actions";
import { Submit, field, label } from "../ui";

export default function LoginForm() {
  const [state, action] = useActionState(signIn, null);
  const [showPass, setShowPass] = useState(false);

  return (
    <form action={action} className="mt-6 space-y-4">
      <label className={label}>
        Email quản trị
        <input
          name="email"
          type="email"
          autoComplete="username"
          spellCheck={false}
          placeholder="admin@chechut.vn"
          required
          className={field}
        />
      </label>
      <div>
        <label className={label} htmlFor="admin-password">
          Mật khẩu
        </label>
        <div className="relative mt-1">
          <input
            id="admin-password"
            name="password"
            type={showPass ? "text" : "password"}
            autoComplete="current-password"
            required
            className={`${field} !mt-0 pr-16`}
          />
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            aria-label={showPass ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            className="absolute right-1 top-1/2 min-h-10 -translate-y-1/2 rounded-lg px-2.5 text-[13px] font-medium text-brown-soft transition-colors hover:bg-paper/70 hover:text-brown"
          >
            {showPass ? "Ẩn" : "Hiện"}
          </button>
        </div>
      </div>
      {state?.error && (
        <p role="alert" className="rounded-card-sm border border-red/20 bg-red/8 px-3.5 py-2.5 text-[14px] font-medium text-red-deep">
          {state.error}
        </p>
      )}
      <Submit pendingLabel="Đang đăng nhập…" className="w-full">
        Đăng nhập
      </Submit>
    </form>
  );
}
