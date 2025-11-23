const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// BANCO DE DADOS EM MEMÓRIA
let professores = [
  { id: 1, nome: 'Prof. João Silva', email: 'joao@escola.com', senha: '123' },
  { id: 2, nome: 'Profa. Maria Santos', email: 'maria@escola.com', senha: '123' }
];

let turmas = [
  { id: 1, nome: 'Matemática 1º Ano A', serie: '1º Ano', turno: 'Manhã', professor_id: 1 },
  { id: 2, nome: 'Português 2º Ano B', serie: '2º Ano', turno: 'Tarde', professor_id: 1 }
];

let atividades = [
  { id: 1, turma_id: 1, titulo: 'Prova de Álgebra', descricao: 'Capítulos 1-5', data: '2024-12-15', tipo: 'prova' },
  { id: 2, turma_id: 1, titulo: 'Trabalho em Grupo', descricao: 'Geometria espacial', data: '2024-12-20', tipo: 'trabalho' }
];

// ==================== LOGIN ====================
app.post('/auth/login', (req, res) => {
  const { email, senha } = req.body;
  const professor = professores.find(p => p.email === email && p.senha === senha);
  
  if (!professor) {
    return res.status(401).json({ error: 'Credenciais inválidas' });
  }
  
  res.json({ id: professor.id, nome: professor.nome, email: professor.email });
});

// ==================== TURMAS ====================
app.get('/turmas', (req, res) => {
  const { professor_id } = req.query;
  const turmasFiltradas = turmas.filter(t => t.professor_id == professor_id);
  res.json(turmasFiltradas);
});

app.post('/turmas', (req, res) => {
  const { nome, serie, turno, professor_id } = req.body;
  const novaTurma = {
    id: turmas.length > 0 ? Math.max(...turmas.map(t => t.id)) + 1 : 1,
    nome,
    serie,
    turno,
    professor_id: parseInt(professor_id)
  };
  turmas.push(novaTurma);
  res.status(201).json(novaTurma);
});

app.put('/turmas/:id', (req, res) => {
  const { id } = req.params;
  const { nome, serie, turno } = req.body;
  const index = turmas.findIndex(t => t.id == id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Turma não encontrada' });
  }
  
  turmas[index] = { ...turmas[index], nome, serie, turno };
  res.json(turmas[index]);
});

app.delete('/turmas/:id', (req, res) => {
  const { id } = req.params;
  turmas = turmas.filter(t => t.id != id);
  atividades = atividades.filter(a => a.turma_id != id);
  res.json({ message: 'Turma excluída' });
});

// ==================== ATIVIDADES ====================
app.get('/atividades', (req, res) => {
  const { turma_id } = req.query;
  const atividadesFiltradas = atividades.filter(a => a.turma_id == turma_id);
  res.json(atividadesFiltradas);
});

app.post('/atividades', (req, res) => {
  const { turma_id, titulo, descricao, data, tipo } = req.body;
  const novaAtividade = {
    id: atividades.length > 0 ? Math.max(...atividades.map(a => a.id)) + 1 : 1,
    turma_id: parseInt(turma_id),
    titulo,
    descricao,
    data,
    tipo
  };
  atividades.push(novaAtividade);
  res.status(201).json(novaAtividade);
});

app.delete('/atividades/:id', (req, res) => {
  const { id } = req.params;
  atividades = atividades.filter(a => a.id != id);
  res.json({ message: 'Atividade excluída' });
});

// ==================== HEALTH CHECK ====================
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    professores: professores.length,
    turmas: turmas.length,
    atividades: atividades.length
  });
});

// ==================== SERVIDOR ====================
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║   🚀 BACKEND RODANDO                          ║
║   📍 http://localhost:${PORT}                    ║
║   ✅ Sistema de Gestão de Turmas             ║
╚═══════════════════════════════════════════════╝
  `);
});