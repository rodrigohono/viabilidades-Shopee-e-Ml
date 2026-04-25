import { useState, useEffect } from 'react';
import { db } from '../services/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { Search, X, Store, Globe, MapPin, Link2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ScoutViabilidade() {
  const [abaAtiva, setAbaAtiva] = useState('online'); 
  const [tipoPreco, setTipoPreco] = useState('varejo'); 
  const [refMercado, setRefMercado] = useState({ 
    nome: '', 
    menorPrecoInternet: '',
    linkAnuncio: '' 
  });
  const [dadosFornecedor, setDadosFornecedor] = useState({ 
    loja: '', 
    rua: '', 
    preco: '', 
    qtdAtacado: '10' 
  });
  const [margemDesejada, setMargemDesejada] = useState(25);
  const [plataforma, setPlataforma] = useState('ml');
  const [categoria, setCategoria] = useState('tecnologia');
  const [sugestoesReais, setSugestoesReais] = useState([]); 
  
  const navigate = useNavigate();

  const categorias = [
    { id: 'tecnologia', nome: 'Tecnologia' },
    { id: 'casa_cozinha', nome: 'Casa e Cozinha' },
    { id: 'eletrodomesticos', nome: 'Eletrodomésticos' },
    { id: 'esportes_fitness', nome: 'Esportes e Fitness' },
    { id: 'ferramentas', nome: 'Ferramentas' },
    { id: 'pet_shop', nome: 'Pet Shop' },
    { id: 'saude', nome: 'Saúde' },
    { id: 'beleza_cuidado', nome: 'Beleza e Cuidado Pessoal' },
    { id: 'moda', nome: 'Moda' },
    { id: 'bebes', nome: 'Bebês' },
    { id: 'relogios', nome: 'Relógios e Acessórios' },
    { id: 'brinquedos', nome: 'Brinquedos' }
  ];

  // Cálculo do Preço Teto com Regras CPF
  const calcularPrecoTeto = () => {
    const venda = parseFloat(refMercado.menorPrecoInternet);
    if (!venda) return null;

    let comissao = 0;
    let taxaFixaItem = 0;
    let freteObrigatorio = 0;

    if (plataforma === 'ml') {
      comissao = 0.19; // Média para tecnologia/eletrônicos
      taxaFixaItem = venda < 79 ? 6.50 : 0;
      freteObrigatorio = venda >= 79 ? 22.00 : 0; // Custo frete CPF
    } else {
      // Regras Shopee CPF
      comissao = 0.20; 
      taxaFixaItem = 3.00; // Taxa por item vendido na Shopee
      freteObrigatorio = 0;
    }

    const impostoSeguranca = venda * 0.04; // Reserva de 4%
    const embalagem = 1.50;
    const lucroDesejadoRS = venda * (margemDesejada / 100);

    const teto = venda - (venda * comissao) - taxaFixaItem - freteObrigatorio - impostoSeguranca - embalagem - lucroDesejadoRS;
    
    return teto.toFixed(2);
  };

  const precoTeto = calcularPrecoTeto();

  const salvarNoBanco = async () => {
    if (!refMercado.nome) return toast.error("Digite o nome do produto!");

    try {
      const dadosParaSalvar = {
        nome: refMercado.nome.toLowerCase(),
        categoria: categoria,
        data: new Date(),
        tipoCadastro: abaAtiva,
        modalidadePreco: abaAtiva === 'fornecedor' ? tipoPreco : 'online'
      };

      if (abaAtiva === 'online') {
        dadosParaSalvar.precoVenda = parseFloat(refMercado.menorPrecoInternet);
        dadosParaSalvar.precoTeto = parseFloat(precoTeto);
        dadosParaSalvar.margemAlvo = Number(margemDesejada);
        dadosParaSalvar.plataforma = plataforma;
        dadosParaSalvar.linkProduto = refMercado.linkAnuncio;
      } else {
        dadosParaSalvar.precoLoja = parseFloat(dadosFornecedor.preco);
        dadosParaSalvar.loja = dadosFornecedor.loja.toLowerCase();
        dadosParaSalvar.rua = dadosFornecedor.rua.toLowerCase();
        if (tipoPreco === 'atacado') {
          dadosParaSalvar.qtdMinimaAtacado = Number(dadosFornecedor.qtdAtacado);
        }
      }

      await addDoc(collection(db, "viabilidades"), dadosParaSalvar);
      toast.success("Análise registrada com sucesso!");
      navigate("/");
    } catch (e) { 
      toast.error("Erro ao salvar no banco."); 
    }
  };

  return (
    <div className="p-4 max-w-xl mx-auto bg-slate-50 rounded-[2.5rem] shadow-2xl border border-white mt-6 mb-24 font-sans">
      {/* Botões de Navegação entre Modos */}
      <div className="flex gap-2 p-1 bg-slate-200 rounded-2xl mb-6 font-black text-[10px]">
        <button 
          onClick={() => setAbaAtiva('online')}
          className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all ${abaAtiva === 'online' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
        >
          <Globe size={14} /> MODO ONLINE
        </button>
        <button 
          onClick={() => setAbaAtiva('fornecedor')}
          className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all ${abaAtiva === 'fornecedor' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500'}`}
        >
          <Store size={14} /> LOJA FÍSICA
        </button>
      </div>

      <div className="space-y-5">
        {/* Input Nome do Produto */}
        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase ml-2 italic">Identificação do Produto</label>
          <input 
            placeholder="Ex: cabo turbo magnetico ios" 
            value={refMercado.nome}
            className="w-full p-4 mt-1 bg-white rounded-2xl shadow-inner outline-none font-bold text-slate-700"
            onChange={e => setRefMercado({...refMercado, nome: e.target.value})}
          />
        </div>

        {abaAtiva === 'online' ? (
          <div className="space-y-4 animate-in fade-in">
            {/* Seletor Plataforma CPF */}
            <div className="flex gap-2 p-1 bg-slate-200 rounded-2xl text-[10px] font-black">
              <button onClick={() => setPlataforma('ml')} className={`flex-1 py-2.5 rounded-xl transition-all ${plataforma === 'ml' ? 'bg-yellow-400 text-blue-900 shadow-sm' : 'text-slate-500'}`}>MERCADO LIVRE</button>
              <button onClick={() => setPlataforma('shopee')} className={`flex-1 py-2.5 rounded-xl transition-all ${plataforma === 'shopee' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-500'}`}>SHOPEE</button>
            </div>
            
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase ml-2 flex items-center gap-1">
                <Link2 size={12} className="text-blue-500" /> Referência (URL)
              </label>
              <input 
                placeholder="https://..." 
                value={refMercado.linkAnuncio}
                className="w-full p-4 mt-1 bg-white rounded-2xl shadow-inner outline-none font-bold text-blue-500 text-xs"
                onChange={e => setRefMercado({...refMercado, linkAnuncio: e.target.value})}
              />
            </div>
            
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Preço na Concorrência (R$)</label>
                <input type="number" step="0.01" className="w-full p-4 mt-1 bg-white rounded-2xl shadow-inner font-black text-blue-600 outline-none" placeholder="0,00" onChange={e => setRefMercado({...refMercado, menorPrecoInternet: e.target.value})} />
              </div>
              <div className="w-1/3">
                <label className="text-[10px] font-black text-slate-400 uppercase text-center block">Lucro %</label>
                <input type="number" value={margemDesejada} className="w-full p-4 mt-1 bg-white rounded-2xl shadow-inner font-black text-green-600 text-center outline-none" onChange={e => setMargemDesejada(e.target.value)} />
              </div>
            </div>

            {/* Resultado do Teto */}
            {precoTeto > 0 && (
              <div className="bg-green-100 p-4 rounded-2xl border-2 border-green-200 text-center animate-bounce-short">
                <p className="text-[9px] font-black text-green-600 uppercase mb-1">Custo Máximo Permitido (P/ Margem de {margemDesejada}%)</p>
                <p className="text-3xl font-black text-green-700 leading-none tracking-tighter">R$ {precoTeto}</p>
                <p className="text-[8px] font-bold text-green-500 mt-2 uppercase italic leading-none">⚠️ Inclui taxas de CPF + R$ 1.50 embalagem + 4% reserva</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
            {/* Seletor Loja Física */}
            <div className="flex gap-2">
              <button onClick={() => setTipoPreco('varejo')} className={`flex-1 py-2 rounded-xl text-[9px] font-black border-2 transition-all ${tipoPreco === 'varejo' ? 'border-orange-500 bg-orange-50 text-orange-600' : 'border-slate-200 text-slate-400'}`}>VAREJO</button>
              <button onClick={() => setTipoPreco('atacado')} className={`flex-1 py-2 rounded-xl text-[9px] font-black border-2 transition-all ${tipoPreco === 'atacado' ? 'border-orange-500 bg-orange-50 text-orange-600' : 'border-slate-200 text-slate-400'}`}>ATACADO</button>
            </div>

            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Preço Pago (R$)</label>
                <input type="number" step="0.01" className="w-full p-4 mt-1 bg-white rounded-2xl shadow-inner font-black text-orange-600 outline-none" placeholder="0,00" onChange={e => setDadosFornecedor({...dadosFornecedor, preco: e.target.value})} />
              </div>
              {tipoPreco === 'atacado' && (
                <div className="w-1/3 animate-in zoom-in-95">
                  <label className="text-[10px] font-black text-slate-400 uppercase text-center block">Mínimo Un.</label>
                  <input type="number" value={dadosFornecedor.qtdAtacado} className="w-full p-4 mt-1 bg-white rounded-2xl shadow-inner font-black text-slate-700 text-center outline-none border-2 border-orange-100" onChange={e => setDadosFornecedor({...dadosFornecedor, qtdAtacado: e.target.value})} />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2 flex items-center gap-1"><Store size={10}/> Loja</label>
                <input placeholder="Ex: Galeria" className="w-full p-4 mt-1 bg-white rounded-2xl shadow-inner text-xs font-bold text-slate-700 outline-none" onChange={e => setDadosFornecedor({...dadosFornecedor, loja: e.target.value})} />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2 flex items-center gap-1"><MapPin size={10}/> Local</label>
                <input placeholder="Ex: Maricá" className="w-full p-4 mt-1 bg-white rounded-2xl shadow-inner text-xs font-bold text-slate-700 outline-none" onChange={e => setDadosFornecedor({...dadosFornecedor, rua: e.target.value})} />
              </div>
            </div>
          </div>
        )}

        {/* Seleção de Categoria */}
        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase ml-2 text-center block">Segmento do Produto</label>
          <select 
            className="w-full p-4 mt-1 bg-white rounded-2xl shadow-inner outline-none font-bold text-slate-700 text-sm appearance-none border-none" 
            value={categoria} 
            onChange={(e) => setCategoria(e.target.value)}
          >
            {categorias.map(cat => <option key={cat.id} value={cat.id}>{cat.nome}</option>)}
          </select>
        </div>

        {/* Botão Salvar Principal */}
        <button 
          onClick={salvarNoBanco} 
          className={`w-full mt-4 p-5 text-white font-black rounded-2xl shadow-lg active:scale-95 transition-all uppercase text-sm tracking-widest ${abaAtiva === 'online' ? 'bg-blue-600' : 'bg-orange-600'}`}
        >
          {abaAtiva === 'online' ? 'Salvar Análise Scout' : 'Registrar Compra Física'}
        </button>
      </div>
    </div>
  );
}