
"use client"

import { useState, useMemo } from "react"
import { 
  Bot, 
  Send, 
  X, 
  Sparkles,
  Loader2,
  BrainCircuit,
  MessageSquare
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Card, 
  CardContent, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/context/language-context"
import { useCollection, useFirestore } from "@/firebase"
import { collection } from "firebase/firestore"
import { analyzeInventory, type InventoryAnalystOutput } from "@/ai/flows/inventory-analyst-flow"
import { cn } from "@/lib/utils"

interface Message {
  role: 'user' | 'assistant'
  content: string
  suggestedActions?: string[]
}

export function AIChatButton() {
  const { t } = useLanguage()
  const db = useFirestore()
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])

  const productsRef = useMemo(() => {
    if (!db) return null
    return collection(db, "products")
  }, [db])

  const { data: products } = useCollection(productsRef)

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage: Message = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    const currentInput = input
    setInput("")
    setLoading(true)

    try {
      const res = await analyzeInventory({
        query: currentInput,
        currentInventory: products || []
      })

      const assistantMessage: Message = { 
        role: 'assistant', 
        content: res.response,
        suggestedActions: res.suggestedActions 
      }
      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error(error)
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "Cero está teniendo problemas para acceder al núcleo de datos. Por favor intenta de nuevo en un momento." 
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <Card className="w-[420px] h-[640px] flex flex-col shadow-2xl border-secondary/20 animate-in slide-in-from-bottom-4 duration-300 rounded-2xl overflow-hidden">
          <CardHeader className="bg-primary text-primary-foreground py-4 border-b border-white/10">
            <div className="flex justify-between items-center">
              <div className="flex flex-col">
                <CardTitle className="flex items-center gap-2 text-lg font-headline font-bold">
                  <Sparkles className="h-5 w-5 text-secondary animate-pulse" />
                  {t.chat.title}
                </CardTitle>
                <span className="text-[10px] uppercase tracking-widest text-secondary font-black opacity-80">Hybrid ERP Core</span>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-primary-foreground hover:bg-white/10 rounded-full">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-4 overflow-hidden bg-background">
            <ScrollArea className="h-full pr-4">
              <div className="space-y-6">
                <div className="bg-secondary/10 p-4 rounded-2xl text-xs leading-relaxed text-primary border border-secondary/20 font-medium">
                  {t.chat.welcome}
                  <div className="mt-3 pt-3 border-t border-secondary/20 flex items-center gap-2">
                    <Badge variant="outline" className="text-[9px] bg-white border-secondary/30 text-secondary">
                      Importación Excel Lista
                    </Badge>
                    <Badge variant="outline" className="text-[9px] bg-white border-secondary/30 text-secondary">
                      Análisis de Riesgo OK
                    </Badge>
                  </div>
                </div>
                
                {messages.map((msg, i) => (
                  <div 
                    key={i} 
                    className={cn(
                      "flex flex-col gap-2 max-w-[90%]",
                      msg.role === 'user' ? "ml-auto items-end" : "items-start"
                    )}
                  >
                    <div className={cn(
                      "p-4 rounded-2xl text-sm shadow-sm transition-all",
                      msg.role === 'user' 
                        ? "bg-primary text-primary-foreground rounded-tr-none" 
                        : "bg-white border border-border rounded-tl-none text-foreground"
                    )}>
                      {msg.content}
                    </div>
                    {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                      <div className="space-y-3 mt-2 pl-2">
                        <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <BrainCircuit className="h-3 w-3" /> {t.chat.suggested}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {msg.suggestedActions.map((action, j) => (
                            <Button 
                              key={j} 
                              variant="outline" 
                              className="h-8 text-[11px] rounded-full border-secondary/30 text-secondary hover:bg-secondary/5 font-bold"
                              onClick={() => {
                                setInput(action);
                              }}
                            >
                              {action}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex items-center gap-3 text-muted-foreground animate-pulse ml-2">
                    <div className="h-6 w-6 bg-secondary/20 rounded-full flex items-center justify-center">
                      <Loader2 className="h-4 w-4 animate-spin text-secondary" />
                    </div>
                    <span className="text-xs font-bold tracking-tight">{t.chat.thinking}</span>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
          <CardFooter className="p-4 border-t bg-muted/30">
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="flex w-full items-center gap-3"
            >
              <div className="relative flex-1">
                <Input 
                  placeholder={t.chat.placeholder}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="bg-white border-primary/10 h-11 pr-10 rounded-xl"
                  disabled={loading}
                />
                <Sparkles className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary/40" />
              </div>
              <Button type="submit" size="icon" disabled={loading} className="bg-primary hover:bg-primary/90 h-11 w-11 shrink-0 rounded-xl shadow-lg">
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </CardFooter>
        </Card>
      ) : (
        <div className="relative group">
          <div className="absolute -top-12 right-0 bg-white px-3 py-1.5 rounded-lg shadow-xl text-[10px] font-bold text-primary border border-secondary/20 opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap">
            ¿Necesitas ayuda con el Inventario?
          </div>
          <Button 
            size="icon" 
            onClick={() => setIsOpen(true)}
            className="h-16 w-16 rounded-2xl shadow-2xl bg-primary hover:bg-primary/90 group transition-all"
          >
            <Sparkles className="h-8 w-8 text-secondary group-hover:scale-110 transition-transform" />
          </Button>
        </div>
      )}
    </div>
  )
}
