import { useState } from 'react';
import { db } from '../services/firebase'; // Ajustado para seu caminho de services
import { collection, addDoc } from 'firebase/firestore';
import { Calculator, Save, Globe, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Calculadora() {
  const [plataforma, setPlataforma] = useState('ml');
  const [produto, setProduto] = useState({ nome: '', custo: '', precoVenda: '' });
  const [resultado, setResultado] = useState(null);

  const calcular = (e) => {
    e.preventDefault();
    const venda = parseFloat(produto.precoVenda);
    const custo = parseFloat(produto.custo);
    
    if (!venda || !custo) return toast.error("Preencha os valores corretamente!");

    let comissao = 0;
    let taxaFixa = 0;
    let frete = 0;

    if (plataforma === 'ml') {
      // Regras Mercado Livre CPF
      comissao = 0.19; 
      taxaFixa = venda < 79 ? 6.50 : 0;
      frete = venda >= 79 ? 22.00 : 0; // Custo médio frete para CPF
    } else {
      // Regras Shopee CPF
      comissao = 0.20; 
      taxaFixa = 3.00; // Taxa fixa por item da Shopee
      frete = 0;
    }

    const impostoReserva = venda * 0.04; // 4% de margem de segurança
    const embalagem = 1.50;
    
    const totalTaxas = (venda * comissao) + taxaFixa + frete + impostoReserva + embalagem;
    const lucro = venda - totalTaxas - custo;
    const margem = (lucro / venda) * 100;

    setResultado({ 
      lucro: lucro.toFixed(2), 
      margem: margem.toFixed(2), 
      taxas: totalTaxas.toFixed(2),
      viavel: margem >= 20 
    });
  };

  const salvarNoFirebase = async () => {
    try {
      await addDoc(collection(db, "viabilidades"), {
        nome: produto.nome.toLowerCase(), // Padronização lowercase
        precoVenda: parseFloat(produto.precoVenda),
        precoCusto: parseFloat(produto.custo),
        lucroEstimado: parseFloat(resultado.lucro),
        margemReal: parseFloat(resultado.margem),
        plataforma: plataforma,
        tipoCadastro: 'calculadora_direta',
        data: new Date()
      });
      toast.success("Análise salva no estoque!");
      setResultado(null);
      setProduto({ nome: '', custo: '', precoVenda: '' });
    } catch (e) {
      toast.error("Erro ao salvar dados.");
    }
  };

  return (
    <div className="p-4 max-w-xl mx-auto bg-slate-50 rounded-[2.5rem] shadow-2xl border border-white mt-6 mb-24 font-sans">
      <header className="flex items-center gap-3 mb-6 ml-2">
        <div className="bg-blue-600 p-2 rounded-xl text-white">
          <Calculator size={20} />
        </div>
        <div>
          <h2 className="text-lg font-black text-slate-800 leading-none uppercase">Simulador de Lucro</h2>
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Vendedor CPF (ML & Shopee)</p>
        </div>
      </header>

      {/* Seletor de Plataforma */}
      <div className="flex gap-2 p-1 bg-slate-200 rounded-2xl mb-6 font-black text-[10px]">
        <button 
          onClick={() => { setPlataforma('ml'); setResultado(null); }}
          className={`flex-1 py-3 rounded-xl transition-all ${plataforma === 'ml' ? 'bg-yellow-400 text-blue-900 shadow-sm' : 'text-slate-500'}`}
        >
          MERCADO LIVRE
        </button>
        <button 
          onClick={() => { setPlataforma('shopee'); setResultado(null); }}
          className={`flex-1 py-3 rounded-xl transition-all ${plataforma === 'shopee' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-500'}`}
        >
          SHOPEE
        </button>
      </div>

      <form onSubmit={calcular} className="space-y-5">
        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase ml-2 text-center block">Nome do Produto</label>
          <input 
            placeholder="Ex: cabo magnético tipo c" 
            value={produto.nome}
            className="w-full p-4 mt-1 bg-white rounded-2xl shadow-inner outline-none font-bold text-slate-700"
            onChange={e => setProduto({...produto, nome: e.target.value})}
          />
        </div>

        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Custo de Compra (R$)</label>
            <input 
              type="number" step="0.01" placeholder="0,00"
              value={produto.custo}
              className="w-full p-4 mt-1 bg-white rounded-2xl shadow-inner font-black text-red-500 outline-none"
              onChange={e => setProduto({...produto, custo: e.target.value})}
            />
          </div>
          <div className="flex-1">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Preço de Venda (R$)</label>
            <input 
              type="number" step="0.01" placeholder="0,00"
              value={produto.precoVenda}
              className="w-full p-4 mt-1 bg-white rounded-2xl shadow-inner font-black text-blue-600 outline-none"
              onChange={e => setProduto({...produto, precoVenda: e.target.value})}
            />
          </div>
        </div>

        <button type="submit" className="w-full bg-slate-900 text-white p-5 rounded-2xl font-black uppercase text-sm tracking-widest shadow-lg active:scale-95 transition-all">
          Analisar Viabilidade
        </button>
      </form>

      {resultado && (
        <div className={`mt-6 p-6 rounded-[2rem] border-4 animate-in zoom-in-95 duration-300 ${resultado.viavel ? 'border-green-400 bg-green-50' : 'border-red-400 bg-red-50'}`}>
          <div className="flex justify-between items-center mb-4">
            <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase ${resultado.viavel ? 'bg-green-200 text-green-700' : 'bg-red-200 text-red-700'}`}>
              {resultado.viavel ? 'Projeto Viável' : 'Atenção: Margem Baixa'}
            </span>
            <span className="text-[9px] font-black text-slate-400 uppercase">Resumo de Taxas: R$ {resultado.taxas}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-black/5">
              <p className="text-[9px] font-black text-slate-400 uppercase">Lucro Líquido</p>
              <p className={`text-2xl font-black ${resultado.viavel ? 'text-green-600' : 'text-red-600'}`}>R$ {resultado.lucro}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-black/5">
              <p className="text-[9px] font-black text-slate-400 uppercase">Margem Real</p>
              <p className={`text-2xl font-black ${resultado.viavel ? 'text-green-600' : 'text-red-600'}`}>{resultado.margem}%</p>
            </div>
          </div>

          {!resultado.viavel && (
            <div className="mt-4 flex items-center gap-2 text-red-600 bg-red-100 p-3 rounded-xl">
              <AlertTriangle size={16} />
              <p className="text-[9px] font-black uppercase leading-tight">Cuidado! As taxas de CPF estão consumindo muito lucro.</p>
            </div>
          )}

          <button 
            onClick={salvarNoFirebase} 
            className="mt-6 w-full bg-white border-2 border-slate-900 text-slate-900 py-4 rounded-2xl font-black uppercase text-[10px] flex items-center justify-center gap-2 hover:bg-slate-900 hover:text-white transition-all shadow-md"
          >
            <Save size={14} /> Fixar no Meu Estoque
          </button>
        </div>
      )}
    </div>
  );
}