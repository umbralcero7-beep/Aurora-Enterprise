"use client"

import { useState, useMemo } from "react"
import { 
  Bot, 
  Send, 
  X, 
  MessageSquare, 
  Sparkles,
  Loader2,
  ChevronRight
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
    setInput("")
    setLoading(true)

    try {
      const res = await analyzeInventory({
        query: input,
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
        content: "Lo siento, tuve un problema analizando los datos. Por favor intenta de nuevo." 
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <Card className="w-[400px] h-[600px] flex flex-col shadow-2xl border-primary/20 animate-in slide-in-from-bottom-4 duration-300">
          <CardHeader className="bg-primary text-primary-foreground rounded-t-lg py-4">
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2 text-lg font-headline">
                <Sparkles className="h-5 w-5 text-secondary" />
                {t.chat.title}
              </CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-primary-foreground hover:bg-primary/90">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-4 overflow-hidden">
            <ScrollArea className="h-full pr-4">
              <div className="space-y-4">
                <div className="bg-muted/50 p-3 rounded-lg text-sm italic text-muted-foreground">
                  {t.chat.welcome}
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
                      "p-3 rounded-2xl text-sm leading-relaxed",
                      msg.role === 'user' 
                        ? "bg-secondary text-secondary-foreground rounded-tr-none" 
                        : "bg-muted border border-border rounded-tl-none"
                    )}>
                      {msg.content}
                    </div>
                    {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                      <div className="space-y-2 mt-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          {t.chat.suggested}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {msg.suggestedActions.map((action, j) => (
                            <Badge key={j} variant="outline" className="text-[10px] bg-background">
                              {action}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-xs">{t.chat.thinking}</span>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
          <CardFooter className="p-4 border-t">
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="flex w-full items-center gap-2"
            >
              <Input 
                placeholder={t.chat.placeholder}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1"
                disabled={loading}
              />
              <Button type="submit" size="icon" disabled={loading} className="bg-primary hover:bg-primary/90 shrink-0">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </CardFooter>
        </Card>
      ) : (
        <Button 
          size="icon" 
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 rounded-full shadow-xl bg-primary hover:bg-primary/90 group"
        >
          <Bot className="h-7 w-7 group-hover:scale-110 transition-transform" />
        </Button>
      )}
    </div>
  )
}