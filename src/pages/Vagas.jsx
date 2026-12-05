import React, { useEffect, useState } from 'react';
import vagasData from '../vagas.json';
import { supabase } from '../supabaseClient';

export default function Vagas() {
  const [vagas, setVagas] = useState(vagasData);
  const [carregando, setCarregando] = useState(true);
  const [vagaSelecionada, setVagaSelecionada] = useState(null);
  const [candidaturaEnviada, setCandidaturaEnviada] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState('');

  // Estado do formulário de candidatura
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    experiencia: '',
    escolaridade: 'Ensino Médio Completo',
    curriculoLink: ''
  });

  useEffect(() => {
    async function carregarVagas() {
      try {
        const { data, error } = await supabase
          .from('vagas')
          .select('*')
          .order('id', { ascending: true });

        if (!error && data && data.length > 0) {
          setVagas(data);
        }
      } catch (err) {
        console.error('Erro ao buscar vagas no Supabase:', err);
      } finally {
        setCarregando(false);
      }
    }

    carregarVagas();
  }, []);

  const handleOpenModal = (vaga) => {
    setVagaSelecionada(vaga);
    setCandidaturaEnviada(false);
    setErroEnvio('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vagaSelecionada) return;

    setEnviando(true);
    setErroEnvio('');

    const { error } = await supabase.from('candidaturas').insert([
      {
        vaga_id: vagaSelecionada.id,
        nome: formData.nome,
        email: formData.email,
        telefone: formData.telefone,
        escolaridade: formData.escolaridade,
        experiencia: formData.experiencia,
        curriculo_link: formData.curriculoLink
      }
    ]);

    setEnviando(false);

    if (error) {
      console.error('Erro ao salvar candidatura:', error);
      setErroEnvio('Não foi possível enviar sua candidatura. Tente novamente.');
      return;
    }

    setCandidaturaEnviada(true);
    // Limpa os campos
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
      <h2 className="mb-4">Todas as Vagas Disponíveis</h2>

      {carregando ? (
        <p className="text-muted">Carregando vagas...</p>
      ) : (
        <div className="row g-4">
          {vagas.map((vaga) => (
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

                  <ul className="list-group list-group-flush mb-3 flex-grow-1">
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