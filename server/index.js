import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

console.log('--- TESTANDO VARIÁVEIS DE AMBIENTE ---');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('------------------------------------');

// Configuração do Pool de Conexão MySQL
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'infor_work',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const app = express();
app.use(cors());
app.use(express.json());

// Rota de teste
app.get('/', (req, res) => {
  res.send('API do Infor Work rodando!');
});

// Rota Única de Cadastro de Candidato
app.post('/api/auth/register', async (req, res) => {
  const { email, senha, cpf, idioma } = req.body;

  if (!email || !senha || !cpf) {
    return res.status(400).json({ error: 'E-mail, senha e CPF são obrigatórios.' });
  }

  // Sanitização do CPF (Remove pontos e hífens)
  const cpfLimpo = cpf.replace(/\D/g, '');

  try {
    const [result] = await db.execute(
      'INSERT INTO usuarios (email, senha, cpf, idioma) VALUES (?, ?, ?, ?)',
      [email, senha, cpfLimpo, idioma || 'Português (Brasil)']
    );

    return res.status(201).json({ 
      message: 'Usuário cadastrado com sucesso!', 
      userId: result.insertId 
    });
  } catch (error) {
    console.error('ERRO DETALHADO NO MYSQL:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'E-mail ou CPF já cadastrado.' });
    }
    
    return res.status(500).json({ 
      error: `Erro no banco de dados (${error.code}): ${error.sqlMessage || error.message}` 
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor rodando com sucesso na porta ${PORT}`);
});

// 1. Busca currículos inscritos nas vagas DESTA empresa
app.get('/api/empresa/:empresaId/candidaturas', async (req, res) => {
  const { empresaId } = req.params;
  try {
    const [rows] = await db.execute(`
      SELECT u.id, u.email, u.idioma, c.nome, c.cargo, v.titulo AS vagaTitulo
      FROM candidaturas cand
      JOIN usuarios u ON cand.usuario_id = u.id
      LEFT JOIN curriculos c ON u.id = c.usuario_id
      JOIN vagas v ON cand.vaga_id = v.id
      WHERE v.empresa_id = ?
    `, [empresaId]);

    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar candidaturas da empresa.' });
  }
});

// 2. Busca todos os candidatos do banco geral da plataforma
app.get('/api/candidatos/geral', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT u.id, u.email, u.idioma, c.nome, c.cargo, c.resumo
      FROM usuarios u
      INNER JOIN curriculos c ON u.id = c.usuario_id
    `);

    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar banco geral de talentos.' });
  }
});