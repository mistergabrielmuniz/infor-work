import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useAuth } from '../context/AuthContext';

export default function PerfilEmpresa() {
  const navigate = useNavigate();
  const { empresa, sairEmpresa } = useAuth();

  const [minhasVagas, setMinhasVagas] = useState([]);
  const [candidaturas, setCandidaturas] = useState([]);
  const [candidatosCadastrados, setCandidatosCadastrados] = useState([]);
  const [carregando, setCarregando] = useState(true);

  // Formulário de nova vaga
  const [mostrarFormVaga, setMostrarFormVaga] = useState(false);
  const [salvandoVaga, setSalvandoVaga] = useState(false);
  const [novaVaga, setNovaVaga] = useState({
    titulo: '',
    preco: '',
    local: '',
    modalidade: 'Presencial',
    requisitos: '',
    beneficios: '',
    compatibilidade: 'Nova Vaga',
    badge_color: 'bg-success'
  });

  // Envio de oferta para candidato
  const [candidatoAlvo, setCandidatoAlvo] = useState(null);
  const [enviandoOferta, setEnviandoOferta] = useState(false);
  const [ofertaForm, setOfertaForm] = useState({
    titulo_oferta: '',
    salario_proposto: '',
    mensagem: ''
  });

  const [aviso, setAviso] = useState({ tipo: '', texto: '' });

  async function carregarDadosEmpresa(empresaAtual) {
    setCarregando(true);

    const { data: vagasData } = await supabase
      .from('vagas')
      .select('*')
      .order('id', { ascending: false });

    const listaVagas = empresaAtual
      ? (vagasData || []).filter(
          (v) =>
            Number(v.empresa_id) === Number(empresaAtual.id) ||
            (!v.empresa_id &&
              (v.empresa || '').toLowerCase() ===
                (empresaAtual.nome_fantasia || '').toLowerCase())
        )
      : vagasData || [];

    setMinhasVagas(listaVagas);

    const { data: candData } = await supabase
      .from('candidaturas')
      .select('*')
      .order('id', { ascending: false });

    const idsMinhasVagas = new Set(listaVagas.map((v) => Number(v.id)));
    const candidaturasFiltradas = empresaAtual
      ? (candData || []).filter((c) => idsMinhasVagas.has(Number(c.vaga_id)))
      : candData || [];

    setCandidaturas(candidaturasFiltradas);

    const { data: usuariosData } = await supabase
      .from('candidatos')
      .select('id, nome, email, telefone, cidade, escolaridade, cargo_desejado, experiencia, curriculo_link')
      .order('id', { ascending: false });

    setCandidatosCadastrados(usuariosData || []);
    setCarregando(false);
  }

  useEffect(() => {
    carregarDadosEmpresa(empresa);
  }, [empresa]);

  const handleVagaChange = (e) => {
    setNovaVaga({ ...novaVaga, [e.target.name]: e.target.value });
  };

  const handleCriarVaga = async (e) => {
    e.preventDefault();
    setSalvandoVaga(true);
    setAviso({ tipo: '', texto: '' });

    const payload = {
      ...novaVaga,
      empresa: empresa?.nome_fantasia || 'Empresa Parceira',
      empresa_id: empresa?.id || null
    };

    const { error } = await supabase.from('vagas').insert([payload]);

    setSalvandoVaga(false);

    if (error) {
      console.error('Erro ao cadastrar vaga:', error);
      setAviso({ tipo: 'danger', texto: 'Erro ao cadastrar vaga. Verifique os campos.' });
      return;
    }

    setAviso({ tipo: 'success', texto: 'Nova vaga publicada com sucesso!' });
    setNovaVaga({
      titulo: '',
      preco: '',
      local: '',
      modalidade: 'Presencial',
      requisitos: '',
      beneficios: '',
      compatibilidade: 'Nova Vaga',
      badge_color: 'bg-success'
    });
    setMostrarFormVaga(false);
    carregarDadosEmpresa(empresa);
  };

  const handleExcluirVaga = async (id) => {
    const { error } = await supabase.from('vagas').delete().eq('id', id);
    if (!error) {
      setAviso({ tipo: 'info', texto: 'Vaga removida.' });
      carregarDadosEmpresa(empresa);
    }
  };

  const handleEnviarOferta = async (e) => {
    e.preventDefault();
    if (!candidatoAlvo) return;

    setEnviandoOferta(true);
    setAviso({ tipo: '', texto: '' });

    const { error } = await supabase.from('ofertas_empresas').insert([
      {
        empresa_id: empresa?.id || null,
        candidato_id: candidatoAlvo.id,
        titulo_oferta: ofertaForm.titulo_oferta,
        salario_proposto: ofertaForm.salario_proposto,
        mensagem: ofertaForm.mensagem,
        status: 'Pendente'
      }
    ]);

    setEnviandoOferta(false);

    if (error) {
      console.error('Erro ao enviar oferta:', error);
      setAviso({ tipo: 'danger', texto: 'Não foi possível enviar a oferta ao candidato.' });
      return;
    }

    setAviso({
      tipo: 'success',
      texto: `Oferta enviada para ${candidatoAlvo.nome}!`
    });
    setCandidatoAlvo(null);
    setOfertaForm({ titulo_oferta: '', salario_proposto: '', mensagem: '' });
  };

  const handleSairEmpresa = async () => {
    await sairEmpresa();
    navigate('/empresa');
  };

  const mapaVagas = Object.fromEntries(minhasVagas.map((v) => [Number(v.id), v.titulo]));

  return (
    <div className="container my-5">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h2 className="m-0">
            {empresa ? `Perfil — ${empresa.nome_fantasia}` : 'Perfil da Empresa'}
          </h2>
          <p className="text-muted m-0">
            {empresa
              ? `${empresa.cidade || 'Maranhão'} • ${empresa.setor || 'Setor Geral'}`
              : 'Gerencie suas vagas, visualize os currículos recebidos e envie ofertas.'}
          </p>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          {!empresa ? (
            <Link to="/empresa" className="btn btn-outline-primary">
              Cadastrar / Entrar como Empresa
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={handleSairEmpresa}
            >
              Sair
            </button>
          )}
          <button
            type="button"
            className="btn btn-success"
            onClick={() => setMostrarFormVaga(!mostrarFormVaga)}
          >
            {mostrarFormVaga ? 'Fechar Formulário' : 'Cadastrar Nova Vaga'}
          </button>
        </div>
      </div>

      {aviso.texto && (
        <div className={`alert alert-${aviso.tipo}`} role="alert">
          {aviso.texto}
        </div>
      )}

      {/* Formulário de Nova Vaga */}
      {mostrarFormVaga && (
        <form onSubmit={handleCriarVaga} className="card p-4 shadow-sm border-0 mb-4">
          <h5 className="mb-3">Publicar Nova Vaga</h5>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-bold">Cargo / Título da Vaga *</label>
              <input
                type="text"
                name="titulo"
                className="form-control"
                placeholder="Ex: Auxiliar Administrativo"
                value={novaVaga.titulo}
                onChange={handleVagaChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">Salário / Remuneração *</label>
              <input
                type="text"
                name="preco"
                className="form-control"
                placeholder="Ex: R$ 1.800,00"
                value={novaVaga.preco}
                onChange={handleVagaChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">Local (Cidade - UF) *</label>
              <input
                type="text"
                name="local"
                className="form-control"
                placeholder="Ex: Nova Olinda do Maranhão - MA"
                value={novaVaga.local}
                onChange={handleVagaChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">Modalidade *</label>
              <select
                name="modalidade"
                className="form-select"
                value={novaVaga.modalidade}
                onChange={handleVagaChange}
              >
                <option value="Presencial">Presencial</option>
                <option value="Híbrido">Híbrido</option>
                <option value="Remoto">Remoto</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">Requisitos</label>
              <input
                type="text"
                name="requisitos"
                className="form-control"
                placeholder="Ex: Ensino Médio, Pacote Office"
                value={novaVaga.requisitos}
                onChange={handleVagaChange}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">Benefícios</label>
              <input
                type="text"
                name="beneficios"
                className="form-control"
                placeholder="Ex: Vale-transporte, Vale-alimentação"
                value={novaVaga.beneficios}
                onChange={handleVagaChange}
              />
            </div>
          </div>

          <div className="mt-3 text-end">
            <button type="submit" className="btn btn-primary" disabled={salvandoVaga}>
              {salvandoVaga ? 'Publicando...' : 'Publicar Vaga'}
            </button>
          </div>
        </form>
      )}

      {/* Minhas Vagas Publicadas */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">Minhas Vagas Publicadas ({minhasVagas.length})</h5>
          {carregando ? (
            <p className="text-muted">Carregando vagas...</p>
          ) : minhasVagas.length === 0 ? (
            <p className="card-text text-muted mb-0">
              Você ainda não possui nenhuma vaga ativa cadastrada.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Cargo</th>
                    <th>Local</th>
                    <th>Modalidade</th>
                    <th>Salário</th>
                    <th className="text-end">Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {minhasVagas.map((v) => (
                    <tr key={v.id}>
                      <td className="fw-semibold">{v.titulo}</td>
                      <td>{v.local}</td>
                      <td>{v.modalidade}</td>
                      <td className="text-success fw-bold">{v.preco}</td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleExcluirVaga(v.id)}
                        >
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Currículos Recebidos (Candidaturas) */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">Currículos Recebidos ({candidaturas.length})</h5>
          {candidaturas.length === 0 ? (
            <p className="text-muted mb-0">Nenhuma candidatura recebida até o momento.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Candidato</th>
                    <th>Vaga</th>
                    <th>Contato</th>
                    <th>Escolaridade</th>
                    <th>Experiência</th>
                    <th>Currículo</th>
                  </tr>
                </thead>
                <tbody>
                  {candidaturas.map((c) => (
                    <tr key={c.id}>
                      <td className="fw-bold">{c.nome}</td>
                      <td>{mapaVagas[Number(c.vaga_id)] || `Vaga #${c.vaga_id}`}</td>
                      <td>
                        <div>{c.email}</div>
                        <small className="text-muted">{c.telefone}</small>
                      </td>
                      <td>{c.escolaridade || '-'}</td>
                      <td>{c.experiencia || '-'}</td>
                      <td>
                        {c.curriculo_link ? (
                          <a href={c.curriculo_link} target="_blank" rel="noreferrer">
                            Abrir link
                          </a>
                        ) : (
                          <span className="text-muted">Não informado</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Enviar Oferta para Candidatos Cadastrados */}
      <div className="card shadow-sm border-0">
        <div className="card-body">
          <h5 className="card-title mb-3">Candidatos Cadastrados — Enviar Oferta Direta</h5>

          {candidatoAlvo && (
            <form onSubmit={handleEnviarOferta} className="border rounded p-3 mb-4 bg-light">
              <h6 className="mb-3">
                Enviando oferta para: <strong>{candidatoAlvo.nome}</strong> ({candidatoAlvo.email})
              </h6>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-bold">Título da Oferta / Cargo *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ex: Convite para entrevista — Analista Júnior"
                    value={ofertaForm.titulo_oferta}
                    onChange={(e) =>
                      setOfertaForm({ ...ofertaForm, titulo_oferta: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">Salário Proposto</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ex: R$ 2.200,00"
                    value={ofertaForm.salario_proposto}
                    onChange={(e) =>
                      setOfertaForm({ ...ofertaForm, salario_proposto: e.target.value })
                    }
                  />
                </div>
                <div className="col-12">
                  <label className="form-label fw-bold">Mensagem / Detalhes da Oferta *</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    placeholder="Descreva a proposta ou convite para o candidato..."
                    value={ofertaForm.mensagem}
                    onChange={(e) =>
                      setOfertaForm({ ...ofertaForm, mensagem: e.target.value })
                    }
                    required
                  ></textarea>
                </div>
              </div>
              <div className="mt-3 text-end">
                <button
                  type="button"
                  className="btn btn-secondary me-2"
                  onClick={() => setCandidatoAlvo(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-success" disabled={enviandoOferta}>
                  {enviandoOferta ? 'Enviando...' : 'Enviar Oferta'}
                </button>
              </div>
            </form>
          )}

          {candidatosCadastrados.length === 0 ? (
            <p className="text-muted mb-0">Nenhum candidato cadastrado ainda.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Cargo Desejado</th>
                    <th>Cidade</th>
                    <th>Escolaridade</th>
                    <th className="text-end">Oferta</th>
                  </tr>
                </thead>
                <tbody>
                  {candidatosCadastrados.map((cand) => (
                    <tr key={cand.id}>
                      <td className="fw-semibold">{cand.nome}</td>
                      <td>{cand.cargo_desejado || 'Não informado'}</td>
                      <td>{cand.cidade || '-'}</td>
                      <td>{cand.escolaridade || '-'}</td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => {
                            setCandidatoAlvo(cand);
                            setOfertaForm({
                              titulo_oferta: cand.cargo_desejado
                                ? `Oportunidade: ${cand.cargo_desejado}`
                                : '',
                              salario_proposto: '',
                              mensagem: ''
                            });
                          }}
                        >
                          Enviar Oferta
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}