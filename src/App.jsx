import React, { useState, useEffect } from 'react';
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAQFZ_ucAmT7e1R1UNaWnkrnqIWvIfKYYI",
  authDomain: "gestor-familiar-d99bf.firebaseapp.com",
  projectId: "gestor-familiar-d99bf",
  storageBucket: "gestor-familiar-d99bf.firebasestorage.app",
  messagingSenderId: "1045098670840",
  appId: "1:1045098670840:web:93d3cf40105622ed23a90d",
  measurementId: "G-NS1WX18GJ9"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default function App() {
  const CATEGORIAS = [
    'Salário',
    'Casa',
    'Despesas de Casa',
    'Alimentação',
    'Veterinário',
    'Combustível',
    'Lazer/Lojas',
    'Outros'
  ];

  const [transacoes, setTransacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState('movimentos');
  const [categoriaAberta, setCategoriaAberta] = useState(null);

  const formatarData = (isoString) => {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit' });
  };

  const dataAtual = new Date();
  const [mesSelecionado, setMesSelecionado] = useState(dataAtual.getMonth());
  const [anoSelecionado, setAnoSelecionado] = useState(dataAtual.getFullYear());

  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState('despesa');
  const [utilizador, setUtilizador] = useState('Guilherme');
  const [categoria, setCategoria] = useState('Alimentação');

  useEffect(() => {
    const q = query(collection(db, 'transacoes'), orderBy('data', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const listaTransacoes = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTransacoes(listaTransacoes);
      setCarregando(false);
    }, (error) => {
      console.error("Erro ao carregar do Firebase:", error);
      setCarregando(false);
    });

    return () => unsubscribe();
  }, []);

  const adicionarTransacao = async (e) => {
    e.preventDefault();
    if (!descricao || !valor) return;

    try {
      await addDoc(collection(db, 'transacoes'), {
        descricao,
        valor: parseFloat(valor),
        tipo,
        utilizador,
        categoria,
        data: new Date().toISOString()
      });

      setDescricao('');
      setValor('');
    } catch (error) {
      console.error("Erro ao guardar no Firebase:", error);
    }
  };

  const removerTransacao = async (id) => {
    try {
      await deleteDoc(doc(db, 'transacoes', id));
    } catch (error) {
      console.error("Erro ao remover do Firebase:", error);
    }
  };

  const transacoesDoMes = transacoes.filter(t => {
    if (!t.data) return false;
    const d = new Date(t.data);
    return d.getMonth() === mesSelecionado && d.getFullYear() === anoSelecionado;
  });

  const calcularMétricaUtilizador = (tipoItem, util) => {
    return transacoesDoMes
      .filter(t => t.tipo === tipoItem && t.utilizador === util)
      .reduce((acc, t) => acc + (t.valor || 0), 0);
  };

  const ganhoGuilherme = calcularMétricaUtilizador('receita', 'Guilherme');
  const ganhoDiana = calcularMétricaUtilizador('receita', 'Diana');
  const ganhoAmbos = calcularMétricaUtilizador('receita', 'Ambos');

  const despesaGuilherme = calcularMétricaUtilizador('despesa', 'Guilherme');
  const despesaDiana = calcularMétricaUtilizador('despesa', 'Diana');
  const despesaAmbos = calcularMétricaUtilizador('despesa', 'Ambos');

  const totalGanhosMes = ganhoGuilherme + ganhoDiana + ganhoAmbos;
  const totalDespesasMes = despesaGuilherme + despesaDiana + despesaAmbos;
  const saldoMes = totalGanhosMes - totalDespesasMes;

  const maxGraficoPessoas = Math.max(
    ganhoGuilherme, ganhoDiana, ganhoAmbos,
    despesaGuilherme, despesaDiana, despesaAmbos,
    1
  );

  const gastosPorCategoria = CATEGORIAS.map(cat => {
    const total = transacoesDoMes
      .filter(t => t.tipo === 'despesa' && t.categoria === cat)
      .reduce((acc, t) => acc + (t.valor || 0), 0);
    return { categoria: cat, total };
  }).sort((a, b) => b.total - a.total);

  const maxGraficoCategorias = Math.max(...gastosPorCategoria.map(c => c.total), 1);

  const mesesNomes = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const estiloSelect = {
    width: '100%',
    padding: '10px 8px',
    borderRadius: '8px',
    border: '1px solid #d4d4d8',
    backgroundColor: '#ffffff',
    color: '#18181b',
    fontSize: '13px',
    WebkitAppearance: 'none',
    MozAppearance: 'none',
    appearance: 'none',
    boxSizing: 'border-box'
  };

  return (
    <div style={{ width: '100%', maxWidth: '500px', margin: '0 auto', padding: '16px 12px 80px 12px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', backgroundColor: '#f4f4f5', minHeight: '100vh', boxSizing: 'border-box' }}>
      
      <header style={{ marginBottom: '16px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 'bold', color: '#18181b', margin: 0 }}>
          Gestor do Casal 💑
        </h1>
        <p style={{ fontSize: '12px', color: '#71717a', marginTop: '4px' }}>
          Guilherme & Diana
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px', backgroundColor: '#e4e4e7', padding: '4px', borderRadius: '12px' }}>
        <button
          onClick={() => setAbaAtiva('movimentos')}
          style={{
            padding: '10px',
            borderRadius: '8px',
            border: 'none',
            fontWeight: '600',
            fontSize: '13px',
            cursor: 'pointer',
            backgroundColor: abaAtiva === 'movimentos' ? '#ffffff' : 'transparent',
            color: abaAtiva === 'movimentos' ? '#18181b' : '#71717a',
            boxShadow: abaAtiva === 'movimentos' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            transition: 'all 0.2s'
          }}
        >
          📝 Movimentos
        </button>
        <button
          onClick={() => setAbaAtiva('estatisticas')}
          style={{
            padding: '10px',
            borderRadius: '8px',
            border: 'none',
            fontWeight: '600',
            fontSize: '13px',
            cursor: 'pointer',
            backgroundColor: abaAtiva === 'estatisticas' ? '#ffffff' : 'transparent',
            color: abaAtiva === 'estatisticas' ? '#18181b' : '#71717a',
            boxShadow: abaAtiva === 'estatisticas' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            transition: 'all 0.2s'
          }}
        >
          📊 Estatísticas
        </button>
      </div>

      {carregando && (
        <div style={{ textAlign: 'center', padding: '12px', color: '#71717a', fontSize: '13px' }}>
          ⚡ A ligar à base de dados...
        </div>
      )}

      {!carregando && abaAtiva === 'movimentos' && (
        <>
          <div style={{ backgroundColor: '#18181b', color: '#fff', borderRadius: '16px', padding: '20px', marginBottom: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
            <span style={{ fontSize: '11px', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Saldo Geral Acumulado</span>
            <div style={{ fontSize: '30px', fontWeight: 'bold', margin: '6px 0 14px 0' }}>
              {(
                transacoes.filter(t => t.tipo === 'receita').reduce((a,b) => a + (b.valor || 0), 0) - 
                transacoes.filter(t => t.tipo === 'despesa').reduce((a,b) => a + (b.valor || 0), 0)
              ).toFixed(2)} €
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', paddingTop: '12px', borderTop: '1px solid #27272a', textAlign: 'center' }}>
              {['Guilherme', 'Diana', 'Ambos'].map((p) => {
                const ganhos = transacoes.filter(t => t.tipo === 'receita' && t.utilizador === p).reduce((a,b) => a + (b.valor || 0), 0);
                const despesas = transacoes.filter(t => t.tipo === 'despesa' && t.utilizador === p).reduce((a,b) => a + (b.valor || 0), 0);
                const balanco = ganhos - despesas;
                
                return (
                  <div key={p}>
                    <span style={{ fontSize: '10px', color: '#a1a1aa' }}>{p}</span>
                    <div style={{ 
                      fontSize: '12px', 
                      fontWeight: 'bold', 
                      color: balanco >= 0 ? '#4ade80' : '#f87171', 
                      marginTop: '2px' 
                    }}>
                      {balanco >= 0 ? '+' : ''}{balanco.toFixed(2)}€
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ backgroundColor: '#fff', padding: '16px', borderRadius: '16px', marginBottom: '20px', border: '1px solid #e4e4e7' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 12px 0', color: '#18181b' }}>Novo Registo</h3>
            <form onSubmit={adicionarTransacao} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              
              <input
                type="text"
                placeholder="Descrição (ex.: Jantar, Renda)"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d4d4d8', boxSizing: 'border-box', fontSize: '13px' }}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Valor (€)"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d4d4d8', boxSizing: 'border-box', fontSize: '13px' }}
                />
                
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                  style={estiloSelect}
                >
                  <option value="despesa">Despesa (🔴)</option>
                  <option value="receita">Ganho (🟢)</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <select
                  value={utilizador}
                  onChange={(e) => setUtilizador(e.target.value)}
                  style={estiloSelect}
                >
                  <option value="Guilherme">Guilherme</option>
                  <option value="Diana">Diana</option>
                  <option value="Ambos">Ambos</option>
                </select>

                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  style={estiloSelect}
                >
                  {CATEGORIAS.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                style={{ width: '100%', padding: '12px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', marginTop: '4px', fontSize: '14px' }}
              >
                Guardar
              </button>
            </form>
          </div>

          <div>
            <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '10px', color: '#18181b' }}>Histórico em Tempo Real</h3>
            {transacoes.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#a1a1aa', fontSize: '13px', padding: '20px 0' }}>Nenhum movimento guardado ainda.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {transacoes.map((t) => (
                  <div
                    key={t.id}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '12px', borderRadius: '12px', border: '1px solid #e4e4e7' }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left' }}>
                      <span style={{ fontSize: '14px', fontWeight: '500', color: '#18181b', textAlign: 'left', display: 'block' }}>{t.descricao}</span>
                      <span style={{ fontSize: '11px', color: '#71717a', textAlign: 'left', display: 'block' }}>
                        {formatarData(t.data)} • {t.utilizador} • {t.categoria}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 'bold', color: t.tipo === 'receita' ? '#16a34a' : '#dc2626' }}>
                        {t.tipo === 'receita' ? '+' : '-'}{t.valor ? t.valor.toFixed(2) : '0.00'} €
                      </span>
                      <button
                        onClick={() => removerTransacao(t.id)}
                        style={{ background: 'none', border: 'none', color: '#a1a1aa', cursor: 'pointer', padding: '4px', fontSize: '14px' }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {!carregando && abaAtiva === 'estatisticas' && (
        <div style={{ width: '100%' }}>
          <div style={{ backgroundColor: '#fff', padding: '12px', borderRadius: '12px', border: '1px solid #e4e4e7', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#18181b' }}>Filtrar Mês:</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select
                value={mesSelecionado}
                onChange={(e) => setMesSelecionado(parseInt(e.target.value))}
                style={{ ...estiloSelect, width: 'auto', padding: '6px 8px' }}
              >
                {mesesNomes.map((mes, index) => (
                  <option key={index} value={index}>{mes}</option>
                ))}
              </select>

              <select
                value={anoSelecionado}
                onChange={(e) => setAnoSelecionado(parseInt(e.target.value))}
                style={{ ...estiloSelect, width: 'auto', padding: '6px 8px' }}
              >
                <option value={2025}>2025</option>
                <option value={2026}>2026</option>
                <option value={2027}>2027</option>
              </select>
            </div>
          </div>

          <div style={{ backgroundColor: '#fff', padding: '16px', borderRadius: '16px', border: '1px solid #e4e4e7', marginBottom: '16px' }}>
            <div style={{ fontSize: '12px', color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Balanço de {mesesNomes[mesSelecionado]} {anoSelecionado}
            </div>
            <div style={{ fontSize: '26px', fontWeight: 'bold', color: saldoMes >= 0 ? '#16a34a' : '#dc2626', margin: '4px 0 12px 0' }}>
              {saldoMes >= 0 ? '+' : ''}{saldoMes.toFixed(2)} €
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', paddingTop: '10px', borderTop: '1px solid #f4f4f5' }}>
              <div style={{ backgroundColor: '#f0fdf4', padding: '10px', borderRadius: '8px' }}>
                <span style={{ fontSize: '11px', color: '#166534', display: 'block' }}>Total Ganhos</span>
                <span style={{ fontSize: '15px', fontWeight: 'bold', color: '#15803d' }}>+{totalGanhosMes.toFixed(2)} €</span>
              </div>
              <div style={{ backgroundColor: '#fef2f2', padding: '10px', borderRadius: '8px' }}>
                <span style={{ fontSize: '11px', color: '#991b1b', display: 'block' }}>Total Despesas</span>
                <span style={{ fontSize: '15px', fontWeight: 'bold', color: '#b91c1c' }}>-{totalDespesasMes.toFixed(2)} €</span>
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: '#fff', padding: '16px', borderRadius: '16px', border: '1px solid #e4e4e7', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 14px 0', color: '#18181b' }}>
              👥 Ganhos vs Despesas (Por Pessoa)
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#16a34a', textTransform: 'uppercase' }}>🟢 GANHOS</span>
                <ItemBarraHorizontal titulo="Guilherme" valor={ganhoGuilherme} max={maxGraficoPessoas} cor="#22c55e" />
                <ItemBarraHorizontal titulo="Diana" valor={ganhoDiana} max={maxGraficoPessoas} cor="#10b981" />
                <ItemBarraHorizontal titulo="Ambos" valor={ganhoAmbos} max={maxGraficoPessoas} cor="#059669" />
              </div>

              <hr style={{ border: 'none', borderTop: '1px dashed #e4e4e7', margin: '2px 0' }} />

              <div>
                <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#dc2626', textTransform: 'uppercase' }}>🔴 DESPESAS</span>
                <ItemBarraHorizontal titulo="Guilherme" valor={despesaGuilherme} max={maxGraficoPessoas} cor="#ef4444" />
                <ItemBarraHorizontal titulo="Diana" valor={despesaDiana} max={maxGraficoPessoas} cor="#f43f5e" />
                <ItemBarraHorizontal titulo="Ambos" valor={despesaAmbos} max={maxGraficoPessoas} cor="#e11d48" />
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: '#fff', padding: '16px', borderRadius: '16px', border: '1px solid #e4e4e7' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px 0', color: '#18181b' }}>
              🏷️ Despesas por Categoria
            </h3>
            <p style={{ fontSize: '11px', color: '#71717a', margin: '0 0 14px 0' }}>
              Total gasto em cada área neste mês
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {gastosPorCategoria.map((item) => {
                const estaAberta = categoriaAberta === item.categoria;
                const movimentosDaCategoria = transacoesDoMes.filter(
                  (t) => t.tipo === 'despesa' && t.categoria === item.categoria
                );

                return (
                  <div
                    key={item.categoria}
                    style={{
                      border: '1px solid #e4e4e7',
                      borderRadius: '12px',
                      padding: '10px 12px',
                      backgroundColor: estaAberta ? '#fafafa' : '#ffffff',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div
                      onClick={() => setCategoriaAberta(estaAberta ? null : item.categoria)}
                      style={{ cursor: 'pointer', userSelect: 'none' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#71717a', marginBottom: '2px' }}>
                        <span>{movimentosDaCategoria.length} {movimentosDaCategoria.length === 1 ? 'registo' : 'registos'}</span>
                        <span>{estaAberta ? '▲ Fechar' : '▼ Ver detalhes'}</span>
                      </div>
                      <ItemBarraHorizontal
                        titulo={item.categoria}
                        valor={item.total}
                        max={maxGraficoCategorias}
                        cor={item.total > 0 ? '#3b82f6' : '#e4e4e7'}
                      />
                    </div>

                    {estaAberta && (
                      <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed #d4d4d8', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {movimentosDaCategoria.length === 0 ? (
                          <span style={{ fontSize: '12px', color: '#a1a1aa', textAlign: 'center', padding: '6px 0' }}>
                            Sem despesas nesta categoria neste mês.
                          </span>
                        ) : (
                          movimentosDaCategoria.map((t) => (
                            <div
                              key={t.id}
                              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '8px 10px', borderRadius: '8px', border: '1px solid #e4e4e7' }}
                            >
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left' }}>
                                <span style={{ fontSize: '13px', fontWeight: '500', color: '#18181b', textAlign: 'left', display: 'block' }}>{t.descricao}</span>
                                <span style={{ fontSize: '11px', color: '#71717a', textAlign: 'left', display: 'block' }}>
                                  {formatarData(t.data)} • {t.utilizador}
                                </span>
                              </div>
                              <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#dc2626' }}>
                                -{t.valor ? t.valor.toFixed(2) : '0.00'} €
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}

function ItemBarraHorizontal({ titulo, valor, max, cor }) {
  const percentagem = max > 0 && valor > 0 ? Math.min((valor / max) * 100, 100) : 0;

  return (
    <div style={{ marginTop: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
        <span style={{ color: '#3f3f46', fontWeight: '500' }}>{titulo}</span>
        <span style={{ fontWeight: 'bold', color: valor > 0 ? '#18181b' : '#a1a1aa' }}>{valor.toFixed(2)} €</span>
      </div>
      <div style={{ backgroundColor: '#f4f4f5', borderRadius: '6px', height: '12px', overflow: 'hidden', width: '100%' }}>
        <div 
          style={{ 
            width: `${percentagem}%`, 
            backgroundColor: cor, 
            height: '100%', 
            borderRadius: '6px', 
            transition: 'width 0.4s ease-in-out' 
          }} 
        />
      </div>
    </div>
  );
}
