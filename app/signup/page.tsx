"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"

export default function SignupPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)
    try {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) throw error

      // Try to log the email on signup using the authenticated user if available
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user?.email) {
          await supabase.from("email_logs").insert({ email: user.email })
        } else {
          // Fallback: attempt logging the provided email (best-effort)
          await supabase.from("email_logs").insert({ email })
        }
      } catch {}

      if (!data.session) {
        setMessage("Revisa tu correo para confirmar la cuenta.")
      } else {
        router.replace("/")
      }
    } catch (err: any) {
      setError(err?.message ?? "No se pudo crear la cuenta")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFF8E7] via-white to-[#FFF8E7] p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 bg-white/70 backdrop-blur rounded-xl border p-6">
        <h1 className="text-2xl font-semibold text-center">Crear cuenta</h1>
        <div className="space-y-2">
          <label className="text-sm">Correo</label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="tu@correo.com" />
        </div>
        <div className="space-y-2">
          <label className="text-sm">Contraseña</label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="********" />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-700">{message}</p>}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Creando..." : "Registrarme"}
        </Button>
        <p className="text-sm text-center">
          ¿Ya tienes cuenta? {" "}
          <Link className="underline" href="/login">Inicia sesión</Link>
        </p>
      </form>
    </div>
  )
}

