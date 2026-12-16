import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import vagasData from '../vagas.json';
import { supabase } from '../supabaseClient';

const CIDADES_PRIORITARIAS = [
  'nova olinda do maranhão',
  'santa luzia do paruá',
  'zé doca',
  'centro do guilherme',
  'araguanã',
  'presidente médici',
  'governador nunes freire',
  'maranhãozinho'
];

function ordenarPorCidadePrioritaria(lista) {
  return [...lista].sort((a, b) => {
    const localA = (a.local || '').toLowerCase();
    const localB = (b.local || '').toLowerCase();

    const idxA = CIDADES_PRIORITARIAS.findIndex((c) => localA.includes(c));
    const idxB = CIDADES_PRIORITARIAS.findIndex((c) => localB.includes(c));

    const prioA = idxA === -1 ? 999 : idxA;
    const prioB = idxB === -1 ? 999 : idxB;

    return prioA - prioB;
  });
}

export default function Vagas() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [vagas, setVagas] = useState(() => ordenarPorCidadePrioritaria(vagasData));
  const [carregando, setCarregando] = useState(true);
  const [vagaSelecionada, setVagaSelecionada] = useState(null);
  const [candidaturaEnviada, setCandidaturaEnviada] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState('');

  // Estados dos filtros de pesquisa
  const [busca, setBusca] = useState(searchParams.get('q') || '');
  const [filtroLocal, setFiltroLocal] = useState('');
  const [filtroModalidade, setFiltroModalidade] = useState('');

  // Estado do formulário de candidatura
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    experiencia: '',
    escolaridade: 'Ensino Médio Completo',
    curriculoLink: ''
  });

  // Sincroniza o filtro quando o usuário pesquisa pela barra superior (App.jsx)
  useEffect(() => {
    const q = searchParams.get('q') || '';
    setBusca(q);
  }, [searchParams]);

  // Busca vagas no Supabase (mais recentes primeiro) e ordena por prioridade regional
  useEffect(() => {
    async function carregarVagas() {
      try {
        const { data, error } = await supabase
          .from('vagas')
          .select('*')
          .order('id', { ascending: false });

        if (!error && data && data.length > 0) {
          setVagas(ordenarPorCidadePrioritaria(data));
        }
      } catch (err) {
        console.error('Erro ao buscar vagas no Supabase:', err);
      } finally {
        setCarregando(false);
      }
    }

    carregarVagas();
  }, []);

  // Filtragem combinada (texto + local + modalidade)
  const vagasFiltradas = vagas.filter((vaga) => {
    const termo = busca.toLowerCase().trim();
    const bateTexto =
      !termo ||
      (vaga.titulo || '').toLowerCase().includes(termo) ||
      (vaga.empresa || '').toLowerCase().includes(termo) ||
      (vaga.requisitos || '').toLowerCase().includes(termo) ||
      (vaga.local || '').toLowerCase().includes(termo);

    const localTermo = filtroLocal.toLowerCase().trim();
    const bateLocal =
      !localTermo ||
      (vaga.local || '').toLowerCase().includes(localTermo);

    const bateModalidade =
      !filtroModalidade ||
      (vaga.modalidade || '').toLowerCase().includes(filtroModalidade.toLowerCase());

    return bateTexto && bateLocal && bateModalidade;
  });

  const limparFiltros = () => {
    setBusca('');
    setFiltroLocal('');
    setFiltroModalidade('');
    setSearchParams({});
  };

  const handleOpenModal = (vaga) => {
    setVagaSelecionada(vaga);
    setCandidaturaEnviada(false);
    setErroEnvio('');

    // Se o candidato estiver logado, já preenche os dados dele automaticamente
    const salvo = localStorage.getItem('candidatoLogado');
    if (salvo) {
      try {
        const cand = JSON.parse(salvo);
        setFormData({
          nome: cand.nome || '',
          email: cand.email || '',
          telefone: cand.telefone || '',
          experiencia: cand.experiencia || '',
          escolaridade: cand.escolaridade || 'Ensino Médio Completo',
          curriculoLink: cand.curriculo_link || ''
        });
      } catch {
        // Ignora erro de parse e mantém campos vazios
      }
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vagaSelecionada) return;

    setEnviando(true);
    setErroEnvio('');

    let candidatoId = null;
    const salvo = localStorage.getItem('candidatoLogado');
    if (salvo) {
      try {
        candidatoId = JSON.parse(salvo)?.id || null;
      } catch {
        candidatoId = null;
      }
    }

    const { error } = await supabase.from('candidaturas').insert([
      {
        vaga_id: vagaSelecionada.id,
        candidato_id: candidatoId,
        nome: formData.nome,
        email: formData.email,
        telefone: formData.telefone,
        escolaridade: formData.escolaridade,
        experiencia: formData.experiencia,
        curriculo_link: formData.curriculoLink,
        status: 'Enviada'
      }
    ]);

    setEnviando(false);

    if (error) {
      console.error('Erro ao salvar candidatura:', error);
      setErroEnvio('Não foi possível enviar sua candidatura. Tente novamente.');
      return;
    }

    setCandidaturaEnviada(true);
    setFormData({
      nome: '',
      email: '',
      telefone: '',
      experiencia: '',
      escolaridade: 'Ensino Médio Completo',
      curriculoLink: ''
    });
  };

  return (
    <div className="container my-5">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <h2 className="m-0">Todas as Vagas Disponíveis</h2>
        <span className="text-muted">
          {vagasFiltradas.length} {vagasFiltradas.length === 1 ? 'vaga encontrada' : 'vagas encontradas'}
        </span>
      </div>

      {/* Painel de Filtros de Pesquisa */}
      <div className="card shadow-sm border-0 p-3 mb-4 bg-light">
        <div className="row g-2 align-items-end">
          <div className="col-md-5">
            <label className="form-label fw-bold small mb-1">Cargo, Empresa ou Palavra-chave</label>
            <input
              type="text"
              className="form-control"
              placeholder="Ex: Auxiliar, Vendedor, Técnico..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label fw-bold small mb-1">Cidade / Local</label>
            <input
              type="text"
              className="form-control"
              placeholder="Ex: Nova Olinda, Santa Luzia, Zé Doca..."
              value={filtroLocal}
              onChange={(e) => setFiltroLocal(e.target.value)}
            />
          </div>

          <div className="col-md-2">
            <label className="form-label fw-bold small mb-1">Modalidade</label>
            <select
              className="form-select"
              value={filtroModalidade}
              onChange={(e) => setFiltroModalidade(e.target.value)}
            >
              <option value="">Todas</option>
              <option value="Presencial">Presencial</option>
              <option value="Híbrido">Híbrido</option>
              <option value="Remoto">Remoto</option>
            </select>
          </div>

          <div className="col-md-2 d-grid">
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={limparFiltros}
            >
              Limpar Filtros
            </button>
          </div>
        </div>
      </div>

      {carregando ? (
        <p className="text-muted">Carregando vagas...</p>
      ) : vagasFiltradas.length === 0 ? (
        <div className="alert alert-warning text-center">
          Nenhuma vaga encontrada para os filtros informados.{' '}
          <button
            type="button"
            className="btn btn-link p-0 align-baseline"
            onClick={limparFiltros}
          >
            Mostrar todas as vagas
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {vagasFiltradas.map((vaga) => (
            <div key={vaga.id} className="col-lg-6">
              <div className="card h-100 shadow-sm border-0">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h4 className="card-title text-primary fw-bold m-0">{vaga.titulo}</h4>
                    <span className={`badge ${vaga.badgeColor || vaga.badge_color || 'bg-success'}`}>
                      {vaga.compatibilidade}
                    </span>
                  </div>

                  <h6 className="text-muted mb-3">
                    {vaga.empresa} • <strong className="text-success">{vaga.preco}</strong>
                  </h6>

                  <ul className="list-group list-group-flush mb-3 grow">
                    <li className="list-group-item ps-0">
                      <strong>📍 Local:</strong> {vaga.local}
                    </li>
                    <li className="list-group-item ps-0">
                      <strong>💼 Modalidade:</strong> {vaga.modalidade}
                    </li>
                    <li className="list-group-item ps-0">
                      <strong>📋 Requisitos:</strong> {vaga.requisitos}
                    </li>
                    <li className="list-group-item ps-0">
                      <strong>🎁 Benefícios:</strong> {vaga.beneficios}
                    </li>
                  </ul>

                  <button
                    className="btn btn-primary w-100 mt-auto"
                    data-bs-toggle="modal"
                    data-bs-target="#modalCandidatura"
                    onClick={() => handleOpenModal(vaga)}
                  >
                    Candidatar-se a esta vaga
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal do Formulário de Candidatura */}
      <div className="modal fade" id="modalCandidatura" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content">
            <div className="modal-header bg-primary text-white">
              <h5 className="modal-title">
                {vagaSelecionada ? `Candidatura: ${vagaSelecionada.titulo}` : 'Formulário de Candidatura'}
              </h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>

            <div className="modal-body">
              {candidaturaEnviada ? (
                <div className="alert alert-success text-center my-3" role="alert">
                  <i className="bi bi-check-circle-fill fs-2 d-block mb-2"></i>
                  <h5>Candidatura enviada com sucesso!</h5>
                  <p className="mb-0">A empresa <strong>{vagaSelecionada?.empresa}</strong> entrará em contato com você.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  {erroEnvio && (
                    <div className="alert alert-danger" role="alert">
                      {erroEnvio}
                    </div>
                  )}

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-bold">Nome Completo *</label>
                      <input
                        type="text"
                        className="form-control"
                        name="nome"
                        value={formData.nome}
                        onChange={handleChange}
                        required
                        placeholder="Ex: João da Silva"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-bold">E-mail *</label>
                      <input
                        type="email"
                        className="form-control"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="nome@email.com"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-bold">Telefone / WhatsApp *</label>
                      <input
                        type="tel"
                        className="form-control"
                        name="telefone"
                        value={formData.telefone}
                        onChange={handleChange}
                        required
                        placeholder="(99) 99999-9999"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-bold">Grau de Escolaridade</label>
                      <select
                        className="form-select"
                        name="escolaridade"
                        value={formData.escolaridade}
                        onChange={handleChange}
                      >
                        <option value="Ensino Fundamental">Ensino Fundamental</option>
                        <option value="Ensino Médio Completo">Ensino Médio Completo</option>
                        <option value="Técnico em Andamento / Completo">Técnico em Andamento / Completo</option>
                        <option value="Ensino Superior Cursando">Ensino Superior Cursando</option>
                        <option value="Ensino Superior Completo">Ensino Superior Completo</option>
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-bold">Resumo da sua Experiência Profissional</label>
                      <textarea
                        className="form-control"
                        rows="3"
                        name="experiencia"
                        value={formData.experiencia}
                        onChange={handleChange}
                        placeholder="Descreva brevemente onde você trabalhou e suas principais habilidades..."
                      ></textarea>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-bold">Link do Currículo (Drive/LinkedIn) ou Portfólio</label>
                      <input
                        type="url"
                        className="form-control"
                        name="curriculoLink"
                        value={formData.curriculoLink}
                        onChange={handleChange}
                        placeholder="https://drive.google.com/meu-curriculo.pdf"
                      />
                    </div>
                  </div>

                  <div className="mt-4 text-end">
                    <button type="button" className="btn btn-secondary me-2" data-bs-dismiss="modal">
                      Cancelar
                    </button>
                    <button type="submit" className="btn btn-success" disabled={enviando}>
                      {enviando ? 'Enviando...' : 'Enviar Candidatura'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}