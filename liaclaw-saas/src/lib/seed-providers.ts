
import { prisma } from './prisma'
import { ProviderType } from '@prisma/client'

export async function seedAdvancedProviders() {
  const providers = [
    // GROQ
    {
      id: 'groq-llama-3-3-70b',
      type: ProviderType.GROQ,
      name: 'Groq Llama 3.3 70b (Versatile)',
      model: 'llama-3.3-70b-versatile',
      apiKey: process.env.GROQ_API_KEY || ''
    },
    {
      id: 'groq-llama-3-1-8b',
      type: ProviderType.GROQ,
      name: 'Groq Llama 3.1 8b (Instant)',
      model: 'llama-3.1-8b-instant',
      apiKey: process.env.GROQ_API_KEY || ''
    },
    {
      id: 'groq-llama-3-2-11b-vision',
      type: ProviderType.GROQ,
      name: 'Groq Llama 3.2 11b (Vision)',
      model: 'llama-3.2-11b-vision-preview',
      apiKey: process.env.GROQ_API_KEY || ''
    },
    {
      id: 'groq-llama-3-2-90b-vision',
      type: ProviderType.GROQ,
      name: 'Groq Llama 3.2 90b (Vision Pro)',
      model: 'llama-3.2-90b-vision-preview',
      apiKey: process.env.GROQ_API_KEY || ''
    },
    // OPENAI
    {
      id: 'openai-gpt-4o',
      type: ProviderType.OPENAI,
      name: 'OpenAI GPT-4o',
      model: 'gpt-4o',
      apiKey: process.env.OPENAI_API_KEY || ''
    },
    {
      id: 'openai-gpt-4o-mini',
      type: ProviderType.OPENAI,
      name: 'OpenAI GPT-4o Mini',
      model: 'gpt-4o-mini',
      apiKey: process.env.OPENAI_API_KEY || ''
    }
  ]

  for (const provider of providers) {
    await prisma.aIProvider.upsert({
      where: { id: provider.id },
      update: {
        name: provider.name,
        model: provider.model,
        apiKey: provider.apiKey
      },
      create: provider
    })
  }

  console.log('✅ Provedores de IA avançados semeados.')
}
