export type TokenKind =
  | 'plain'
  | 'keyword'
  | 'string'
  | 'comment'
  | 'number'
  | 'decorator'
  | 'type'
  | 'key'
  | 'builtin';

export interface HighlightToken {
  kind: TokenKind;
  text: string;
}

const PYTHON_KEYWORDS = new Set([
  'async', 'await', 'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'in',
  'while', 'try', 'except', 'finally', 'raise', 'with', 'as', 'import', 'from',
  'pass', 'break', 'continue', 'and', 'or', 'not', 'is', 'None', 'True', 'False',
  'lambda', 'yield', 'match', 'case', 'assert', 'global', 'nonlocal', 'del',
]);

const PYTHON_BUILTINS = new Set([
  'str', 'int', 'float', 'bool', 'list', 'dict', 'set', 'tuple', 'any', 'all',
  'len', 'range', 'print', 'isinstance', 'issubclass', 'super', 'enumerate',
  'zip', 'min', 'max', 'sum', 'sorted', 'open', 'type', 'Exception', 'ValueError',
  'RuntimeError', 'PermissionError', 'TimeoutError', 'KeyError',
]);

const DOCKER_KEYWORDS = new Set([
  'FROM', 'WORKDIR', 'COPY', 'RUN', 'ENV', 'EXPOSE', 'CMD', 'ENTRYPOINT',
  'USER', 'ARG', 'HEALTHCHECK', 'AS', 'LABEL',
]);

const SQL_KEYWORDS = new Set([
  'CREATE', 'TABLE', 'PRIMARY', 'KEY', 'TEXT', 'NOT', 'NULL', 'CHECK', 'IN',
  'INTEGER', 'DEFAULT', 'JSONB', 'TIMESTAMPTZ', 'REFERENCES', 'UPDATE', 'SET',
  'WHERE', 'AND', 'OR', 'RETURNING', 'SELECT', 'FROM', 'INSERT', 'INTO',
  'VALUES', 'ON', 'CONFLICT', 'DO', 'NOTHING', 'ALTER', 'ENABLE', 'ROW',
  'LEVEL', 'SECURITY', 'FOR',
]);

export function tokenizeCodeLine(
  line: string,
  language: 'python' | 'json' | 'yaml' | 'dockerfile' | 'bash' | 'sql'
): HighlightToken[] {
  if (line.length === 0) {
    return [{ kind: 'plain', text: ' ' }];
  }

  const tokens: HighlightToken[] = [];
  let i = 0;

  while (i < line.length) {
    // SQL -- comments
    if (language === 'sql' && line[i] === '-' && line[i + 1] === '-') {
      tokens.push({ kind: 'comment', text: line.slice(i) });
      break;
    }

    // Full-line or inline comments for python, yaml, dockerfile, bash
    if (language !== 'json' && language !== 'sql' && line[i] === '#') {
      tokens.push({ kind: 'comment', text: line.slice(i) });
      break;
    }

    // Decorators in Python
    if (language === 'python' && line[i] === '@' && (i === 0 || /\s/.test(line[i - 1]))) {
      let end = i + 1;
      while (end < line.length && /[A-Za-z0-9_.]/.test(line[end])) end++;
      tokens.push({ kind: 'decorator', text: line.slice(i, end) });
      i = end;
      continue;
    }

    // Quoted strings
    if (line[i] === '"' || line[i] === "'") {
      const quote = line[i];
      let end = i + 1;
      while (end < line.length) {
        if (line[end] === '\\' && end + 1 < line.length) {
          end += 2;
          continue;
        }
        if (line[end] === quote) {
          end++;
          break;
        }
        end++;
      }
      const strVal = line.slice(i, end);
      // In JSON, check if followed by colon => key
      let lookahead = end;
      while (lookahead < line.length && line[lookahead] === ' ') lookahead++;
      const isJsonKey = language === 'json' && line[lookahead] === ':';
      tokens.push({ kind: isJsonKey ? 'key' : 'string', text: strVal });
      i = end;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[A-Za-z0-9_]/.test(line[i - 1]))) {
      let end = i;
      while (end < line.length && /[0-9._]/.test(line[end])) end++;
      tokens.push({ kind: 'number', text: line.slice(i, end) });
      i = end;
      continue;
    }

    // Identifiers and keywords
    if (/[A-Za-z_]/.test(line[i])) {
      let end = i;
      while (end < line.length && /[A-Za-z0-9_-]/.test(line[end])) end++;
      const word = line.slice(i, end);

      if (language === 'python') {
        if (PYTHON_KEYWORDS.has(word)) {
          tokens.push({ kind: 'keyword', text: word });
        } else if (PYTHON_BUILTINS.has(word)) {
          tokens.push({ kind: 'builtin', text: word });
        } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word)) {
          tokens.push({ kind: 'type', text: word });
        } else {
          tokens.push({ kind: 'plain', text: word });
        }
      } else if (language === 'dockerfile') {
        if (DOCKER_KEYWORDS.has(word)) {
          tokens.push({ kind: 'keyword', text: word });
        } else {
          tokens.push({ kind: 'plain', text: word });
        }
      } else if (language === 'sql') {
        if (SQL_KEYWORDS.has(word.toUpperCase())) {
          tokens.push({ kind: 'keyword', text: word });
        } else {
          tokens.push({ kind: 'plain', text: word });
        }
      } else if (language === 'yaml') {
        if (line[end] === ':') {
          tokens.push({ kind: 'key', text: word });
        } else if (word === 'true' || word === 'false' || word === 'null') {
          tokens.push({ kind: 'keyword', text: word });
        } else {
          tokens.push({ kind: 'plain', text: word });
        }
      } else if (language === 'json') {
        if (word === 'true' || word === 'false' || word === 'null') {
          tokens.push({ kind: 'keyword', text: word });
        } else {
          tokens.push({ kind: 'plain', text: word });
        }
      } else {
        // bash
        if (['pip', 'uv', 'pytest', 'python', 'python3', 'docker', 'uvicorn', 'export', 'curl'].includes(word)) {
          tokens.push({ kind: 'keyword', text: word });
        } else {
          tokens.push({ kind: 'plain', text: word });
        }
      }
      i = end;
      continue;
    }

    // Accumulate punctuation / whitespace
    let end = i + 1;
    while (
      end < line.length &&
      !/[A-Za-z0-9_"'#@]/.test(line[end])
    ) {
      end++;
    }
    tokens.push({ kind: 'plain', text: line.slice(i, end) });
    i = end;
  }

  return tokens;
}

export function tokenClassName(kind: TokenKind): string {
  switch (kind) {
    case 'keyword':
      return 'text-sky-400 font-medium';
    case 'string':
      return 'text-emerald-300';
    case 'comment':
      return 'text-slate-500 italic';
    case 'number':
      return 'text-amber-300';
    case 'decorator':
      return 'text-violet-300';
    case 'type':
      return 'text-cyan-300';
    case 'key':
      return 'text-sky-300';
    case 'builtin':
      return 'text-indigo-300';
    default:
      return 'text-slate-200';
  }
}
