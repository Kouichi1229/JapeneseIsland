'use client';
import Link from 'next/link';
import type { GrammarItem, Island } from '../../types';
import { useProgress } from '../../hooks/useProgress';

const levelTone: Record<string, string> = { 'pre-jlpt': 'pre', N5: 'n5', N4: 'n4', N3: 'n3', N2: 'n2', N1: 'n1' };

export default function GrammarCard({ grammar, islands, allGrammar }: { grammar: GrammarItem; islands: Island[]; allGrammar: GrammarItem[] }) {
  const related = grammar.relatedIds.map((id) => allGrammar.find((item) => item.id === id)).filter((item): item is GrammarItem => !!item);
  const { progress, markGrammar } = useProgress();
  const learned = progress.completedGrammarIds.includes(grammar.id);
  return <article className="grammar-card panel" id={grammar.id}>
    <header className="grammar-card-heading"><h3>{grammar.pattern}</h3><span className={`jlpt-badge jlpt-${levelTone[grammar.jlptLevel]}`}>{grammar.jlptLevel}</span></header>
    <div className="grammar-tags">{grammar.nuanceTags.map((tag) => <span className="nuance-chip" key={tag}>{tag}</span>)}</div>
    <div className="connection-block"><b>接續方式</b><p>{grammar.connection}</p></div>
    <p className="grammar-explanation">{grammar.explanationZh}</p>
    {grammar.examples.map((example) => <div className="example-row" key={example.japanese}><p className="example-japanese">{example.japanese}</p><p className="example-chinese">{example.chinese}</p><p className="example-context">{example.context}</p></div>)}
    {related.length > 0 && <footer className="related-knowledge"><b>關聯知識</b><div>{related.map((item) => <Link className="related-link" key={item.id} href={`/island/${item.islandId}#${item.id}`}>{item.islandId === grammar.islandId ? '同島近義：' : '前置基礎：'}{islands.find((island) => island.id === item.islandId)?.name} · {item.pattern}</Link>)}</div></footer>}
    <button className={`learned-toggle ${learned ? 'is-learned' : ''}`} onClick={() => markGrammar(grammar.id)}>{learned ? '✓ 已學會' : '標記為已學會'}</button>
  </article>;
}
