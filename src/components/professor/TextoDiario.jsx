import { useMemo, useRef, useState } from "react";

// Texto para o Diário de Classe (modelo aprovado em 01/12/2026). Só LEITURA: monta um parágrafo com a situação da turma
// (mesmos dados da Visão geral) para o professor copiar e colar no Professor On-line. Não grava nada.
// dados = [{ nome, s: ["fim"|"aval"|"and"|"nao"|"ajus"|"bloq" × 6 etapas] }]; etapas = [{ n, titulo }]
const bonito = (n) => String(n || "").toLowerCase().replace(/(^|\s)(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(Da|De|Do|Das|Dos|E)\b/g, (x) => x.toLowerCase());
const lisE = (a) => a.join(", ").replace(/, (E\d+)$/, " e $1");
const ORDEM = ["fim", "aval", "ajus", "and", "nao"];
const ROT = { fim: "concluída", aval: "entregue, aguardando correção", ajus: "em ajuste", and: "em andamento", nao: "não iniciada" };

export function montarTexto(dados, etapas, ativ) {
  const N = dados.length;
  const f = [];
  etapas.forEach((e, j) => {
    const c = { fim: 0, aval: 0, and: 0, nao: 0, ajus: 0, bloq: 0 };
    dados.forEach((d) => { c[d.s[j]] = (c[d.s[j]] || 0) + 1; });
    const nome = "Etapa " + e.n + " (" + e.titulo + ")";
    if (c.bloq === N) { f.push(nome + " ainda não foi liberada"); return; }
    if (c.fim === N) { f.push(nome + " concluída e avaliada por todos os " + N + " alunos"); return; }
    const p = [];
    if (c.fim) p.push(c.fim + " concluída(s)");
    if (c.and) p.push(c.and + " em andamento");
    if (c.aval) p.push(c.aval + " aguardando correção");
    if (c.ajus) p.push(c.ajus + " em ajuste");
    if (c.nao) p.push(c.nao + " ainda não iniciada(s)");
    if (c.bloq) p.push(c.bloq + " bloqueada(s)");
    f.push(nome + ": " + p.join(", "));
  });
  const a = [];
  if (ativ.corr) a.push("corrigiu as entregas pendentes");
  if (ativ.orient) a.push("orientou individualmente os alunos que ainda não iniciaram ou que precisam de ajuste");
  if (ativ.duv) a.push("esclareceu dúvidas coletivas sobre os lançamentos");
  const aula = a.length ? " Nesta aula, o professor " + a.join(" e ") + "." : "";
  let nomes = "";
  if (ativ.nomes) {
    nomes = " Situação por aluno: " + dados.map((d) => {
      const g = {};
      d.s.forEach((x, j) => { if (x !== "bloq") (g[x] = g[x] || []).push("E" + (j + 1)); });
      const partes = ORDEM.filter((k) => g[k]).map((k) => lisE(g[k]) + " " + ROT[k]);
      return bonito(d.nome) + " " + (partes.length ? partes.join("; ") : "sem etapas liberadas");
    }).join(". ") + ".";
  }
  return "Acompanhamento do Projeto Interdisciplinar (Contabilidade Intermediária, Contabilidade Avançada e Análise Gerencial de Balanços) na plataforma digital da turma. Situação em " + new Date().toLocaleDateString("pt-BR") + ", com " + N + " alunos acompanhados: " + f.join("; ") + "." + nomes + aula + " Os prazos das etapas são de referência; entregas fora do prazo são aceitas e apenas sinalizadas ao professor.";
}

export default function TextoDiario({ dados, etapas }) {
  const [ativ, setAtiv] = useState({ corr: true, orient: true, duv: false, nomes: false });
  const [manual, setManual] = useState(null);
  const [msg, setMsg] = useState("");
  const ref = useRef(null);
  const gerado = useMemo(() => montarTexto(dados, etapas, ativ), [dados, etapas, ativ]);
  const texto = manual !== null ? manual : gerado;
  const marcar = (k) => { setAtiv({ ...ativ, [k]: !ativ[k] }); setManual(null); setMsg(""); };
  const copiar = () => {
    let ok = false;
    try { if (navigator.clipboard) { navigator.clipboard.writeText(texto); ok = true; } } catch { /* tenta o outro jeito */ }
    if (!ok && ref.current) { ref.current.select(); try { ok = document.execCommand("copy"); } catch { /* sem cópia */ } }
    setMsg(ok ? "Texto copiado. Cole no Diário de Classe do Professor On-line." : "Selecione o texto e use Ctrl+C.");
  };
  const ck = (k, t) => <label style={{ marginRight: 14, fontSize: 13.5 }}><input type="checkbox" checked={ativ[k]} onChange={() => marcar(k)} /> {t}</label>;
  return (
    <div className="panel no-print" style={{ marginTop: 14 }}>
      <div className="panel-head"><h3>📋 Texto para o Diário de Classe</h3></div>
      <div className="panel-body">
        <p style={{ color: "var(--ink-soft)", fontSize: 13, margin: "0 0 8px" }}>Gerado com a situação da turma hoje (esta Visão geral). Marque o que fez na aula, ajuste se quiser e copie para o Professor On-line. Não grava nada.</p>
        <div style={{ marginBottom: 8 }}>
          {ck("corr", "Corrigi entregas")}{ck("orient", "Orientei individualmente")}{ck("duv", "Esclareci dúvidas coletivas")}
          <span style={{ borderLeft: "1px solid var(--line)", paddingLeft: 12 }}>{ck("nomes", "Incluir situação de cada aluno (com nomes)")}</span>
        </div>
        <textarea ref={ref} rows={8} style={{ width: "100%" }} value={texto} onChange={(e) => setManual(e.target.value)} />
        <div className="btn-row" style={{ marginTop: 8, alignItems: "center" }}>
          <button className="btn" onClick={copiar}>Copiar texto</button>
          <button className="btn secondary" onClick={() => { setManual(null); setMsg("Texto gerado de novo com a situação atual."); }}>Gerar de novo</button>
          {msg && <span style={{ color: "var(--ink-soft)", fontSize: 13 }}>{msg}</span>}
        </div>
      </div>
    </div>
  );
}
