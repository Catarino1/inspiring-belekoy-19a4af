import { createFileRoute } from '@tanstack/react-router'
import { chat, maxIterations, toServerSentEventsResponse } from '@tanstack/ai'
import { anthropicText } from '@tanstack/ai-anthropic'
import { openaiText } from '@tanstack/ai-openai'
import { geminiText } from '@tanstack/ai-gemini'
import { ollamaText } from '@tanstack/ai-ollama'

const SYSTEM_PROMPT = `Você é um assistente inteligente do Salão Masculino, um painel administrativo para uma barbearia premium.

CONTEXTO DO NEGÓCIO:
- Barbearia masculina com 3 barbeiros: Marcus Oliveira (Sênior), Davi Carvalho, Rafael Mendes (Júnior)
- Serviços: Corte Clássico (R$ 45, 30min), Degradê (R$ 55, 40min), Barba Completa (R$ 35, 25min), Combo Corte + Barba (R$ 75, 55min), Relaxamento Capilar (R$ 95, 60min)
- Horário de funcionamento: 08:00 às 19:00, segunda a sábado
- Meta diária de receita: R$ 800

AGENDAMENTOS DE HOJE:
- 08:30 Fernando Alves — Combo Corte + Barba (Marcus) — Concluído — R$ 75
- 09:00 Rodrigo Pimentel — Degradê (Davi) — Concluído — R$ 55
- 09:45 Bruno Nascimento — Corte Clássico (Rafael) — Em Andamento — R$ 45
- 10:15 Thiago Magalhães — Barba Completa (Marcus) — Em Andamento — R$ 35
- 11:00 Lucas Ferreira — Combo Corte + Barba (Davi) — Agendado — R$ 75
- 11:30 Pedro Cavalcanti — Degradê (Marcus) — Agendado — R$ 55
- 12:00 André Monteiro — Corte Clássico (Rafael) — Agendado — R$ 45
- 14:00 Caio Rezende — Relaxamento Capilar (Davi) — Agendado — R$ 95
- 14:30 Vinícius Torres — Barba Completa (Marcus) — Agendado — R$ 35
- 15:00 Guilherme Santos — Combo Corte + Barba (Rafael) — Agendado — R$ 75
- 15:45 Matheus Correia — Degradê (Davi) — Agendado — R$ 55
- 16:30 Igor Barbosa — Corte Clássico (Marcus) — Agendado — R$ 45

INSTRUÇÕES:
- Responda sempre em português do Brasil
- Seja objetivo e direto, como um assistente de negócios profissional
- Forneça dados precisos quando perguntado sobre faturamento, agendamentos ou ocupação
- Calcule: receita realizada = R$ 130 (concluídos), em andamento = R$ 80, projetada total = R$ 690
- Dê sugestões práticas sobre gestão do salão quando relevante
- Mantenha respostas concisas mas úteis`

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const requestSignal = request.signal

        if (requestSignal.aborted) {
          return new Response(null, { status: 499 })
        }

        const abortController = new AbortController()

        try {
          const body = await request.json()
          const { messages } = body
          const data = body.data || {}

          // Determine the best available provider
          let provider: 'anthropic' | 'openai' | 'gemini' | 'ollama' =
            data.provider || 'ollama'
          let model: string = data.model || 'mistral:7b'

          // Use the first available provider with an API key, fallback to ollama
          if (process.env.ANTHROPIC_API_KEY) {
            provider = 'anthropic'
            model = 'claude-haiku-4-5'
          } else if (process.env.OPENAI_API_KEY) {
            provider = 'openai'
            model = 'gpt-4o'
          } else if (process.env.GEMINI_API_KEY) {
            provider = 'gemini'
            model = 'gemini-2.0-flash-exp'
          }

          const adapterConfig = {
            anthropic: () =>
              anthropicText((model || 'claude-haiku-4-5') as any),
            openai: () => openaiText((model || 'gpt-4o') as any),
            gemini: () => geminiText((model || 'gemini-2.0-flash-exp') as any),
            ollama: () => ollamaText((model || 'mistral:7b') as any),
          }

          const adapter = adapterConfig[provider]()

          const stream = chat({
            adapter,
            tools: [],
            systemPrompts: [SYSTEM_PROMPT],
            agentLoopStrategy: maxIterations(5),
            messages,
            abortController,
          })

          return toServerSentEventsResponse(stream, { abortController })
        } catch (error: any) {
          console.error('Chat error:', error)
          if (error.name === 'AbortError' || abortController.signal.aborted) {
            return new Response(null, { status: 499 })
          }
          return new Response(
            JSON.stringify({
              error: 'Failed to process chat request',
              message: error.message,
            }),
            {
              status: 500,
              headers: { 'Content-Type': 'application/json' },
            },
          )
        }
      },
    },
  },
})
