import React, { useState } from 'react';
import { Bot, FileText, Layers, ShoppingCart, Settings, Zap, CheckCircle2, Copy, Loader2, Search } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { generateSEOContent, GenerateOptions } from './services/geminiService';
import { cn } from './lib/utils';

type Tab = '1-click' | 'bulk' | 'review' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('1-click');
  const [keyword, setKeyword] = useState('');
  const [niche, setNiche] = useState('Tecnologia/SaaS');
  const [language, setLanguage] = useState('Português (Brasil)');
  const [additionalContext, setAdditionalContext] = useState('');
  const [useRealTimeSearch, setUseRealTimeSearch] = useState(true);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword) return;

    setIsGenerating(true);
    setGeneratedContent('');
    setCopied(false);

    try {
      const options: GenerateOptions = {
        type: activeTab as '1-click' | 'bulk' | 'review',
        keyword,
        niche,
        language,
        additionalContext,
        useRealTimeSearch,
      };

      await generateSEOContent(options, (chunk) => {
        setGeneratedContent(chunk);
      });
    } catch (error) {
      console.error(error);
      setGeneratedContent('Ocorreu um erro ao gerar o conteúdo. Por favor, tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderForm = () => {
    if (activeTab === 'settings') {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold text-slate-900">Configurações</h2>
          <p className="text-slate-500">Ajuste as preferências globais do EliteSEO GPT.</p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Idioma Padrão</label>
              <select 
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
              >
                <option value="Português (Brasil)">Português (Brasil)</option>
                <option value="Português (Portugal)">Português (Portugal)</option>
                <option value="English (US)">English (US)</option>
                <option value="Español">Español</option>
              </select>
            </div>
          </div>
        </div>
      );
    }

    return (
      <form onSubmit={handleGenerate} className="space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              {activeTab === '1-click' ? 'Palavra-chave Principal' : 
               activeTab === 'bulk' ? 'Tópico Geral / Palavras-chave (separadas por vírgula)' : 
               'Produto ou Categoria (ex: Melhor Notebook Gamer)'}
            </label>
            <input
              type="text"
              required
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={activeTab === '1-click' ? 'ex: como investir em fundos imobiliários' : 'ex: iphone 15 pro max review'}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nicho</label>
              <select 
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
              >
                <option value="Tecnologia/SaaS">Tecnologia/SaaS</option>
                <option value="Saúde/Bem-estar">Saúde/Bem-estar</option>
                <option value="Finanças">Finanças</option>
                <option value="Lifestyle/Reviews">Lifestyle/Reviews</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Busca em Tempo Real</label>
              <div className="flex items-center h-10">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer"
                    checked={useRealTimeSearch}
                    onChange={(e) => setUseRealTimeSearch(e.target.checked)}
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  <span className="ml-3 text-sm font-medium text-slate-700 flex items-center gap-1">
                    <Search className="w-4 h-4" /> Ativar
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Contexto Adicional / URLs de Produtos (Opcional)
            </label>
            <textarea
              value={additionalContext}
              onChange={(e) => setAdditionalContext(e.target.value)}
              rows={3}
              placeholder="Cole URLs de produtos da Amazon, concorrentes ou instruções específicas..."
              className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all resize-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isGenerating || !keyword}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Gerando Conteúdo...
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              Gerar Artigo Otimizado
            </>
          )}
        </button>
      </form>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col">
        <div className="p-6 flex items-center gap-3 text-white">
          <div className="bg-indigo-500 p-2 rounded-lg">
            <Bot className="w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">EliteSEO GPT</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <button
            onClick={() => setActiveTab('1-click')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
              activeTab === '1-click' ? "bg-indigo-600 text-white" : "hover:bg-slate-800 hover:text-white"
            )}
          >
            <FileText className="w-5 h-5" />
            1-Click Blog Post
          </button>
          <button
            onClick={() => setActiveTab('bulk')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
              activeTab === 'bulk' ? "bg-indigo-600 text-white" : "hover:bg-slate-800 hover:text-white"
            )}
          >
            <Layers className="w-5 h-5" />
            Bulk Generation
          </button>
          <button
            onClick={() => setActiveTab('review')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
              activeTab === 'review' ? "bg-indigo-600 text-white" : "hover:bg-slate-800 hover:text-white"
            )}
          >
            <ShoppingCart className="w-5 h-5" />
            Amazon & Affiliate
          </button>
        </nav>

        <div className="p-4">
          <button
            onClick={() => setActiveTab('settings')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
              activeTab === 'settings' ? "bg-slate-800 text-white" : "hover:bg-slate-800 hover:text-white"
            )}
          >
            <Settings className="w-5 h-5" />
            Configurações
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-slate-200 px-8 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {activeTab === '1-click' && '1-Click Blog Post'}
              {activeTab === 'bulk' && 'Bulk Article Generation'}
              {activeTab === 'review' && 'Amazon & Affiliate Specialist'}
              {activeTab === 'settings' && 'Configurações do Sistema'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {activeTab === '1-click' && 'Gere artigos completos (1500+ palavras) a partir de uma única palavra-chave.'}
              {activeTab === 'bulk' && 'Estruture múltiplos artigos simultaneamente mantendo a consistência.'}
              {activeTab === 'review' && 'Crie reviews de produtos, "Top 10" e guias de compra com prós e contras.'}
              {activeTab === 'settings' && 'Gerencie suas preferências de geração.'}
            </p>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8">
          {activeTab === 'settings' ? (
            <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8">
              {renderForm()}
            </div>
          ) : (
            <div className="flex gap-8 h-full">
              {/* Form Column */}
              <div className="w-1/3 min-w-[350px] max-w-[450px]">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-0">
                  {renderForm()}
                </div>
              </div>

              {/* Output Column */}
              <div className="flex-1">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                    <h3 className="font-medium text-slate-700 flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Resultado Final
                    </h3>
                    {generatedContent && (
                      <button
                        onClick={handleCopy}
                        className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors bg-white px-3 py-1.5 rounded-md border border-slate-200 shadow-sm"
                      >
                        {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                        {copied ? 'Copiado!' : 'Copiar Markdown'}
                      </button>
                    )}
                  </div>
                  
                  <div className="flex-1 overflow-auto p-8">
                    {!generatedContent && !isGenerating ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                        <Bot className="w-16 h-16 opacity-20" />
                        <p className="text-center max-w-sm">
                          Preencha os dados ao lado e clique em gerar para criar seu artigo otimizado para SEO.
                        </p>
                      </div>
                    ) : (
                      <div className="prose prose-slate prose-indigo max-w-none prose-headings:font-bold prose-h1:text-3xl prose-a:text-indigo-600">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {generatedContent}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
