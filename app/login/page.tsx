"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error

      // Log email to Supabase on first successful login (best-effort)
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user?.email) {
          await supabase.from("email_logs").insert({ email: user.email })
        }
      } catch {}

      router.replace("/")
    } catch (err: any) {
      setError(err?.message ?? "No se pudo iniciar sesión")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFF8E7] via-white to-[#FFF8E7] p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 bg-white/70 backdrop-blur rounded-xl border p-6">
        <h1 className="text-2xl font-semibold text-center">Iniciar sesión</h1>
        <div className="space-y-2">
          <label className="text-sm">Correo</label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="tu@correo.com" />
        </div>
        <div className="space-y-2">
          <label className="text-sm">Contraseña</label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="********" />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Entrando..." : "Entrar"}
        </Button>
        <p className="text-sm text-center">
          ¿No tienes cuenta? {" "}
          <Link className="underline" href="/signup">Crear cuenta</Link>
        </p>
      </form>
    </div>
  )
}

