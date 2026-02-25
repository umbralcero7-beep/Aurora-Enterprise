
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

  // Corrected to use 'supplies' which is the actual collection defined in the backend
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
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <Card className="w-[450px] h-[680px] flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.2)] border-slate-100 animate-in slide-in-from-bottom-6 duration-500 rounded-[2.5rem] overflow-hidden bg-white">
          <CardHeader className="bg-primary text-white py-6 px-8 border-b border-white/10">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="bg-white/10 p-2.5 rounded-2xl">
                  <Bot className="h-6 w-6 text-white" />
                </div>
                <div className="flex flex-col">
                  <CardTitle className="text-xl font-black tracking-tighter uppercase">
                    Cero
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[9px] uppercase tracking-[0.2em] text-white/60 font-black">Asesor Estratégico Activo</span>
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-white hover:bg-white/10 rounded-full h-8 w-8">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-8 overflow-hidden bg-slate-50/20">
            <ScrollArea className="h-full pr-4">
              <div className="space-y-8">
                <div className="bg-white border border-slate-100 p-6 rounded-[1.8rem] text-xs font-bold italic leading-relaxed text-slate-500 shadow-sm">
                  <p>¿En qué puedo ayudarte hoy? Analizo tus costos y ventas en tiempo real para optimizar tu ROI.</p>
                  <div className="mt-6 pt-6 border-t border-dashed border-slate-100 grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-[9px] font-black uppercase text-primary">
                      <Zap className="h-3 w-3" /> Auditoría OK
                    </div>
                    <div className="flex items-center gap-2 text-[9px] font-black uppercase text-secondary">
                      <Zap className="h-3 w-3" /> CRM Conectado
                    </div>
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
                      "p-5 rounded-[1.8rem] text-sm font-medium transition-all leading-relaxed shadow-sm",
                      msg.role === 'user' 
                        ? "bg-primary text-white rounded-tr-none" 
                        : "bg-white border border-slate-100 rounded-tl-none text-slate-700"
                    )}>
                      {msg.content}
                    </div>
                    {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                      <div className="space-y-3 mt-4 w-full">
                        <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 ml-2">
                          <BrainCircuit className="h-3 w-3" /> Sugerencias de Cero
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {msg.suggestedActions.map((action, j) => (
                            <Button 
                              key={j} 
                              variant="outline" 
                              className="h-10 text-[10px] rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 font-black px-5 transition-all uppercase tracking-widest"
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
                  <div className="flex items-center gap-4 text-primary animate-pulse ml-2">
                    <div className="h-10 w-10 bg-primary/5 rounded-2xl flex items-center justify-center">
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">Modelando datos...</span>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
          <CardFooter className="p-8 border-t bg-white">
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="flex w-full items-center gap-4"
            >
              <div className="relative flex-1">
                <Input 
                  placeholder="Pregunta a Cero..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="bg-slate-50 border-none h-14 pr-12 rounded-2xl font-bold text-sm focus-visible:ring-1 focus-visible:ring-primary/20 shadow-none"
                  disabled={loading}
                />
                <Sparkles className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/30" />
              </div>
              <Button type="submit" size="icon" disabled={loading} className="bg-primary hover:bg-primary/90 h-14 w-14 shrink-0 rounded-2xl shadow-xl shadow-primary/20 transition-transform active:scale-95">
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </CardFooter>
        </Card>
      ) : (
        <div className="relative group">
          <div className="absolute -top-14 right-0 bg-slate-900 text-white px-5 py-2.5 rounded-2xl shadow-2xl text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap translate-y-2 group-hover:translate-y-0">
            Consultar a Cero
          </div>
          <Button 
            size="icon" 
            onClick={() => setIsOpen(true)}
            className="h-20 w-20 rounded-[2rem] shadow-2xl bg-secondary hover:bg-secondary/90 group transition-all hover:scale-110 active:scale-90"
          >
            <Bot className="h-10 w-10 text-white group-hover:rotate-12 transition-transform" />
          </Button>
        </div>
      )}
    </div>
  )
}
