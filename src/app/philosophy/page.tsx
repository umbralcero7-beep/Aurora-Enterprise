"use client"

import { 
  CheckCircle2, 
  Zap, 
  BrainCircuit, 
  Users, 
  ShieldCheck, 
  Rocket 
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"

export default function PhilosophyPage() {
  const { t } = useLanguage();

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-headline font-bold text-primary">{t.philosophy.title}</h1>
        <p className="text-xl text-muted-foreground">{t.philosophy.subtitle}</p>
      </div>

      <div className="grid gap-8 mt-12">
        <Card className="border-none shadow-none bg-transparent">
          <CardHeader>
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <BrainCircuit className="text-secondary" />
              {t.philosophy.comparisonTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <div className="space-y-6">
              <div className="p-6 bg-muted rounded-xl border-l-4 border-l-muted-foreground/30">
                <h3 className="font-bold text-lg mb-4 text-muted-foreground">{t.philosophy.traditional}</h3>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-muted-foreground/40 shrink-0" />
                    <div>
                      <p className="font-semibold text-sm">{t.philosophy.points.intelligence.title}</p>
                      <p className="text-sm text-muted-foreground">{t.philosophy.points.intelligence.desc1}</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-muted-foreground/40 shrink-0" />
                    <div>
                      <p className="font-semibold text-sm">{t.philosophy.points.speed.title}</p>
                      <p className="text-sm text-muted-foreground">{t.philosophy.points.speed.desc1}</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-muted-foreground/40 shrink-0" />
                    <div>
                      <p className="font-semibold text-sm">{t.philosophy.points.ux.title}</p>
                      <p className="text-sm text-muted-foreground">{t.philosophy.points.ux.desc1}</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

            <div className="space-y-6">
              <div className="p-6 bg-primary/5 rounded-xl border-l-4 border-l-secondary shadow-lg shadow-secondary/5">
                <h3 className="font-bold text-lg mb-4 text-secondary">{t.philosophy.aurora}</h3>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-secondary shrink-0" />
                    <div>
                      <p className="font-semibold text-sm text-primary">{t.philosophy.points.intelligence.title}</p>
                      <p className="text-sm text-primary/80">{t.philosophy.points.intelligence.desc2}</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-secondary shrink-0" />
                    <div>
                      <p className="font-semibold text-sm text-primary">{t.philosophy.points.speed.title}</p>
                      <p className="text-sm text-primary/80">{t.philosophy.points.speed.desc2}</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-secondary shrink-0" />
                    <div>
                      <p className="font-semibold text-sm text-primary">{t.philosophy.points.ux.title}</p>
                      <p className="text-sm text-primary/80">{t.philosophy.points.ux.desc2}</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-3 mt-8">
          <Card>
            <CardHeader>
              <Zap className="h-8 w-8 text-secondary mb-2" />
              <CardTitle className="text-lg">Edge Computing</CardTitle>
              <CardDescription>Infraestructura serverless que garantiza velocidad global sin servidores locales.</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <Users className="h-8 w-8 text-secondary mb-2" />
              <CardTitle className="text-lg">Collaboration First</CardTitle>
              <CardDescription>Diseñado para que equipos de inventario y finanzas hablen el mismo idioma.</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <ShieldCheck className="h-8 w-8 text-secondary mb-2" />
              <CardTitle className="text-lg">Immutable Audit</CardTitle>
              <CardDescription>Cada acción queda registrada en un log auditable y seguro.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  )
}