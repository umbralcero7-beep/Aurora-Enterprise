"use client"

import { useState, useMemo } from "react"
import { 
  Bot, 
  Send, 
  X, 
  Sparkles,
  Loader2,
  BrainCircuit,
  MessageSquare,
  Zap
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

  const handleSend = async (customInput?: string) => {
    const messageContent = customInput || input
    if (!messageContent.trim() || loading) return

    const userMessage: Message = { role: 'user', content: messageContent }
    setMessages(prev => [...prev, userMessage])
    setInput("")
    setLoading(true)

    try {
      const res = await analyzeInventory({
        query: messageContent,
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
        content: "Cero está recalibrando sus algoritmos estratégicos. Por favor, intenta de nuevo." 
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <Card className="w-[450px] h-[680px] flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.2)] border-primary/20 animate-in slide-in-from-bottom-6 duration-500 rounded-3xl overflow-hidden bg-white">
          <CardHeader className="bg-primary text-primary-foreground py-5 px-6 border-b border-white/10">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-secondary p-2 rounded-xl shadow-inner">
                  <Bot className="h-6 w-6 text-white" />
                </div>
                <div className="flex flex-col">
                  <CardTitle className="text-lg font-black tracking-tighter uppercase">
                    Cero: Consultor Híbrido
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[9px] uppercase tracking-widest text-secondary font-black">Genio ERP + CRM Activo</span>
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-primary-foreground hover:bg-white/10 rounded-full h-8 w-8">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-6 overflow-hidden bg-slate-50/30">
            <ScrollArea className="h-full pr-4">
              <div className="space-y-6">
                <div className="bg-white border border-primary/10 p-5 rounded-2xl text-sm leading-relaxed text-primary shadow-sm">
                  <p className="font-medium">{t.chat.welcome}</p>
                  <div className="mt-4 pt-4 border-t border-dashed border-primary/10 grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase text-secondary">
                      <Zap className="h-3 w-3" /> Auditoría ERP OK
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase text-secondary">
                      <Zap className="h-3 w-3" /> Perfiles CRM OK
                    </div>
                  </div>
                </div>
                
                {messages.map((msg, i) => (
                  <div 
                    key={i} 
                    className={cn(
                      "flex flex-col gap-2 max-w-[85%]",
                      msg.role === 'user' ? "ml-auto items-end" : "items-start"
                    )}
                  >
                    <div className={cn(
                      "p-4 rounded-2xl text-sm transition-all leading-relaxed",
                      msg.role === 'user' 
                        ? "bg-primary text-primary-foreground rounded-tr-none shadow-md" 
                        : "bg-white border border-border rounded-tl-none text-foreground shadow-sm"
                    )}>
                      {msg.content}
                    </div>
                    {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                      <div className="space-y-3 mt-3 pl-2 w-full">
                        <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <BrainCircuit className="h-3 w-3" /> Recomendaciones Estratégicas
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {msg.suggestedActions.map((action, j) => (
                            <Button 
                              key={j} 
                              variant="outline" 
                              className="h-9 text-[11px] rounded-xl border-secondary/30 text-secondary hover:bg-secondary/5 font-bold px-4 transition-all hover:scale-105"
                              onClick={() => handleSend(action)}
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
                  <div className="flex items-center gap-3 text-primary animate-pulse ml-2">
                    <div className="h-8 w-8 bg-secondary/10 rounded-xl flex items-center justify-center">
                      <Loader2 className="h-4 w-4 animate-spin text-secondary" />
                    </div>
                    <span className="text-xs font-black uppercase tracking-tighter">Cero está analizando el ROI...</span>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
          <CardFooter className="p-6 border-t bg-white">
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="flex w-full items-center gap-3"
            >
              <div className="relative flex-1">
                <Input 
                  placeholder={t.chat.placeholder}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="bg-slate-50 border-primary/10 h-12 pr-10 rounded-xl font-medium focus:ring-secondary"
                  disabled={loading}
                />
                <Sparkles className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary/40" />
              </div>
              <Button type="submit" size="icon" disabled={loading} className="bg-primary hover:bg-primary/90 h-12 w-12 shrink-0 rounded-xl shadow-lg transition-transform active:scale-95">
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </CardFooter>
        </Card>
      ) : (
        <div className="relative group">
          <div className="absolute -top-14 right-0 bg-primary text-white px-4 py-2 rounded-2xl shadow-2xl text-xs font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap border-2 border-white translate-y-2 group-hover:translate-y-0">
            Preguntar a Cero Híbrido
          </div>
          <Button 
            size="icon" 
            onClick={() => setIsOpen(true)}
            className="h-18 w-18 rounded-3xl shadow-[0_15px_30px_rgba(0,128,128,0.3)] bg-secondary hover:bg-secondary/90 group transition-all hover:scale-110 active:scale-90"
          >
            <Bot className="h-10 w-10 text-white group-hover:rotate-12 transition-transform" />
          </Button>
        </div>
      )}
    </div>
  )
}
