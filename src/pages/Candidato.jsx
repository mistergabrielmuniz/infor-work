import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

export default function Candidato() {
  // 'login', 'register' ou 'forgot'
  const [screen, setScreen] = useState('login');

  // Usuário logado e dados do painel
  const [candidatoLogado, setCandidatoLogado] = useState(null);
  const [ofertasRecebidas, setOfertasRecebidas] = useState([]);
  const [minhasCandidaturas, setMinhasCandidaturas] = useState([]);
  const [carregandoPainel, setCarregandoPainel] = useState(false);

  // Estados do perfil do usuário
  const [perfilForm, setPerfilForm] = useState({
    nome: '',
    telefone: '',
    cidade: '',
    escolaridade: 'Ensino Médio Completo',
    cargo_desejado: '',
    experiencia: '',
    curriculo_link: ''
  });
  const [salvandoPerfil, setSalvandoPerfil] = useState(false);
  const [avisoPerfil, setAvisoPerfil] = useState('');

  // Estados do Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginSenha, setLoginSenha] = useState('');
  const [enviandoLogin, setEnviandoLogin] = useState(false);

  // Estados do Cadastro
  const [nomeCadastro, setNomeCadastro] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [cpf, setCpf] = useState('');
  const [idioma, setIdioma] = useState('Português (Brasil)');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [enviandoCadastro, setEnviandoCadastro] = useState(false);

  // Estados da Recuperação de Senha
  const [forgotCpf, setForgotCpf] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');

  // Ocultar/Exibir senha
  const [showPassword, setShowPassword] = useState(false);

  const applyCpfMask = (value) => {
    let raw = value.replace(/\D/g, '');
    if (raw.length > 11) raw = raw.slice(0, 11);
    return raw
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  };

  async function carregarDadosCandidato(usuario) {
    if (!usuario) return;
    setCarregandoPainel(true);

    setPerfilForm({
      nome: usuario.nome || '',
      telefone: usuario.telefone || '',
      cidade: usuario.cidade || '',
      escolaridade: usuario.escolaridade || 'Ensino Médio Completo',
      cargo_desejado: usuario.cargo_desejado || '',
      experiencia: usuario.experiencia || '',
      curriculo_link: usuario.curriculo_link || ''
    });

    const { data: ofertasData } = await supabase
      .from('ofertas_empresas')
      .select('*')
      .eq('candidato_id', usuario.id)
      .order('id', { ascending: false });

    setOfertasRecebidas(ofertasData || []);

    const { data: candData } = await supabase
      .from('candidaturas')
      .select('*')
      .eq('email', usuario.email)
      .order('id', { ascending: false });

    setMinhasCandidaturas(candData || []);
    setCarregandoPainel(false);
  }

  useEffect(() => {
    const salvo = localStorage.getItem('candidatoLogado');
    if (salvo) {
      try {
        const parsed = JSON.parse(salvo);
        setCandidatoLogado(parsed);
        carregarDadosCandidato(parsed);
      } catch {
        setCandidatoLogado(null);
      }
    }
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setEnviandoLogin(true);

    const { data, error } = await supabase
      .from('candidatos')
      .select('*')
      .eq('email', loginEmail.trim())
      .eq('senha', loginSenha)
      .maybeSingle();

    setEnviandoLogin(false);

    if (error || !data) {
      alert('E-mail ou senha inválidos. Verifique seus dados ou crie uma conta.');
      return;
    }

    localStorage.setItem('candidatoLogado', JSON.stringify(data));
    setCandidatoLogado(data);
    carregarDadosCandidato(data);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();

    if (!acceptedTerms) {
      alert('Você precisa aceitar os termos de uso para se cadastrar.');
      return;
    }

    setEnviandoCadastro(true);

    const nomeFinal =
      nomeCadastro.trim() || email.split('@')[0] || 'Candidato';

    const { data, error } = await supabase
      .from('candidatos')
      .insert([
        {
          nome: nomeFinal,
          email: email.trim(),
          senha,
          escolaridade: 'Ensino Médio Completo',
          experiencia: `CPF: ${cpf} • Idioma: ${idioma}`
        }
      ])
      .select()
      .single();

    setEnviandoCadastro(false);

    if (error) {
      console.error('Erro ao criar conta:', error);
      alert(
        error.code === '23505'
          ? 'Este e-mail já está cadastrado. Faça login.'
          : 'Erro ao criar conta no banco de dados.'
      );
      return;
    }

    alert('Conta criada com sucesso no banco de dados!');
    localStorage.setItem('candidatoLogado', JSON.stringify(data));
    setCandidatoLogado(data);
    carregarDadosCandidato(data);
  };

  const handleSalvarPerfil = async (e) => {
    e.preventDefault();
    if (!candidatoLogado) return;

    setSalvandoPerfil(true);
    setAvisoPerfil('');

    const { data, error } = await supabase
      .from('candidatos')
      .update(perfilForm)
      .eq('id', candidatoLogado.id)
      .select()
      .single();

    setSalvandoPerfil(false);

    if (error) {
      console.error('Erro ao atualizar perfil:', error);
      setAvisoPerfil('Erro ao salvar alterações do perfil.');
      return;
    }

    localStorage.setItem('candidatoLogado', JSON.stringify(data));
    setCandidatoLogado(data);
    setAvisoPerfil('Perfil atualizado com sucesso!');
  };

  const handleResponderOferta = async (ofertaId, novoStatus) => {
    const { error } = await supabase
      .from('ofertas_empresas')
      .update({ status: novoStatus })
      .eq('id', ofertaId);

    if (!error && candidatoLogado) {
      carregarDadosCandidato(candidatoLogado);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('candidatoLogado');
    setCandidatoLogado(null);
    setOfertasRecebidas([]);
    setMinhasCandidaturas([]);
    setScreen('login');
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!forgotCpf && !forgotEmail) {
      alert('Informe o CPF ou o E-mail para continuar.');
      return;
    }
    alert('Instruções enviadas para o seu e-mail cadastrado!');
    setScreen('login');
  };

  // PAINEL DO CANDIDATO QUANDO ESTÁ LOGADO
  if (candidatoLogado) {
    return (
      <div className="container my-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
          <div>
            <h2 className="m-0">Olá, {candidatoLogado.nome}</h2>
            <p className="text-muted m-0">{candidatoLogado.email}</p>
          </div>
          <button
            type="button"
            className="btn btn-outline-danger"
            onClick={handleLogout}
          >
            Sair da conta
          </button>
        </div>

        {/* Ofertas Recebidas das Empresas */}
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <h5 className="card-title mb-3">
              Ofertas Recebidas das Empresas ({ofertasRecebidas.length})
            </h5>

            {carregandoPainel ? (
              <p className="text-muted">Carregando ofertas...</p>
            ) : ofertasRecebidas.length === 0 ? (
              <p className="text-muted mb-0">
                Você ainda não recebeu nenhuma oferta direta de empresa. Mantenha seu perfil preenchido!
              </p>
            ) : (
              <div className="row g-3">
                {ofertasRecebidas.map((oferta) => (
                  <div className="col-md-6" key={oferta.id}>
                    <div className="border rounded p-3 h-100 d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                          <h6 className="fw-bold text-primary m-0">
                            {oferta.titulo_oferta}
                          </h6>
                          <span className="badge bg-info text-dark">
                            {oferta.status || 'Pendente'}
                          </span>
                        </div>
                        {oferta.salario_proposto && (
                          <p className="text-success fw-bold mb-2">
                            Salário proposto: {oferta.salario_proposto}
                          </p>
                        )}
                        <p className="text-muted mb-3">{oferta.mensagem}</p>
                      </div>

                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-success"
                          onClick={() => handleResponderOferta(oferta.id, 'Aceita')}
                        >
                          Aceitar Oferta
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => handleResponderOferta(oferta.id, 'Recusada')}
                        >
                          Recusar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Meu Perfil Profissional */}
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <h5 className="card-title mb-3">Meu Perfil Profissional</h5>
            {avisoPerfil && (
              <div className="alert alert-success">{avisoPerfil}</div>
            )}
            <form onSubmit={handleSalvarPerfil}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-bold">Nome Completo</label>
                  <input
                    type="text"
                    className="form-control"
                    value={perfilForm.nome}
                    onChange={(e) =>
                      setPerfilForm({ ...perfilForm, nome: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">Cargo Desejado</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ex: Auxiliar Administrativo, Vendedor"
                    value={perfilForm.cargo_desejado}
                    onChange={(e) =>
                      setPerfilForm({ ...perfilForm, cargo_desejado: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-bold">Telefone / WhatsApp</label>
                  <input
                    type="text"
                    className="form-control"
                    value={perfilForm.telefone}
                    onChange={(e) =>
                      setPerfilForm({ ...perfilForm, telefone: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-bold">Cidade / UF</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ex: São Luís - MA"
                    value={perfilForm.cidade}
                    onChange={(e) =>
                      setPerfilForm({ ...perfilForm, cidade: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-bold">Escolaridade</label>
                  <input
                    type="text"
                    className="form-control"
                    value={perfilForm.escolaridade}
                    onChange={(e) =>
                      setPerfilForm({ ...perfilForm, escolaridade: e.target.value })
                    }
                  />
                </div>
                <div className="col-12">
                  <label className="form-label fw-bold">Resumo Profissional</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={perfilForm.experiencia}
                    onChange={(e) =>
                      setPerfilForm({ ...perfilForm, experiencia: e.target.value })
                    }
                  ></textarea>
                </div>
                <div className="col-12">
                  <label className="form-label fw-bold">Link do Currículo / Portfólio</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://..."
                    value={perfilForm.curriculo_link}
                    onChange={(e) =>
                      setPerfilForm({ ...perfilForm, curriculo_link: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="mt-3 text-end">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={salvandoPerfil}
                >
                  {salvandoPerfil ? 'Salvando...' : 'Salvar Perfil'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Minhas Candidaturas */}
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <h5 className="card-title mb-3">
              Minhas Candidaturas Enviadas ({minhasCandidaturas.length})
            </h5>
            {minhasCandidaturas.length === 0 ? (
              <p className="text-muted mb-0">
                Nenhuma candidatura registrada para este e-mail ainda.
              </p>
            ) : (
              <ul className="list-group list-group-flush">
                {minhasCandidaturas.map((c) => (
                  <li
                    key={c.id}
                    className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    <span>Vaga #{c.vaga_id} — {c.escolaridade || 'Candidatura'}</span>
                    <span className="badge bg-success">{c.status || 'Enviada'}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 p-5 font-sans">
      <div className="w-full max-w-500px bg-white rounded-2xl shadow-[0_10px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)] p-8 border border-slate-200">
        
        {/* TELA DE RECUPERAÇÃO DE SENHA */}
        {screen === 'forgot' && (
          <div>
            <h1 className="text-2xl font-light text-slate-700 mb-4">
              Recuperação de senha e usuário
            </h1>
            
            <p className="text-xs text-slate-600 mb-6 leading-relaxed">
              Informe os dados abaixo e receba em seu <strong>e-mail cadastrado</strong> instruções para recuperar seu acesso.
            </p>

            <div className="bg-slate-100 p-3.5 rounded-sm text-sm text-slate-700 font-normal mb-6">
              Esqueci meu usuário ou senha
            </div>

            <form onSubmit={handleForgotSubmit} className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <label className="w-32 text-xs text-slate-600 text-right">
                  Documento (CPF)
                </label>
                <input
                  type="text"
                  value={forgotCpf}
                  onChange={(e) => setForgotCpf(applyCpfMask(e.target.value))}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="text-center pl-24">
                <button 
                  type="button" 
                  onClick={() => alert('Opção de estrangeiro selecionada.')} 
                  className="text-[11px] text-blue-600 font-semibold hover:underline bg-transparent border-none p-0 cursor-pointer"
                >
                  SOU ESTRANGEIRO
                </button>
              </div>

              <div className="flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-xs text-slate-400 font-medium">OU</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <div className="flex items-center gap-4">
                <label className="w-32 text-xs text-slate-600 text-right">
                  E-mail
                </label>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="h-px bg-slate-200 my-2" />

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => setScreen('login')}
                  className="text-xs text-slate-500 hover:text-slate-800 underline bg-transparent border-none cursor-pointer"
                >
                  Voltar ao login
                </button>

                <button
                  type="submit"
                  className="bg-[#388ba6] hover:bg-[#2c6e83] text-white font-semibold px-5 py-2 rounded text-xs flex items-center gap-1 transition cursor-pointer"
                >
                  <span>›</span> CONTINUAR
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TELA DE CADASTRO */}
        {screen === 'register' && (
          <div>
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-slate-900 mb-1">Criar conta</h1>
            </div>

            <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Nome Completo</label>
                <input
                  type="text"
                  value={nomeCadastro}
                  onChange={(e) => setNomeCadastro(e.target.value)}
                  placeholder="Seu nome completo"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">E-mail</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Senha</label>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    minLength={7}
                    maxLength={20}
                    required
                    className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                <span className="text-[11px] text-slate-400">
                  De 7 a 20 caracteres (números e letras)
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">CPF</label>
                <input
                  type="text"
                  value={cpf}
                  onChange={(e) => setCpf(applyCpfMask(e.target.value))}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Idioma do currículo</label>
                <select
                  value={idioma}
                  onChange={(e) => setIdioma(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Português (Brasil)">Português (Brasil)</option>
                  <option value="Inglês">Inglês</option>
                  <option value="Espanhol">Espanhol</option>
                </select>
              </div>

              <div className="flex items-start gap-2 pt-1">
                <input
                  type="checkbox"
                  id="terms"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 cursor-pointer"
                />
                <label htmlFor="terms" className="text-xs text-slate-600 leading-tight cursor-pointer">
                  Li e aceito os <a href="#termos" className="text-emerald-700 hover:underline">termos de uso</a> e as <a href="#privacidade" className="text-emerald-700 hover:underline">políticas de privacidade</a>
                </label>
              </div>

              <button
                type="submit"
                disabled={enviandoCadastro}
                className="w-full bg-[#475569] hover:bg-[#334155] text-white font-medium py-2.5 rounded-md text-sm mt-2 transition cursor-pointer"
              >
                {enviandoCadastro ? 'Criando conta...' : 'Criar conta'}
              </button>

              <div className="flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-[11px] text-slate-400 font-semibold">OU</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <button
                type="button"
                onClick={() => setScreen('login')}
                className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium py-2.5 rounded-md text-sm transition cursor-pointer"
              >
                Já tenho conta
              </button>
            </form>
          </div>
        )}

        {/* TELA DE LOGIN */}
        {screen === 'login' && (
          <div>
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-slate-900 mb-2">
                Entre na sua conta
              </h1>
              <p className="text-sm text-slate-500 m-0">
                Acesse o <strong className="text-blue-600">Infor Work</strong> para ver as melhores vagas.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-600 tracking-wider">
                  E-MAIL OU USUÁRIO
                </label>
                <input
                  type="text"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                  className="w-full px-3.5 py-3 rounded-lg border border-slate-300 text-sm bg-slate-50 outline-none focus:bg-white focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-bold text-slate-600 tracking-wider">
                    SENHA
                  </label>
                  <button
                    type="button"
                    onClick={() => setScreen('forgot')}
                    className="text-xs text-blue-600 hover:underline font-medium bg-transparent border-none p-0 cursor-pointer"
                  >
                    Esqueceu a senha?
                  </button>
                </div>
                
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginSenha}
                    onChange={(e) => setLoginSenha(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full px-3.5 py-3 pr-10 rounded-lg border border-slate-300 text-sm bg-slate-50 outline-none focus:bg-white focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 text-base p-0 border-none bg-transparent cursor-pointer"
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={enviandoLogin}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg text-sm mt-2 transition cursor-pointer"
              >
                {enviandoLogin ? 'Entrando...' : 'Entrar no Sistema'}
              </button>

              <div className="flex items-center gap-3 my-2">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-[11px] text-slate-400 font-semibold">OU</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <button
                type="button"
                onClick={() => setScreen('register')}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-lg border border-slate-300 text-sm transition cursor-pointer"
              >
                Criar conta gratuitamente
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}