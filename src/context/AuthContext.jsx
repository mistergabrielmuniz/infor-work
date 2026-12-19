import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

const AuthContext = createContext(null);

const KEY_CANDIDATO = 'inforwork_candidato_sessao';
const KEY_EMPRESA = 'inforwork_empresa_sessao';

// Chaves legadas caso existam em versões anteriores
const LEGACY_CANDIDATO = 'candidatoLogado';
const LEGACY_EMPRESA = 'empresaLogada';

function lerSessaoInicial(chavePrincipal, chaveLegada) {
  try {
    const raw = localStorage.getItem(chavePrincipal) || localStorage.getItem(chaveLegada);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [candidato, setCandidato] = useState(() =>
    lerSessaoInicial(KEY_CANDIDATO, LEGACY_CANDIDATO)
  );
  const [empresa, setEmpresa] = useState(() =>
    lerSessaoInicial(KEY_EMPRESA, LEGACY_EMPRESA)
  );

  // Mantém candidato persistido enquanto não houver logout explícito
  useEffect(() => {
    try {
      if (candidato) {
        const payload = JSON.stringify(candidato);
        localStorage.setItem(KEY_CANDIDATO, payload);
        localStorage.setItem(LEGACY_CANDIDATO, payload);
      } else {
        localStorage.removeItem(KEY_CANDIDATO);
        localStorage.removeItem(LEGACY_CANDIDATO);
      }
    } catch (err) {
      console.error('Erro ao salvar sessão do candidato:', err);
    }
  }, [candidato]);

  // Mantém empresa persistida enquanto não houver logout explícito
  useEffect(() => {
    try {
      if (empresa) {
        const payload = JSON.stringify(empresa);
        localStorage.setItem(KEY_EMPRESA, payload);
        localStorage.setItem(LEGACY_EMPRESA, payload);
      } else {
        localStorage.removeItem(KEY_EMPRESA);
        localStorage.removeItem(LEGACY_EMPRESA);
      }
    } catch (err) {
      console.error('Erro ao salvar sessão da empresa:', err);
    }
  }, [empresa]);

  // Ao criar conta ou fazer login como candidato, mantém conectado
  const autenticarCandidato = (dadosCandidato) => {
    if (!dadosCandidato) return;
    setCandidato({
      ...dadosCandidato,
      tipo: 'candidato',
      conectadoEm: dadosCandidato.conectadoEm || new Date().toISOString()
    });
  };

  // Ao criar conta ou fazer login como empresa, mantém conectada
  const autenticarEmpresa = (dadosEmpresa) => {
    if (!dadosEmpresa) return;
    setEmpresa({
      ...dadosEmpresa,
      tipo: 'empresa',
      conectadoEm: dadosEmpresa.conectadoEm || new Date().toISOString()
    });
  };

  // Logout explícito (chamado apenas quando o usuário clicar em "Sair" em Meu Perfil)
  const sairCandidato = async () => {
    setCandidato(null);
    localStorage.removeItem(KEY_CANDIDATO);
    localStorage.removeItem(LEGACY_CANDIDATO);
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignora se o login não usou Supabase Auth
    }
  };

  const sairEmpresa = async () => {
    setEmpresa(null);
    localStorage.removeItem(KEY_EMPRESA);
    localStorage.removeItem(LEGACY_EMPRESA);
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignora se o login não usou Supabase Auth
    }
  };

  const sairTodos = async () => {
    await Promise.all([sairCandidato(), sairEmpresa()]);
  };

  return (
    <AuthContext.Provider
      value={{
        candidato,
        empresa,
        estaLogado: Boolean(candidato || empresa),
        autenticarCandidato,
        autenticarEmpresa,
        sairCandidato,
        sairEmpresa,
        sairTodos
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de um <AuthProvider>');
  }
  return ctx;
}