import React from 'react';
import { Link } from 'react-router-dom';

export default function Empresa() {
  return (
    <div className="container my-5">
      <h1 className="mb-4">Cadastro da Empresa</h1>
      
      <form>
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <input type="text" className="form-control" placeholder="Nome da Empresa" />
          </div>
          <div className="col-md-6">
            <input type="text" className="form-control" placeholder="CNPJ" />
          </div>
          <div className="col-md-6">
            <input type="email" className="form-control" placeholder="E-mail" />
          </div>
          <div className="col-md-6">
            <input type="text" className="form-control" placeholder="Telefone" />
          </div>
          <div className="col-12">
            <textarea className="form-control" rows="4" placeholder="Descrição da empresa"></textarea>
          </div>
        </div>

        {/* Botões lado a lado */}
        <div className="d-flex gap-2">
          <button type="submit" className="btn btn-success">
            Cadastrar Empresa
          </button>
          <Link to="/perfil-empresa" className="btn btn-outline-dark">
            Ver Meu Perfil
          </Link>
        </div>
      </form>
    </div>
  );
}