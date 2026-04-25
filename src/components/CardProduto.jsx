import { useState } from 'react';
import { ChevronDown, ChevronUp, Globe, ShoppingCart, Trash2 } from 'lucide-react';

export default function CardProduto({ produto, onDelete }) {
  const [aberto, setAberto] = useState(false);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 mb-3 overflow-hidden transition-all">
      {/* VISÃO COMPACTA - TOQUE PARA ABRIR */}
      <div 
        onClick={() => setAberto(!aberto)}
        className="p-4 flex items-center justify-between active:bg-slate-50"
      >
        <div className="flex-1 pr-4">
          <h3 className="text-[11px] font-black text-slate-800 uppercase truncate leading-tight">
            {produto.nome}
          </h3>
          <div className="flex gap-2 mt-1">
            <span className="text-[10px] font-bold text-blue-600">Venda: R$ {produto.precoVenda}</span>
            <span className="text-[10px] font-bold text-green-600">Teto: R$ {produto.precoTeto}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="bg-slate-100 text-[9px] font-black px-2 py-1 rounded-lg text-slate-500 uppercase">
            {produto.plataforma}
          </span>
          {aberto ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      {/* DETALHES EXPANDIDOS */}
      {aberto && (
        <div className="p-4 bg-slate-50 border-t border-dashed border-slate-200 animate-in slide-in-from-top-2">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-white p-3 rounded-2xl shadow-sm">
              <p className="text-[9px] font-black text-slate-400 uppercase">Margem Alvo</p>
              <p className="text-lg font-black text-slate-800">{produto.margemAlvo}%</p>
            </div>
            <div className="bg-white p-3 rounded-2xl shadow-sm">
              <p className="text-[9px] font-black text-slate-400 uppercase">Categoria</p>
              <p className="text-[11px] font-black text-slate-600 uppercase">{produto.categoria}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-black text-[10px] flex items-center justify-center gap-2">
              <Globe size={14} /> COMPARAR ONLINE
            </button>
            <button 
              onClick={() => onDelete(produto.id)}
              className="bg-red-50 text-red-500 p-3 rounded-xl"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}