import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import ScoutViabilidade from './components/ScoutViabilidade';
import { Home as HomeIcon, PlusCircle, BarChart3 } from 'lucide-react';
import { Toaster } from 'react-hot-toast'; // Importação necessária para os toasts

function App() {
  return (
    <Router>
      {/* O Toaster fica aqui no topo para ser ouvido por todas as rotas */}
      <Toaster 
        position="top-center" 
        reverseOrder={false} 
        toastOptions={{
          style: {
            borderRadius: '1rem',
            background: '#334155',
            color: '#fff',
            fontSize: '14px',
            fontWeight: 'bold'
          },
        }}
      />

      <div className="min-h-screen bg-slate-100 pb-24">
        
        {/* Espaço para as Páginas */}
        <main className="max-w-4xl mx-auto">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/novo" element={<ScoutViabilidade />} />
          </Routes>
        </main>

        {/* Menu de Navegação Inferior Estilo "Dock" */}
        <nav className="fixed bottom-4 left-4 right-4 bg-white/80 backdrop-blur-md border border-white/20 h-18 px-8 flex justify-between items-center shadow-2xl rounded-[2rem] z-50">
          
          <Link to="/" className="flex flex-col items-center group">
            <HomeIcon size={22} className="text-slate-400 group-hover:text-blue-600 transition-colors" />
            <span className="text-[9px] font-black uppercase mt-1 text-slate-400 group-hover:text-blue-600">Início</span>
          </Link>
          
          {/* Botão Central de Scout Elevado */}
          <Link to="/novo" className="relative -top-6">
            <div className="bg-blue-600 p-4 rounded-full shadow-lg shadow-blue-200 border-4 border-slate-100 hover:scale-110 active:scale-95 transition-all">
              <PlusCircle size={28} className="text-white" />
            </div>
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[9px] font-black uppercase text-blue-600">Scout</span>
          </Link>

          <Link to="/" className="flex flex-col items-center group">
            <BarChart3 size={22} className="text-slate-400 group-hover:text-blue-600 transition-colors" />
            <span className="text-[9px] font-black uppercase mt-1 text-slate-400 group-hover:text-blue-600">Ganhos</span>
          </Link>

        </nav>
      </div>
    </Router>
  );
}

export default App;