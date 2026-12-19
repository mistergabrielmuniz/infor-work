import React from 'react';
import { Link } from 'react-router-dom';

export default function Sobre() {
  const pilares = [
    {
      icone: '🎯',
      titulo: 'Acesso Justo às Vagas',
      texto:
        'Centralizamos oportunidades de emprego em um único lugar, reduzindo a informalidade e facilitando o encontro entre trabalhadores e empresas locais.'
    },
    {
      icone: '📍',
      titulo: 'Foco Regional (Maranhão)',
      texto:
        'Priorizamos vagas nas cidades do Alto Turi e Gurupi, fortalecendo o comércio e os serviços da própria região e evitando deslocamentos desnecessários.'
    },
    {
      icone: '🤝',
      titulo: 'Conexão Direta e Transparente',
      texto:
        'Candidatos mantêm seu perfil e currículo atualizados, enquanto empresas podem analisar candidaturas e enviar ofertas diretas com remuneração e requisitos claros.'
    }
  ];

  const metasODS8 = [
    {
      codigo: 'Meta 8.3',
      titulo: 'Apoio às empresas locais e empreendedorismo',
      descricao:
        'Ao oferecer um canal gratuito e simples para divulgação de vagas, o Infor Work ajuda pequenos e médios negócios da região a crescerem e contratarem com mais agilidade.'
    },
    {
      codigo: 'Meta 8.5',
      titulo: 'Emprego pleno, produtivo e trabalho decente',
      descricao:
        'Promove o acesso igualitário a oportunidades de trabalho para jovens, mulheres e profissionais em busca de recolocação, com transparência em salários, modalidades e benefícios.'
    },
    {
      codigo: 'Meta 8.6',
      titulo: 'Redução de jovens sem estudo ou emprego',
      descricao:
        'Facilita a entrada de jovens no mercado de trabalho ao reunir vagas de nível médio, técnico e primeiro emprego em uma interface acessível pelo celular ou computador.'
    }
  ];

  return (
    <div className="container my-5">
      {/* Cabeçalho / Hero da página */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-5">
        <div
          className="p-4 p-md-5 text-white"
          style={{
            background: 'linear-gradient(135deg, #8f1838 0%, #a21942 60%, #1d4ed8 100%)'
          }}
        >
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span className="badge bg-light text-dark fw-semibold px-3 py-2 mb-3">
                Agenda 2030 da ONU • Objetivo 8
              </span>
              <h1 className="display-6 fw-bold mb-3">
                ODS 8 — Trabalho Decente e Crescimento Econômico
              </h1>
              <p className="lead mb-0 opacity-90">
                O <strong>Infor Work</strong> nasceu com o propósito de conectar empresas e
                candidatos do Maranhão, promovendo acesso transparente às oportunidades de
                emprego e impulsionando o desenvolvimento econômico regional.
              </p>
            </div>
            <div className="col-lg-4 text-center">
              <div className="bg-white text-dark rounded-4 p-4 shadow-sm d-inline-block w-100">
                <div className="display-4 fw-bold" style={{ color: '#a21942' }}>
                  ODS 8
                </div>
                <div className="small text-muted fw-semibold mt-1">
                  Trabalho Decente &<br />Crescimento Econômico
                </div>
                <hr className="my-3" />
                <div className="small text-secondary">
                  Iniciativa digital aplicada ao mercado de trabalho local
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Como o Infor Work atua */}
      <div className="mb-5">
        <h2 className="h4 fw-bold mb-4 text-center">
          Como o Infor Work contribui na prática
        </h2>
        <div className="row g-4">
          {pilares.map((pilar) => (
            <div className="col-md-4" key={pilar.titulo}>
              <div className="card h-100 border-0 shadow-sm rounded-4 p-4 text-center">
                <div className="fs-1 mb-3">{pilar.icone}</div>
                <h3 className="h5 fw-bold mb-2">{pilar.titulo}</h3>
                <p className="text-muted small mb-0">{pilar.texto}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Associação com as metas do ODS 8 */}
      <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 mb-5 bg-light">
        <h2 className="h4 fw-bold mb-2">
          Associação direta com as metas da ONU
        </h2>
        <p className="text-muted mb-4">
          O ODS 8 busca promover o crescimento econômico sustentado, inclusivo e sustentável,
          emprego pleno e produtivo e trabalho decente para todas e todos. Veja como a nossa
          plataforma se alinha a essas diretrizes:
        </p>

        <div className="row g-3">
          {metasODS8.map((meta) => (
            <div className="col-12" key={meta.codigo}>
              <div className="bg-white rounded-3 p-3 p-md-4 border shadow-sm d-flex flex-column flex-md-row gap-3 align-items-md-center">
                <div>
                  <span
                    className="badge px-3 py-2 text-white fw-semibold"
                    style={{ backgroundColor: '#a21942' }}
                  >
                    {meta.codigo}
                  </span>
                </div>
                <div>
                  <h3 className="h6 fw-bold mb-1">{meta.titulo}</h3>
                  <p className="text-muted small mb-0">{meta.descricao}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chamada para ação */}
      <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 text-center">
        <h2 className="h4 fw-bold mb-2">Faça parte dessa rede de oportunidades</h2>
        <p className="text-muted mb-4 mx-auto" style={{ maxWidth: '600px' }}>
          Seja para encontrar o seu próximo emprego ou para divulgar uma vaga da sua empresa,
          o Infor Work simplifica cada etapa do processo.
        </p>
        <div className="d-flex justify-content-center gap-2 flex-wrap">
          <Link to="/" className="btn btn-primary px-4">
            Explorar Vagas
          </Link>
          <Link to="/candidato" className="btn btn-outline-primary px-4">
            Sou Candidato
          </Link>
          <Link to="/empresa" className="btn btn-success px-4">
            Sou Empresa
          </Link>
        </div>
      </div>
    </div>
  );
}