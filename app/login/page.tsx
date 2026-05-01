"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

type Tab = "user" | "participant";

export default function LoginPage() {
  const [tab, setTab] = useState<Tab>("participant");
  const params = useSearchParams();
  const loginFor = params.get("loginFor") || "participant";

  // User / Admin fields
  const [email, setEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");

  // Participant fields
  const [username, setUsername] = useState("");
  const [participantPassword, setParticipantPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleUserLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", {
      username: email,
      password: userPassword,
      redirect: false,
    });
    setLoading(false);
    if (res?.ok) {
      const { getSession } = await import("next-auth/react");
      const session = await getSession();
      if (session && loginFor === "admin") {
        router.push("/admin");
      } else if (session && loginFor === "user") {
        router.push("/admin");
      } else {
        router.push("/chat");
      }
    } else {
      setError("Invalid email or password.");
    }
  }

  async function handleParticipantLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", {
      username,
      password: participantPassword,
      redirect: false,
    });
    setLoading(false);
    if (res?.ok) {
      router.push("/chat");
    } else {
      setError("Invalid username or password.");
    }
  }

  // TODO: add toast for error

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#070e0d] text-white">
      <div className="bg-[#0c1614] border border-teal-400/10 rounded-2xl px-8 py-10 w-full max-w-sm shadow-xl flex flex-col gap-6">
        <h1 className="font-heading text-2xl font-extrabold text-teal-400 text-center">
          Login In!!
        </h1>

        {/* Tabs */}
        <div className="flex rounded-lg overflow-hidden border border-teal-400/20">
          <button
            type="button"
            // onClick={() => { setTab("user"); setError(""); }}
            disabled
            className={`flex-1 py-2 text-sm font-semibold transition-colors ${tab === "user"
              ? "bg-teal-400 text-[#050e0c]"
              : "bg-transparent text-teal-400/60 hover:text-teal-400"
              }`}
          >
            You are:
          </button>
          <button
            type="button"
            disabled
            className={`flex-1 py-2 text-sm font-semibold transition-colors ${tab === "participant"
              ? "bg-teal-400 text-[#050e0c]"
              : "bg-transparent text-teal-400/60 hover:text-teal-400"
              }`}
          >
            {loginFor.charAt(0).toUpperCase() + loginFor.slice(1)}
          </button>
        </div>

        {error && (
          <div className="text-red-400 text-sm text-center">{error}</div>
        )}

        {/* User / Admin form */}
        {(loginFor === "admin" || loginFor === "user") ?
          (
            <form onSubmit={handleUserLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="px-4 py-2 rounded-lg bg-[#101f1c] border border-teal-400/10 focus:border-teal-400 outline-none text-white w-full"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="user-password" className="text-sm font-medium">
                  Password
                </label>
                <input
                  id="user-password"
                  type="password"
                  value={userPassword}
                  onChange={(e) => setUserPassword(e.target.value)}
                  className="px-4 py-2 rounded-lg bg-[#101f1c] border border-teal-400/10 focus:border-teal-400 outline-none text-white w-full"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-teal-400 text-[#050e0c] px-6 py-2 rounded-full font-heading font-bold text-base hover:shadow-lg transition disabled:opacity-60"
              >
                {loading ? "Signing in…" : "Sign In"}
              </button>

              <div className="relative flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-teal-400/10" />
                <span className="text-xs text-teal-400/40">or</span>
                <div className="flex-1 h-px bg-teal-400/10" />
              </div>

              <button
                type="button"
                onClick={() => signIn("google", { callbackUrl: "/chat" })}
                className="flex items-center justify-center gap-2 border border-teal-400/20 text-teal-400 px-6 py-2 rounded-full text-sm font-semibold hover:border-teal-400/60 transition"
              >
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.35-8.16 2.35-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
                Continue with Google
              </button>
            </form>
          )
          : (
            <form onSubmit={handleParticipantLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="participant-username" className="text-sm font-medium">
                  Username
                </label>
                <input
                  id="participant-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="your_username"
                  className="px-4 py-2 rounded-lg bg-[#101f1c] border border-teal-400/10 focus:border-teal-400 outline-none text-white w-full"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="participant-password" className="text-sm font-medium">
                  Password
                </label>
                <input
                  id="participant-password"
                  type="password"
                  value={participantPassword}
                  onChange={(e) => setParticipantPassword(e.target.value)}
                  className="px-4 py-2 rounded-lg bg-[#101f1c] border border-teal-400/10 focus:border-teal-400 outline-none text-white w-full"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-teal-400 text-[#050e0c] px-6 py-2 rounded-full font-heading font-bold text-base hover:shadow-lg transition disabled:opacity-60"
              >
                {loading ? "Signing in…" : "Sign In"}
              </button>
            </form>
          )}
      </div>
    </main>
  );
}
