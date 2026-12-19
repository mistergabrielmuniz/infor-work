import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useAuth } from '../context/AuthContext';

export default function Empresa() {
  const navigate = useNavigate();
  const { empresa: empresaLogada, autenticarEmpresa } = useAuth();
  const [modoLogin, setModoLogin] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });

  // Estado do formulário de cadastro
  const [formData, setFormData] = useState({
    nome_fantasia: '',
    cnpj: '',
    email: '',
    senha: '',
    telefone: '',
    cidade: '',
    setor: '',
    descricao: ''
  });

  // Estado do formulário de login
  const [loginData, setLoginData] = useState({
    email: '',
    senha: ''
  });

  // Se a empresa já estiver conectada, redireciona para Meu Perfil (/perfil-empresa)
  useEffect(() => {
    if (empresaLogada) {
      navigate('/perfil-empresa', { replace: true });
    }
  }, [empresaLogada, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleCadastro = async (e) => {
    e.preventDefault();
    setCarregando(true);
    setMensagem({ tipo: '', texto: '' });

    const { data, error } = await supabase
      .from('empresas')
      .insert([formData])
      .select()
      .single();

    setCarregando(false);

    if (error) {
      console.error('Erro ao cadastrar empresa:', error);
      setMensagem({
        tipo: 'danger',
        texto: error.code === '23505'
          ? 'Este e-mail já está cadastrado. Clique em "Já tenho cadastro" para entrar.'
          : 'Não foi possível cadastrar a empresa. Verifique os dados e tente novamente.'
      });
      return;
    }

    autenticarEmpresa(data);
    setMensagem({ tipo: 'success', texto: 'Empresa cadastrada com sucesso! Redirecionando para o perfil...' });

    setTimeout(() => {
      navigate('/perfil-empresa');
    }, 1000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setCarregando(true);
    setMensagem({ tipo: '', texto: '' });

    const { data, error } = await supabase
      .from('empresas')
      .select('*')
      .eq('email', loginData.email.trim())
      .eq('senha', loginData.senha)
      .maybeSingle();

    setCarregando(false);

    if (error || !data) {
      setMensagem({
        tipo: 'danger',
        texto: 'E-mail ou senha inválidos. Tente novamente.'
      });
      return;
    }

    autenticarEmpresa(data);
    navigate('/perfil-empresa');
  };

  return (
    <div className="container my-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h1 className="m-0">{modoLogin ? 'Acesso da Empresa' : 'Cadastro da Empresa'}</h1>
        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={() => {
            setModoLogin(!modoLogin);
            setMensagem({ tipo: '', texto: '' });
          }}
        >
          {modoLogin ? 'Criar novo cadastro' : 'Já tenho cadastro (Entrar)'}
        </button>
      </div>

      {mensagem.texto && (
        <div className={`alert alert-${mensagem.tipo}`} role="alert">
          {mensagem.texto}
        </div>
      )}

      {modoLogin ? (
        <form onSubmit={handleLogin} className="card p-4 shadow-sm border-0">
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label fw-bold">E-mail Corporativo *</label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="contato@empresa.com"
                value={loginData.email}
                onChange={handleLoginChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">Senha *</label>
              <input
                type="password"
                name="senha"
                className="form-control"
                placeholder="Digite sua senha"
                value={loginData.senha}
                onChange={handleLoginChange}
                required
              />
            </div>
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-success" disabled={carregando}>
              {carregando ? 'Entrando...' : 'Entrar no Perfil'}
            </button>
            <Link to="/perfil-empresa" className="btn btn-outline-dark">
              Ver Meu Perfil
            </Link>
          </div>
        </form>
      ) : (
        <form onSubmit={handleCadastro} className="card p-4 shadow-sm border-0">
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label fw-bold">Nome da Empresa *</label>
              <input
                type="text"
                name="nome_fantasia"
                className="form-control"
                placeholder="Ex: Tech Soluções MA"
                value={formData.nome_fantasia}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">CNPJ</label>
              <input
                type="text"
                name="cnpj"
                className="form-control"
                placeholder="00.000.000/0001-00"
                value={formData.cnpj}
                onChange={handleChange}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">E-mail *</label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="empresa@email.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">Senha de Acesso *</label>
              <input
                type="password"
                name="senha"
                className="form-control"
                placeholder="Crie uma senha"
                value={formData.senha}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-bold">Telefone / WhatsApp</label>
              <input
                type="text"
                name="telefone"
                className="form-control"
                placeholder="(98) 99999-9999"
                value={formData.telefone}
                onChange={handleChange}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-bold">Cidade / UF</label>
              <input
                type="text"
                name="cidade"
                className="form-control"
                placeholder="Ex: Nova Olinda do Maranhão - MA"
                value={formData.cidade}
                onChange={handleChange}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-bold">Setor de Atuação</label>
              <input
                type="text"
                name="setor"
                className="form-control"
                placeholder="Ex: Comércio, Tecnologia, Serviços"
                value={formData.setor}
                onChange={handleChange}
              />
            </div>
            <div className="col-12">
              <label className="form-label fw-bold">Descrição da empresa</label>
              <textarea
                name="descricao"
                className="form-control"
                rows="4"
                placeholder="Conte brevemente sobre a empresa e sua atuação..."
                value={formData.descricao}
                onChange={handleChange}
              ></textarea>
            </div>
          </div>

          {/* Botões lado a lado */}
          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-success" disabled={carregando}>
              {carregando ? 'Cadastrando...' : 'Cadastrar Empresa'}
            </button>
            <Link to="/perfil-empresa" className="btn btn-outline-dark">
              Ver Meu Perfil
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}