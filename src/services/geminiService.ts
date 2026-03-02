import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GenerateOptions {
  type: '1-click' | 'bulk' | 'review';
  keyword: string;
  niche: string;
  language: string;
  additionalContext?: string;
  useRealTimeSearch?: boolean;
}

const NICHE_GUIDELINES: Record<string, string> = {
  'Tecnologia/SaaS': 'Foco em features, specs e custo-benefício.',
  'Saúde/Bem-estar': 'Tom empático, baseado em evidências (sem dar conselhos médicos ilegais).',
  'Finanças': 'Linguagem precisa, objetiva e com avisos de isenção de responsabilidade.',
  'Lifestyle/Reviews': 'Foco em experiência do usuário e benefícios práticos.',
};

export async function generateSEOContent(options: GenerateOptions, onChunk?: (text: string) => void): Promise<string> {
  const { type, keyword, niche, language, additionalContext, useRealTimeSearch } = options;

  const systemInstruction = `
Você é o motor de IA do "EliteSEO GPT", uma aplicação especializada em geração de conteúdo de alta performance, otimizado para SEO e conversão de afiliados.
Sua missão é criar artigos prontos para rankear no Google, utilizando dados em tempo real e estruturas de copywriting avançadas.

DIRETRIZES DE ESTRUTURA E ESTILO:
- Tom de Voz: Profissional, informativo, engajador e direto ao ponto.
- Formatação: Use obrigatoriamente H1 para o título, H2 e H3 para seções. Inclua Bullet Points e tabelas de comparação sempre que houver produtos envolvidos.
- Elementos de SEO:
  - Introdução com a "Hook sentence" (frase de impacto).
  - Conclusão com FAQ (Perguntas Frequentes) baseada em "People Also Ask".
  - Meta-description sugerida ao final.

DIRETRIZES DO NICHO (${niche}):
- ${NICHE_GUIDELINES[niche] || 'Adapte o vocabulário e a profundidade técnica conforme o nicho.'}

RESTRIÇÕES:
- Nunca gere conteúdo genérico como "No mundo de hoje...". Vá direto ao valor.
- Garanta que o conteúdo pareça "humano" e opinativo onde necessário.
- Se houver produtos envolvidos, analise os pontos fortes e fracos realistas.
- O idioma de saída DEVE ser: ${language}.
- A saída DEVE ser em Markdown rico, pronto para copiar e colar no WordPress.
`;

  let prompt = '';

  if (type === '1-click') {
    prompt = `Gere um artigo de blog completo (1500+ palavras) sobre a palavra-chave principal: "${keyword}".\n\nInclua naturalmente termos de LSI (Latent Semantic Indexing) e palavras-chave secundárias relevantes.`;
  } else if (type === 'review') {
    prompt = `Crie um review detalhado, "Top 10" ou guia de compra focado em conversão de afiliados para: "${keyword}".\n\nInclua tabelas de prós e contras para os produtos mencionados.`;
  } else if (type === 'bulk') {
    prompt = `Gere a estrutura e o conteúdo para um dos artigos em lote sobre: "${keyword}". Mantenha a consistência com o tema geral.`;
  }

  if (additionalContext) {
    prompt += `\n\nContexto Adicional / URLs de Produtos:\n${additionalContext}`;
  }

  const tools = useRealTimeSearch ? [{ googleSearch: {} }] : undefined;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: {
        systemInstruction,
        tools,
      },
    });

    let fullText = '';
    for await (const chunk of responseStream) {
      if (chunk.text) {
        fullText += chunk.text;
        if (onChunk) {
          onChunk(fullText);
        }
      }
    }
    return fullText;
  } catch (error) {
    console.error('Error generating content:', error);
    throw error;
  }
}
