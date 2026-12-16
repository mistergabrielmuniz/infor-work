import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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

function Home() {
  const [vagas, setVagas] = useState(() => ordenarPorCidadePrioritaria(vagasData));
  const [busca] = useState('');
  const [indexBanner, setIndexBanner] = useState(0);

  const banners = [
    { src: '/img/banner1.jpg', alt: 'Infor Work - Conectando a Oportunidades' },
    { src: '/img/banner2.jpg', alt: 'Sua Jornada Profissional Começa Aqui' },
    { src: '/img/banner4.jpg', alt: 'Sua Próxima Oportunidade Começa Aqui' },
  ];

  // Carrega as vagas do Supabase (com fallback para vagas.json)
  useEffect(() => {
    async function carregarVagasHome() {
      try {
        const { data, error } = await supabase
          .from('vagas')
          .select('*')
          .order('id', { ascending: false });

        if (!error && data && data.length > 0) {
          setVagas(ordenarPorCidadePrioritaria(data));
        }
      } catch (err) {
        console.error('Erro ao buscar vagas na Home:', err);
      }
    }

    carregarVagasHome();
  }, []);

  // Alterna o banner automaticamente a cada 5 segundos
  useEffect(() => {
    const timer = setInterval(() => {
      setIndexBanner((prevIndex) => (prevIndex + 1) % banners.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [banners.length]);

  const vagasFiltradas = vagas.filter((vaga) =>
    (vaga.titulo || '').toLowerCase().includes(busca.toLowerCase()) ||
    (vaga.empresa || '').toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <>
      {/* Banner Carrossel React */}
      <header id="bannerCarousel" className="carousel slide w-100 relative">
        <div className="carousel-indicators">
          {banners.map((_, idx) => (
            <button
              key={idx}
              type="button"
              className={idx === indexBanner ? 'active' : ''}
              onClick={() => setIndexBanner(idx)}
              aria-label={`Slide ${idx + 1}`}
            ></button>
          ))}
        </div>

        <div className="carousel-inner">
          {banners.map((banner, idx) => (
            <div
              key={idx}
              className={`carousel-item ${idx === indexBanner ? 'active' : ''}`}
            >
              <img
                src={banner.src}
                className="d-block w-100 h-auto"
                alt={banner.alt}
              />
            </div>
          ))}
        </div>

        <button
          className="carousel-control-prev"
          type="button"
          onClick={() => setIndexBanner((indexBanner - 1 + banners.length) % banners.length)}
        >
          <span className="carousel-control-prev-icon" aria-hidden="true"></span>
          <span className="visually-hidden">Anterior</span>
        </button>
        <button
          className="carousel-control-next"
          type="button"
          onClick={() => setIndexBanner((indexBanner + 1) % banners.length)}
        >
          <span className="carousel-control-next-icon" aria-hidden="true"></span>
          <span className="visually-hidden">Próximo</span>
        </button>
      </header>

      {/* Lista de Vagas */}
      <main className="container my-5">
        <h2 className="mb-4">Vagas que combinam com você</h2>

        <div className="row g-4">
          {vagasFiltradas.map((vaga) => (
            <div key={vaga.id} className="col-md-4">
              <div className="card vaga-card h-100">
                <div className="card-body d-flex flex-column">
                  <div>
                    <span className={`badge ${vaga.badgeColor || vaga.badge_color || 'bg-success'}`}>
                      {vaga.compatibilidade}
                    </span>
                  </div>
                  <h5 className="mt-3">{vaga.titulo}</h5>
                  <p className="mb-1">{vaga.empresa}</p>
                  <p className="text-muted small mb-2">📍 {vaga.local}</p>
                  <p><strong>{vaga.preco}</strong></p>
                  <Link className="btn btn-primary w-100 mt-auto" to="/vagas">
                    Ver vaga
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

export default Home;