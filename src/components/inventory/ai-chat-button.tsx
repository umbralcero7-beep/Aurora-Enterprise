
"use client"

import { useState } from "react"
import { 
  Bot, 
  Send, 
  X, 
  Sparkles,
  Loader2,
  BrainCircuit,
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
import { useLanguage } from "@/context/language-context"
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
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

  const suppliesRef = useMemoFirebase(() => {
    if (!db) return null
    return collection(db, "supplies")
  }, [db])

  const { data: supplies } = useCollection(suppliesRef)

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
        currentInventory: supplies || []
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
    <div className="fixed bottom-10 right-10 z-50">
      {isOpen ? (
        <Card className="w-[450px] h-[720px] flex flex-col shadow-[0_30px_100px_rgba(0,0,0,0.3)] border-slate-100/50 animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 rounded-[3rem] overflow-hidden bg-white/95 backdrop-blur-xl">
          <CardHeader className="bg-slate-900 text-white py-8 px-10 border-b border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="flex justify-between items-center relative z-10">
              <div className="flex items-center gap-5">
                <div className="relative">
                  <div className="h-14 w-14 rounded-full bg-gradient-to-tr from-primary to-secondary p-0.5 animate-pulse shadow-lg shadow-primary/20">
                    <div className="h-full w-full rounded-full bg-slate-900 flex items-center justify-center border border-white/10">
                      <Bot className="h-7 w-7 text-primary" />
                    </div>
                  </div>
                  <span className="absolute bottom-0 right-0 h-4 w-4 bg-emerald-500 rounded-full border-4 border-slate-900 shadow-sm" />
                </div>
                <div className="flex flex-col">
                  <CardTitle className="text-2xl font-black tracking-tighter uppercase leading-none">
                    Cero
                  </CardTitle>
                  <p className="text-[9px] uppercase tracking-[0.3em] text-primary font-black mt-1.5">Núcleo Estratégico</p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setIsOpen(false)} 
                className="text-slate-400 hover:text-white hover:bg-white/5 rounded-full h-10 w-10 transition-colors"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="flex-1 p-10 overflow-hidden bg-slate-50/10">
            <ScrollArea className="h-full pr-4">
              <div className="space-y-10">
                <div className="bg-white border border-slate-100 p-8 rounded-[2.5rem] text-xs font-bold italic leading-relaxed text-slate-500 shadow-xl shadow-slate-200/20 relative">
                  <p className="relative z-10">"Hola, soy Cero. Estoy sincronizado con tu inventario y flujo de caja. ¿Deseas que analice el ROI de hoy o revisemos las mermas del ciclo?"</p>
                  <div className="mt-8 pt-8 border-t border-dashed border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[8px] font-black uppercase text-primary tracking-widest">
                      <Zap className="h-3 w-3" /> Aurora Cloud Sync
                    </div>
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-sm" />
                  </div>
                </div>
                
                {messages.map((msg, i) => (
                  <div 
                    key={i} 
                    className={cn(
                      "flex flex-col gap-3 max-w-[92%]",
                      msg.role === 'user' ? "ml-auto items-end" : "items-start"
                    )}
                  >
                    <div className={cn(
                      "p-6 rounded-[2.2rem] text-sm font-medium leading-relaxed shadow-lg transition-all",
                      msg.role === 'user' 
                        ? "bg-primary text-white rounded-tr-none shadow-primary/10" 
                        : "bg-white border border-slate-100 rounded-tl-none text-slate-700 shadow-slate-200/30"
                    )}>
                      {msg.content}
                    </div>
                    {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                      <div className="space-y-4 mt-6 w-full animate-in fade-in slide-in-from-bottom-2 duration-700">
                        <p className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-400 flex items-center gap-2 ml-4">
                          <BrainCircuit className="h-3 w-3 text-primary" /> Sugerencias de Cero
                        </p>
                        <div className="flex flex-wrap gap-2.5 px-2">
                          {msg.suggestedActions.map((action, j) => (
                            <Button 
                              key={j} 
                              variant="outline" 
                              className="h-11 text-[9px] rounded-2xl border-slate-200 text-slate-600 hover:bg-slate-50 font-black px-6 transition-all uppercase tracking-widest bg-white shadow-sm hover:shadow-md"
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
                  <div className="flex items-center gap-5 text-primary animate-pulse ml-4">
                    <div className="h-12 w-12 bg-primary/5 rounded-full flex items-center justify-center border border-primary/10">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-black uppercase tracking-[0.3em]">Cero modelando...</span>
                      <div className="h-1 w-20 bg-primary/10 rounded-full overflow-hidden">
                        <div className="h-full bg-primary w-1/2 animate-infinite-scroll" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>

          <CardFooter className="p-10 border-t bg-white relative">
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="flex w-full items-center gap-5"
            >
              <div className="relative flex-1 group">
                <Input 
                  placeholder="Instrucciones para Cero..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="bg-slate-50 border-none h-16 pr-14 rounded-[1.8rem] font-bold text-sm focus-visible:ring-2 focus-visible:ring-primary/10 shadow-none transition-all"
                  disabled={loading}
                />
                <Sparkles className="absolute right-5 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/20 group-focus-within:text-primary transition-colors" />
              </div>
              <Button 
                type="submit" 
                size="icon" 
                disabled={loading} 
                className="bg-slate-900 hover:bg-primary h-16 w-16 shrink-0 rounded-full shadow-2xl shadow-slate-900/20 transition-all active:scale-90 flex items-center justify-center"
              >
                <Send className="h-6 w-6 text-white" />
              </Button>
            </form>
          </CardFooter>
        </Card>
      ) : (
        <div className="relative group flex items-center justify-center">
          {/* Outer Aura */}
          <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping blur-2xl" />
          <div className="absolute inset-0 rounded-full bg-secondary/10 animate-pulse blur-3xl delay-700" />
          
          <div className="absolute -top-16 right-0 bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-3xl text-[9px] font-black uppercase tracking-[0.3em] opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap translate-y-4 group-hover:translate-y-0 border border-white/5">
            Consultar a Cero V3.0
          </div>
          
          <button 
            onClick={() => setIsOpen(true)}
            className="h-24 w-24 rounded-full shadow-[0_20px_60px_rgba(0,0,0,0.3)] bg-slate-900 hover:bg-slate-800 group transition-all hover:scale-110 active:scale-95 flex items-center justify-center relative z-10 overflow-hidden border border-white/10"
          >
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent,rgba(59,130,246,0.2),transparent)] animate-spin-slow opacity-50" />
            
            <div className="h-16 w-16 rounded-full bg-gradient-to-tr from-primary/20 to-secondary/20 flex items-center justify-center backdrop-blur-sm relative border border-white/5 shadow-inner">
              <Bot className="h-10 w-10 text-white group-hover:rotate-12 transition-transform duration-500 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]" />
            </div>
            
            {/* Status light */}
            <div className="absolute top-6 right-6 h-3 w-3 bg-emerald-500 rounded-full border-2 border-slate-900 animate-pulse" />
          </button>
        </div>
      )}
    </div>
  )
}
