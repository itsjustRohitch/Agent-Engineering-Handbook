import type {
  ArchitectureDiagram,
  ChapterData,
  EssentialConcept,
  FrameworkProfile,
  GlossaryEntry,
  InterviewQuestion,
  SearchResultItem,
} from '../types/curriculum';

export interface SearchCorpus {
  chapters: ChapterData[];
  glossary: GlossaryEntry[];
  frameworks: FrameworkProfile[];
  interviews: InterviewQuestion[];
  concepts: EssentialConcept[];
  diagrams: ArchitectureDiagram[];
}

function scoreMatch(query: string, primary: string, secondary: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;

  const p = primary.toLowerCase();
  const s = secondary.toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);

  let score = 0;
  if (p === q) score += 120;
  else if (p.startsWith(q)) score += 85;
  else if (p.includes(q)) score += 60;

  if (s.includes(q)) score += 25;

  if (terms.length > 1) {
    let matchedTerms = 0;
    for (const t of terms) {
      if (p.includes(t)) {
        score += 18;
        matchedTerms++;
      } else if (s.includes(t)) {
        score += 8;
        matchedTerms++;
      }
    }
    if (matchedTerms === terms.length) score += 20;
  }

  return score;
}

export function searchHandbook(
  query: string,
  corpus: SearchCorpus,
  filterType: SearchResultItem['type'] | 'all' = 'all',
  limit = 30
): SearchResultItem[] {
  const q = query.trim();
  if (!q) return [];

  const results: SearchResultItem[] = [];

  if (filterType === 'all' || filterType === 'chapter' || filterType === 'security' || filterType === 'code') {
    for (const ch of corpus.chapters) {
      if (filterType === 'all' || filterType === 'chapter') {
        const bodyText = [
          ch.subtitle,
          ch.whyItExists,
          ...ch.sections.map((s) => `${s.title} ${s.paragraphs.join(' ')}`),
          ...ch.keyTakeaways,
        ].join(' ');
        const sc = scoreMatch(q, `Chapter ${ch.number}: ${ch.title}`, bodyText);
        if (sc > 0) {
          results.push({
            id: `ch-${ch.id}`,
            type: 'chapter',
            title: `Chapter ${ch.number}: ${ch.title}`,
            subtitle: `${ch.partLabel} · ${ch.subtitle}`,
            chapterId: ch.id,
            score: sc,
          });
        }
      }

      if (filterType === 'all' || filterType === 'code') {
        for (const ex of ch.codeExamples) {
          const sc = scoreMatch(q, ex.title, `${ex.summary} ${ex.code}`);
          if (sc > 0) {
            results.push({
              id: `code-${ch.id}-${ex.id}`,
              type: 'code',
              title: ex.title,
              subtitle: `Ch ${ch.number} · ${ex.language.toUpperCase()} · ${ex.summary}`,
              chapterId: ch.id,
              sectionAnchor: `code-${ex.id}`,
              score: sc,
            });
          }
        }
      }

      if (filterType === 'all' || filterType === 'security') {
        const secText = ch.securityImplications.join(' ');
        const sc = scoreMatch(q, `${ch.title} Security`, secText);
        if (sc > 0 && ch.securityImplications.length > 0) {
          results.push({
            id: `sec-${ch.id}`,
            type: 'security',
            title: `Security: ${ch.title}`,
            subtitle: ch.securityImplications[0],
            chapterId: ch.id,
            sectionAnchor: 'security-implications',
            score: sc + (ch.number === 17 ? 20 : 0),
          });
        }
      }
    }
  }

  if (filterType === 'all' || filterType === 'glossary') {
    for (const g of corpus.glossary) {
      const sc = scoreMatch(q, g.term, `${g.definition} ${g.technicalExplanation} ${g.category}`);
      if (sc > 0) {
        results.push({
          id: `gloss-${g.id}`,
          type: 'glossary',
          title: g.term,
          subtitle: `${g.category} · ${g.definition}`,
          chapterId: 'ch-24',
          sectionAnchor: g.id,
          score: sc,
        });
      }
    }
  }

  if (filterType === 'all' || filterType === 'framework') {
    for (const fw of corpus.frameworks) {
      const sc = scoreMatch(q, fw.name, `${fw.whatItIs} ${fw.corePhilosophy} ${fw.abstractions.join(' ')}`);
      if (sc > 0) {
        results.push({
          id: `fw-${fw.id}`,
          type: 'framework',
          title: fw.name,
          subtitle: `${fw.category} · ${fw.whatItIs}`,
          chapterId: 'ch-12',
          sectionAnchor: fw.id,
          score: sc,
        });
      }
    }
  }

  if (filterType === 'all' || filterType === 'diagram') {
    for (const diag of corpus.diagrams) {
      const nodeText = diag.nodes.map((n) => `${n.label} ${n.explanation}`).join(' ');
      const sc = scoreMatch(q, diag.title, `${diag.summary} ${nodeText}`);
      if (sc > 0) {
        results.push({
          id: `diag-${diag.id}`,
          type: 'diagram',
          title: diag.title,
          subtitle: `Architecture Diagram · ${diag.summary}`,
          chapterId: 'ch-25',
          sectionAnchor: diag.id,
          score: sc,
        });
      }
    }
  }

  if (filterType === 'all' || filterType === 'concept') {
    for (const c of corpus.concepts) {
      const sc = scoreMatch(q, c.name, `${c.summary} ${c.whyAgentRelevant}`);
      if (sc > 0) {
        results.push({
          id: `concept-${c.id}`,
          type: 'concept',
          title: c.name,
          subtitle: `${c.category} · ${c.summary}`,
          chapterId: 'ch-23',
          sectionAnchor: c.id,
          score: sc,
        });
      }
    }
  }

  if (filterType === 'all' || filterType === 'interview') {
    for (const iq of corpus.interviews) {
      const sc = scoreMatch(q, iq.question, iq.answer);
      if (sc > 0) {
        results.push({
          id: `iq-${iq.id}`,
          type: 'interview',
          title: iq.question,
          subtitle: `${iq.difficulty} Interview Question`,
          chapterId: 'ch-26',
          sectionAnchor: iq.id,
          score: sc,
        });
      }
    }
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
