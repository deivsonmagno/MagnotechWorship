'use client'

import { useSearchParams } from 'next/navigation'
import { login } from '@/app/login/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Music2 } from 'lucide-react'

export function LoginForm() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')

  return (
    <Card className="w-full max-w-md border-border/40 bg-card/80 backdrop-blur-md shadow-2xl">
      <CardHeader className="space-y-2 text-center">
        <div className="flex justify-center mb-2">
          <div className="p-3 rounded-2xl bg-primary/10 text-primary">
            <Music2 className="w-10 h-10" />
          </div>
        </div>
        <CardTitle className="text-3xl font-bold tracking-tight text-foreground">
          Banda V1.0
        </CardTitle>
        <CardDescription className="text-muted-foreground text-base">
          Gestão completa para seu ministério de louvor
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={login} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="seu@email.com"
              required
              className="bg-background/50 border-border/50 focus:border-primary/50 transition-all"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Senha</Label>
              <a href="#" className="text-xs text-primary hover:underline">Esqueceu a senha?</a>
            </div>
            <Input
              id="password"
              name="password"
              type="password"
              required
              className="bg-background/50 border-border/50 focus:border-primary/50 transition-all"
            />
          </div>
          
          {error && (
            <div className="p-3 text-xs font-medium text-destructive-foreground bg-destructive/10 border border-destructive/20 rounded-lg animate-in fade-in zoom-in duration-300">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full h-11 text-base font-semibold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95">
            Entrar no Sistema
          </Button>
        </form>
        
        <div className="mt-6 text-center text-sm text-muted-foreground">
          Ainda não tem acesso? <span className="text-primary font-medium cursor-not-allowed opacity-50">Solicite ao administrador</span>
        </div>
      </CardContent>
    </Card>
  )
}
