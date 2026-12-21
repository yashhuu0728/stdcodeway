import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';

function tokenizeLine(line, langKey) {
  const tokens = [];
  let pattern;

  if (langKey === 'html') {
    pattern = /(<!--.*?-->)|("[^"]*"|'[^']*')|(<\/?[a-zA-Z0-9-]+|\/?>)|(\s[a-zA-Z-]+(?==))/g;
  } else if (langKey === 'css') {
    pattern =
      /(\/\*.*?\*\/)|(@media|@import|@keyframes|:root|:hover|:has)|("[^"]*"|'[^']*')|(--[a-zA-Z-]+)|([a-zA-Z-]+(?=\s*:))|(#[0-9a-fA-F]{3,8}\b)|(\b\d+(?:\.\d+)?(?:px|rem|em|%|fr|s|ms|vw|vh)?\b)/g;
  } else if (langKey === 'python') {
    pattern =
      /(#.*$)|(f?"(?:\\.|[^"\\])*"|f?'(?:\\.|[^'\\])*')|(\b(?:def|class|return|yield|try|except|finally|raise|for|while|in|if|elif|else|import|from|True|False|None|and|or|not|print|range|len|int|str|list|super|self|ZeroDivisionError)\b)|(\b\d+(?:\.\d+)?\b)/g;
  } else if (langKey === 'cpp') {
    pattern =
      /(\/\/.*$)|(#include\s*<[^>]+>)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b(?:int|float|double|char|bool|void|string|vector|unordered_map|map|auto|template|typename|class|public|private|protected|unique_ptr|make_unique|using|namespace|std|cout|cin|endl|sort|return|if|else|for|while|const|true|false)\b)|(\b\d+(?:\.\d+)?\b)/g;
  } else if (langKey === 'javascript') {
    pattern =
      /(\/\/.*$)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b(?:const|let|var|function|async|await|try|catch|finally|throw|return|for|of|in|if|else|true|false|null|undefined|console|Promise|JSON|document|new|typeof)\b|=>)|(\b\d+(?:\.\d+)?\b)/g;
  } else if (langKey === 'linux') {
    pattern =
      /(#.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b(?:sudo|apt|apt-get|ls|cd|pwd|mkdir|touch|cat|head|tail|wc|cp|mv|rm|rmdir|grep|find|chmod|chown|stat|file|tree|echo|df|free|ps|top|kill|uname|whoami|id|env|export|which|man|ip|ifconfig|ping|netstat|curl|ssh|traceroute|nslookup|dig|tar)\b)|(\s-[a-zA-Z0-9]+|\s>>|\s>|\|)/g;
  } else if (langKey === 'windows') {
    pattern =
      /(REM\s.*$)|("(?:\\.|[^"\\])*")|(\b(?:DIR|CD|CHDIR|CLS|ECHO|TYPE|MD|MKDIR|RD|RMDIR|COPY|XCOPY|ROBOCOPY|MOVE|REN|RENAME|DEL|ERASE|FINDSTR|FIND|FC|ATTRIB|TREE|WHERE|SET|PATH|VER|SYSTEMINFO|TASKLIST|TASKKILL|CHKDSK|SFC|DISKPART|IPCONFIG|PING|TRACERT|NSLOOKUP|NETSH|NETSTAT|ARP)\b)|(\/[a-zA-Z?]+|-[a-zA-Z]+|>>|>)/gi;
  } else if (langKey === 'c') {
    pattern =
      /(\/\/.*$)|(#include\s*<[^>]+>)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b(?:int|float|double|char|void|return|if|else|for|while|const|struct|FILE|malloc|free|fopen|fprintf|fclose|NULL|printf|strlen|strcmp|sizeof)\b)|(\b\d+(?:\.\d+)?\b)/g;
  } else {
    // Java and default C-like
    pattern =
      /(\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(@Override\b|\b(?:public|private|protected|class|extends|implements|super|this|static|void|int|double|float|boolean|char|String|List|ArrayList|HashMap|HashSet|Integer|NumberFormatException|try|catch|finally|new|return|if|else|for|while|true|false|import|System|Math)\b)|(\b\d+(?:\.\d+)?\b)/g;
  }

  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(
        <span key={`t-${idx++}`}>{line.slice(lastIndex, match.index)}</span>
      );
    }

    const text = match[0];
    let cls = 'text-slate-100';

    if (langKey === 'html') {
      if (match[1]) cls = 'text-slate-500 italic';
      else if (match[2]) cls = 'text-emerald-300';
      else if (match[3]) cls = 'text-sky-300';
      else if (match[4]) cls = 'text-purple-300';
    } else if (langKey === 'css') {
      if (match[1]) cls = 'text-slate-500 italic';
      else if (match[2]) cls = 'text-purple-300';
      else if (match[3]) cls = 'text-emerald-300';
      else if (match[4]) cls = 'text-cyan-300';
      else if (match[5]) cls = 'text-sky-300';
      else if (match[6]) cls = 'text-emerald-300';
      else if (match[7]) cls = 'text-amber-300';
    } else if (langKey === 'linux' || langKey === 'windows') {
      if (match[1]) cls = 'text-slate-500 italic';
      else if (match[2]) cls = 'text-emerald-300';
      else if (match[3]) cls = 'text-sky-300 font-semibold';
      else if (match[4]) cls = 'text-amber-300';
    } else {
      const hasInclude = langKey === 'c' || langKey === 'cpp';
      if (match[1]) cls = 'text-slate-500 italic';
      else if (hasInclude && match[2]) cls = 'text-purple-300';
      else if ((hasInclude ? match[3] : match[2])) cls = 'text-emerald-300';
      else if ((hasInclude ? match[4] : match[3])) cls = 'text-purple-300';
      else if ((hasInclude ? match[5] : match[4])) cls = 'text-amber-300';
    }

    tokens.push(
      <span key={`m-${idx++}`} className={cls}>
        {text}
      </span>
    );
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push(<span key={`end-${idx++}`}>{line.slice(lastIndex)}</span>);
  }

  return tokens.length ? tokens : ' ';
}

export default function CodeBlock({ code, filename = 'example', language = 'code' }) {
  const [copied, setCopied] = useState(false);
  const langKey = useMemo(() => {
    const l = language.toLowerCase();
    if (l.includes('python')) return 'python';
    if (l.includes('javascript') || l === 'js') return 'javascript';
    if (l.includes('linux') || l.includes('bash')) return 'linux';
    if (l.includes('windows') || l.includes('cmd')) return 'windows';
    if (l.includes('java')) return 'java';
    if (l.includes('c++') || l === 'cpp') return 'cpp';
    if (l === 'c') return 'c';
    if (l.includes('html')) return 'html';
    if (l.includes('css')) return 'css';
    return 'java';
  }, [language]);

  const highlightedLines = useMemo(
    () => code.split('\n').map((line) => tokenizeLine(line, langKey)),
    [code, langKey]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A] shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className="ml-2 font-mono text-xs text-slate-400">
            {filename}
            <span className="ml-2 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-slate-300">
              {language}
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="custom-scroll overflow-x-auto p-4 text-sm leading-relaxed text-slate-100 sm:p-5">
        <code>
          {highlightedLines.map((lineTokens, i) => (
            <div key={i} className="min-h-[1.5em]">
              {lineTokens}
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
