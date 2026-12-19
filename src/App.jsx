import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Vagas from './pages/Vagas';
import Candidato from './pages/Candidato';
import Empresa from './pages/Empresa';
import Sobre from './pages/Sobre';
import PerfilEmpresa from './pages/PerfilEmpresa';

function BarraPesquisa() {
  const navigate = useNavigate();
  const [termoBusca, setTermoBusca] = useState('');

  const handlePesquisar = (e) => {
    e.preventDefault();
    const query = termoBusca.trim();
    navigate(query ? `/vagas?q=${encodeURIComponent(query)}` : '/vagas');
  };

  return (
    <form className="search-header" onSubmit={handlePesquisar}>
      <div className="input-group">
        <span className="input-group-text bg-white">
          <i className="bi bi-search"></i>
        </span>
        <input
          type="text"
          className="form-control"
          placeholder="Buscar cargo..."
          value={termoBusca}
          onChange={(e) => setTermoBusca(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          Pesquisar
        </button>
      </div>
    </form>
  );
}

function BotoesCabecalho() {
  const { candidato, empresa } = useAuth();

  return (
    <div className="header-buttons d-flex align-items-center">
      {candidato ? (
        <Link className="btn btn-primary me-2" to="/candidato">
          <i className="bi bi-person-circle me-1"></i>
          Meu Perfil
        </Link>
      ) : empresa ? (
        <Link className="btn btn-success me-2" to="/perfil-empresa">
          <i className="bi bi-building me-1"></i>
          Meu Perfil
        </Link>
      ) : (
        <>
          <Link className="btn btn-outline-primary me-2" to="/candidato">
            Sou Candidato
          </Link>
          <Link className="btn btn-success me-2" to="/empresa">
            Sou Empresa
          </Link>
        </>
      )}

      <Link className="btn btn-link text-decoration-none" to="/sobre">
        Sobre ODS 8
      </Link>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="d-flex flex-column min-vh-100">
          
          {/* Cabeçalho */}
          <nav className="navbar navbar-expand-lg bg-white shadow-sm">
            <div className="container">

              {/* Logo */}
              <Link className="navbar-brand d-flex align-items-center" to="/">
                <img 
                  src="/logo.png" 
                  alt="Infor Work" 
                  style={{ height: '45px', width: 'auto' }} 
                />
              </Link>

              {/* Barra de pesquisa */}
              <BarraPesquisa />

              {/* Botões do Topo (dinâmicos conforme login) */}
              <BotoesCabecalho />

            </div>
          </nav>

          {/* Rotas */}
          <div className="grow flex-fill">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/vagas" element={<Vagas />} />
              <Route path="/candidato" element={<Candidato />} />
              <Route path="/empresa" element={<Empresa />} />
              <Route path="/sobre" element={<Sobre />} />
              <Route path="/perfil-empresa" element={<PerfilEmpresa />} />
            </Routes>
          </div>

          {/* Rodapé */}
          <footer className="py-3 mt-auto bg-light border-top">
            <div className="container text-center text-muted">
              © 2026 Infor Work • ODS 8
            </div>
          </footer>

        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;