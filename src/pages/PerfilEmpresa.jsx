import React from 'react';

export default function PerfilEmpresa() {
  return (
    <div className="container my-5">
      <h2>Perfil da Empresa</h2>
      <p className="text-muted">Gerencie suas vagas e visualize os currículos recebidos.</p>
      
      <div className="card mt-4">
        <div className="card-body">
          <h5 className="card-title">Minhas Vagas Publicadas</h5>
          <p className="card-text">Você ainda não possui nenhuma vaga ativa cadastrada.</p>
          <button className="btn btn-success">Cadastrar Nova Vaga</button>
        </div>
      </div>
    </div>
  );
}