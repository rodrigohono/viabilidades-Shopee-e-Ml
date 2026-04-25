import { useEffect, useState } from 'react';
import { db } from '../services/firebase';
import { collection, onSnapshot, query, orderBy, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { Search, Trash2, ChevronDown, ChevronUp, Store, MapPin, PlusCircle, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Home() {
  // Inicialização com Cache do LocalStorage para economia de dados
  const [viabilidades, setViabilidades] = useState(() => {
    const salvo = localStorage.getItem('scout_cache_v1');
    return salvo ? JSON.parse(salvo) : [];
  });
  
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [itemAberto, setItemAberto] = useState(null);
  const [dadosFisico, setDadosFisico] = useState({ varejo: '', atacado: '', qtd: '10', loja: '', local: '' });

  const categorias = [
    { id: 'todos', nome: 'Todos' },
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
    { id: 'brinquedos', nome: 'Brinquedos' },
    { id: 'relogios', nome: 'Relógios e Acessórios' }
  ];

  useEffect(() => {
    const q = query(collection(db, "viabilidades"), orderBy("data", "desc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const dados = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setViabilidades(dados);
      localStorage.setItem('scout_cache_v1', JSON.stringify(dados));
    });

    return () => unsubscribe();
  }, []);

  const vincularFornecedor = async (id) => {
    if (!dadosFisico.loja || !dadosFisico.varejo) return toast.error("Loja e Preço Varejo são obrigatórios!");
    try {
      await updateDoc(doc(db, "viabilidades", id), {
        fornecedorFisico: {
          precoVarejo: parseFloat(dadosFisico.varejo),
          precoAtacado: parseFloat(dadosFisico.atacado) || 0,
          qtdMinima: Number(dadosFisico.qtd),
          loja: dadosFisico.loja.toLowerCase(),
          endereco: dadosFisico.local.toLowerCase()
        }
      });
      toast.success("Fornecedor vinculado!");
      setItemAberto(null);
      setDadosFisico({ varejo: '', atacado: '', qtd: '10', loja: '', local: '' });
    } catch (e) {
      toast.error("Erro ao salvar.");
    }
  };

  const excluirItem = async (id, e) => {
    e.stopPropagation();
    if (window.confirm("Remover do estoque?")) {
      await deleteDoc(doc(db, "viabilidades", id));
      toast.success("Removido.");
    }
  };

  const filtrados = viabilidades.filter(p => {
    const matchBusca = p.nome?.toLowerCase().includes(busca.toLowerCase());
    const matchCat = filtro === 'todos' || p.categoria === filtro;
    return matchBusca && matchCat;
  });

  return (
    <div className="min-h-screen bg-slate-50 p-4 pb-24 font-sans">
      <header className="mb-6 mt-2 px-1 text-center">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Meu Estoque <span className="text-blue-600">Scout</span>
        </h1>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest leading-none">Base de Dados Offline & Nuvem</p>
      </header>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
        <input 
          type="text"
          placeholder="Pesquisar no meu estoque..."
          className="w-full p-4 pl-12 rounded-[1.5rem] border-none shadow-sm outline-none bg-white text-sm font-bold text-slate-600 focus:ring-2 focus:ring-blue-100 transition-all"
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-6 no-scrollbar -mx-4 px-4 scroll-smooth">
        {categorias.map(cat => (
          <button
            key={cat.id}
            onClick={() => setFiltro(cat.id)}
            className={`px-6 py-2 rounded-full text-[10px] font-black uppercase transition-all whitespace-nowrap border ${
              filtro === cat.id ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-100' : 'bg-white text-slate-400 border-slate-100 shadow-sm'
            }`}
          >
            {cat.nome}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtrados.map((item) => {
          const isAberto = itemAberto === item.id;
          return (
            <div 
              key={item.id} 
              className={`bg-white rounded-[2rem] border transition-all duration-300 ${isAberto ? 'border-blue-200 ring-4 ring-blue-50/30 shadow-md' : 'border-slate-100 shadow-sm'}`}
            >
              <div className="p-5 cursor-pointer" onClick={() => setItemAberto(isAberto ? null : item.id)}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex gap-2">
                    <span className="bg-blue-50 text-blue-600 text-[9px] font-black px-3 py-1 rounded-full uppercase">
                      {item.margemAlvo || 25}% Meta
                    </span>

                    {/* BOTÃO DO LINK FIXADO */}
                    {item.linkProduto && (
                      <a 
                        href={item.linkProduto} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()} // Impede que o card abra ao clicar no link
                        className="bg-slate-900 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase flex items-center gap-1 active:scale-95 transition-transform"
                      >
                        <ExternalLink size={10} /> Ver Anúncio
                      </a>
                    )}
                  </div>

                  <button onClick={(e) => excluirItem(item.id, e)} className="text-slate-200 hover:text-red-400 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>

                <h3 className="font-black text-slate-700 text-xs uppercase leading-tight mb-4">{item.nome}</h3>

                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[9px] font-bold text-slate-300 uppercase mb-1">Venda na Internet:</p>
                    <p className="font-black text-slate-600 text-sm">R$ {item.precoVenda?.toFixed(2)}</p>
                  </div>
                  <div className="bg-green-50 px-4 py-2 rounded-2xl text-right border border-green-100">
                    <p className="text-[9px] font-black text-green-500 uppercase mb-1">Pagar no Máximo:</p>
                    <p className="text-xl font-black text-green-600 leading-none tracking-tighter">R$ {item.precoTeto?.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {isAberto && (
                <div className="px-5 pb-6 pt-2 border-t border-dashed border-slate-100 bg-slate-50/50 rounded-b-[2rem] animate-in fade-in duration-300">
                  {item.fornecedorFisico ? (
                    <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-inner">
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-[8px] font-black text-slate-400 uppercase">Preço Varejo</p>
                          <p className="text-sm font-black text-orange-600">R$ {item.fornecedorFisico.precoVarejo.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-[8px] font-black text-slate-400 uppercase">Atacado ({item.fornecedorFisico.qtdMinima}un)</p>
                          <p className="text-sm font-black text-orange-600">R$ {item.fornecedorFisico.precoAtacado.toFixed(2)}</p>
                        </div>
                      </div>
                      <p className="text-[10px] font-black text-slate-700 flex items-center gap-1 uppercase mb-1 truncate"><Store size={12} className="text-blue-500 flex-shrink-0"/> {item.fornecedorFisico.loja}</p>
                      <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase truncate"><MapPin size={12} className="flex-shrink-0"/> {item.fornecedorFisico.endereco}</p>
                    </div>
                  ) : (
                    <div className="space-y-4 pt-2">
                      <p className="text-[10px] font-black text-blue-600 uppercase flex items-center gap-2">
                        <PlusCircle size={14} /> Vincular Compra em Loja Física
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <input type="number" placeholder="Varejo" className="p-3 bg-white rounded-xl text-xs font-bold border border-slate-200 outline-none" onChange={e => setDadosFisico({...dadosFisico, varejo: e.target.value})} />
                        <input type="number" placeholder="Atacado" className="p-3 bg-white rounded-xl text-xs font-bold border border-slate-200 outline-none" onChange={e => setDadosFisico({...dadosFisico, atacado: e.target.value})} />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input placeholder="Nome da Loja" className="p-3 bg-white rounded-xl text-xs font-bold border border-slate-200 outline-none" onChange={e => setDadosFisico({...dadosFisico, loja: e.target.value})} />
                        <input placeholder="Rua / Bairro" className="p-3 bg-white rounded-xl text-xs font-bold border border-slate-200 outline-none" onChange={e => setDadosFisico({...dadosFisico, local: e.target.value})} />
                      </div>
                      <button onClick={() => vincularFornecedor(item.id)} className="w-full py-4 bg-blue-600 text-white text-[10px] font-black rounded-xl uppercase shadow-lg shadow-blue-100 active:scale-95 transition-all">Salvar Fornecedor</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        
        {filtrados.length === 0 && (
          <div className="text-center py-12 text-slate-300 font-bold uppercase text-[10px] tracking-widest">
            Nenhum produto cadastrado
          </div>
        )}
      </div>
    </div>
  );
}