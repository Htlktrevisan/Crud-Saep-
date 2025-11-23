import React, { useState, useEffect } from 'react';
import { User, BookOpen, Calendar, LogOut, Plus, Edit2, Trash2, Eye } from 'lucide-react';

// SIMULAÇÃO DE BACKEND (Em produção, seria axios.post/get)
const mockAPI = {
  professores: [
    { id: 1, nome: 'Prof. João Silva', email: 'joao@escola.com', senha: '123' },
    { id: 2, nome: 'Profa. Maria Santos', email: 'maria@escola.com', senha: '123' }
  ],
  turmas: [
    { id: 1, nome: 'Matemática 1º Ano A', serie: '1º Ano', turno: 'Manhã', professor_id: 1 },
    { id: 2, nome: 'Português 2º Ano B', serie: '2º Ano', turno: 'Tarde', professor_id: 1 }
  ],
  atividades: [
    { id: 1, turma_id: 1, titulo: 'Prova de Álgebra', descricao: 'Capítulos 1-5', data: '2024-12-15', tipo: 'prova' },
    { id: 2, turma_id: 1, titulo: 'Trabalho em Grupo', descricao: 'Geometria espacial', data: '2024-12-20', tipo: 'trabalho' }
  ]
};

export default function SistemaGestaoTurmas() {
  const [tela, setTela] = useState('login');
  const [professorLogado, setProfessorLogado] = useState(null);
  const [turmas, setTurmas] = useState([]);
  const [turmaSelecionada, setTurmaSelecionada] = useState(null);
  const [atividades, setAtividades] = useState([]);
  
  // Estados de formulário
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [novaTurma, setNovaTurma] = useState({ nome: '', serie: '', turno: 'Manhã' });
  const [novaAtividade, setNovaAtividade] = useState({ titulo: '', descricao: '', data: '', tipo: 'prova' });
  const [editandoTurma, setEditandoTurma] = useState(null);
  const [erro, setErro] = useState('');

  // Carregar turmas ao fazer login
  useEffect(() => {
    if (professorLogado) {
      carregarTurmas();
    }
  }, [professorLogado]);

  // Carregar atividades ao selecionar turma
  useEffect(() => {
    if (turmaSelecionada) {
      carregarAtividades(turmaSelecionada.id);
    }
  }, [turmaSelecionada]);

  const fazerLogin = () => {
    const prof = mockAPI.professores.find(p => p.email === email && p.senha === senha);
    if (prof) {
      setProfessorLogado(prof);
      setTela('turmas');
      setErro('');
    } else {
      setErro('Email ou senha incorretos');
    }
  };

  const fazerLogout = () => {
    setProfessorLogado(null);
    setTurmas([]);
    setTurmaSelecionada(null);
    setAtividades([]);
    setEmail('');
    setSenha('');
    setTela('login');
  };

  const carregarTurmas = () => {
    const turmasDoProfessor = mockAPI.turmas.filter(t => t.professor_id === professorLogado.id);
    setTurmas(turmasDoProfessor);
  };

  const carregarAtividades = (turmaId) => {
    const atividadesDaTurma = mockAPI.atividades.filter(a => a.turma_id === turmaId);
    setAtividades(atividadesDaTurma);
  };

  const adicionarTurma = () => {
    if (!novaTurma.nome || !novaTurma.serie) {
      setErro('Preencha todos os campos obrigatórios');
      return;
    }
    
    const turma = {
      id: Math.max(...mockAPI.turmas.map(t => t.id), 0) + 1,
      ...novaTurma,
      professor_id: professorLogado.id
    };
    
    mockAPI.turmas.push(turma);
    carregarTurmas();
    setNovaTurma({ nome: '', serie: '', turno: 'Manhã' });
    setErro('');
  };

  const atualizarTurma = () => {
    const index = mockAPI.turmas.findIndex(t => t.id === editandoTurma.id);
    if (index !== -1) {
      mockAPI.turmas[index] = { ...editandoTurma, professor_id: professorLogado.id };
      carregarTurmas();
      setEditandoTurma(null);
    }
  };

  const excluirTurma = (id) => {
    if (confirm('Deseja realmente excluir esta turma?')) {
      const index = mockAPI.turmas.findIndex(t => t.id === id);
      if (index !== -1) {
        mockAPI.turmas.splice(index, 1);
        // Excluir atividades relacionadas
        mockAPI.atividades = mockAPI.atividades.filter(a => a.turma_id !== id);
        carregarTurmas();
        if (turmaSelecionada?.id === id) {
          setTurmaSelecionada(null);
          setAtividades([]);
        }
      }
    }
  };

  const adicionarAtividade = () => {
    if (!novaAtividade.titulo || !novaAtividade.data) {
      setErro('Preencha título e data da atividade');
      return;
    }

    const atividade = {
      id: Math.max(...mockAPI.atividades.map(a => a.id), 0) + 1,
      turma_id: turmaSelecionada.id,
      ...novaAtividade
    };

    mockAPI.atividades.push(atividade);
    carregarAtividades(turmaSelecionada.id);
    setNovaAtividade({ titulo: '', descricao: '', data: '', tipo: 'prova' });
    setErro('');
  };

  const excluirAtividade = (id) => {
    if (confirm('Deseja realmente excluir esta atividade?')) {
      const index = mockAPI.atividades.findIndex(a => a.id === id);
      if (index !== -1) {
        mockAPI.atividades.splice(index, 1);
        carregarAtividades(turmaSelecionada.id);
      }
    }
  };

  // TELA DE LOGIN
  if (tela === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-full mb-4">
              <User className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Sistema de Gestão</h1>
            <p className="text-gray-600 mt-2">Acesso para Professores</p>
          </div>

          {erro && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {erro}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="seu.email@escola.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Senha</label>
              <input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="••••••••"
                onKeyPress={(e) => e.key === 'Enter' && fazerLogin()}
              />
            </div>

            <button
              onClick={fazerLogin}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
            >
              Entrar
            </button>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
            <p className="font-semibold mb-2">💡 Credenciais de teste:</p>
            <p>Email: joao@escola.com</p>
            <p>Senha: 123</p>
          </div>
        </div>
      </div>
    );
  }

  // TELA PRINCIPAL
  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Gestão de Turmas</h1>
              <p className="text-sm text-gray-600">Bem-vindo, {professorLogado?.nome}</p>
            </div>
          </div>

          <button
            onClick={fazerLogout}
            className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* NAVEGAÇÃO */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => { setTela('turmas'); setTurmaSelecionada(null); }}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              tela === 'turmas' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Minhas Turmas
          </button>
          {turmaSelecionada && (
            <button
              onClick={() => setTela('atividades')}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                tela === 'atividades' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Atividades - {turmaSelecionada.nome}
            </button>
          )}
        </div>

        {erro && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {erro}
          </div>
        )}

        {/* TELA DE TURMAS */}
        {tela === 'turmas' && (
          <div className="grid md:grid-cols-2 gap-6">
            {/* CADASTRO/EDIÇÃO */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                {editandoTurma ? 'Editar Turma' : 'Nova Turma'}
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome da Turma *</label>
                  <input
                    type="text"
                    value={editandoTurma ? editandoTurma.nome : novaTurma.nome}
                    onChange={(e) => editandoTurma 
                      ? setEditandoTurma({...editandoTurma, nome: e.target.value})
                      : setNovaTurma({...novaTurma, nome: e.target.value})
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Ex: Matemática 1º Ano A"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Série *</label>
                  <input
                    type="text"
                    value={editandoTurma ? editandoTurma.serie : novaTurma.serie}
                    onChange={(e) => editandoTurma 
                      ? setEditandoTurma({...editandoTurma, serie: e.target.value})
                      : setNovaTurma({...novaTurma, serie: e.target.value})
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Ex: 1º Ano, 6º Ano"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Turno</label>
                  <select
                    value={editandoTurma ? editandoTurma.turno : novaTurma.turno}
                    onChange={(e) => editandoTurma 
                      ? setEditandoTurma({...editandoTurma, turno: e.target.value})
                      : setNovaTurma({...novaTurma, turno: e.target.value})
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option>Manhã</option>
                    <option>Tarde</option>
                    <option>Noite</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  {editandoTurma ? (
                    <>
                      <button
                        onClick={atualizarTurma}
                        className="flex-1 bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700"
                      >
                        Salvar Alterações
                      </button>
                      <button
                        onClick={() => setEditandoTurma(null)}
                        className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-400"
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={adicionarTurma}
                      className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 flex items-center justify-center gap-2"
                    >
                      <Plus className="w-5 h-5" />
                      Adicionar Turma
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* LISTA DE TURMAS */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Turmas Cadastradas</h2>

              {turmas.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nenhuma turma cadastrada ainda</p>
              ) : (
                <div className="space-y-3">
                  {turmas.map(turma => (
                    <div key={turma.id} className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-gray-800">{turma.nome}</h3>
                          <p className="text-sm text-gray-600">{turma.serie} • {turma.turno}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => { setTurmaSelecionada(turma); setTela('atividades'); }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                            title="Ver atividades"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditandoTurma(turma)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded"
                            title="Editar"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => excluirTurma(turma.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded"
                            title="Excluir"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TELA DE ATIVIDADES */}
        {tela === 'atividades' && turmaSelecionada && (
          <div className="grid md:grid-cols-2 gap-6">
            {/* CADASTRO DE ATIVIDADE */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Nova Atividade</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Título *</label>
                  <input
                    type="text"
                    value={novaAtividade.titulo}
                    onChange={(e) => setNovaAtividade({...novaAtividade, titulo: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Ex: Prova de Matemática"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Descrição</label>
                  <textarea
                    value={novaAtividade.descricao}
                    onChange={(e) => setNovaAtividade({...novaAtividade, descricao: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    rows="3"
                    placeholder="Detalhes da atividade..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Data *</label>
                  <input
                    type="date"
                    value={novaAtividade.data}
                    onChange={(e) => setNovaAtividade({...novaAtividade, data: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tipo</label>
                  <select
                    value={novaAtividade.tipo}
                    onChange={(e) => setNovaAtividade({...novaAtividade, tipo: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="prova">Prova</option>
                    <option value="trabalho">Trabalho</option>
                    <option value="exercicio">Exercício</option>
                    <option value="projeto">Projeto</option>
                  </select>
                </div>

                <button
                  onClick={adicionarAtividade}
                  className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 flex items-center justify-center gap-2"
                >
                  <Calendar className="w-5 h-5" />
                  Registrar Atividade
                </button>
              </div>
            </div>

            {/* LISTA DE ATIVIDADES */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Atividades Registradas</h2>

              {atividades.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nenhuma atividade registrada ainda</p>
              ) : (
                <div className="space-y-3">
                  {atividades.map(atividade => (
                    <div key={atividade.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              atividade.tipo === 'prova' ? 'bg-red-100 text-red-700' :
                              atividade.tipo === 'trabalho' ? 'bg-blue-100 text-blue-700' :
                              atividade.tipo === 'exercicio' ? 'bg-green-100 text-green-700' :
                              'bg-purple-100 text-purple-700'
                            }`}>
                              {atividade.tipo.toUpperCase()}
                            </span>
                            <span className="text-xs text-gray-500">{atividade.data}</span>
                          </div>
                          <h3 className="font-semibold text-gray-800">{atividade.titulo}</h3>
                          {atividade.descricao && (
                            <p className="text-sm text-gray-600 mt-1">{atividade.descricao}</p>
                          )}
                        </div>
                        <button
                          onClick={() => excluirAtividade(atividade.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded ml-2"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}