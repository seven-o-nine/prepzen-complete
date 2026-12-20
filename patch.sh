cd /Users/shubamgupta/Documents/interview_prep/interview_app/prepzen-complete

# 1. Install mermaid
npm install mermaid

# 2. Patch ExpandableQuestionDescription.tsx (mermaid SVG render + cleanup)
node - <<'EOF'
const fs = require('fs');
const file = 'src/components/ExpandableQuestionDescription.tsx';
let code = fs.readFileSync(file, 'utf8');

if (!code.includes('mermaid')) {
  code = code.replace(
    "import React, { useState } from 'react';",
    "import React, { useEffect, useRef, useState } from 'react';\nimport mermaid from 'mermaid';"
  );

  code = code.replace(
    "const [activeTab, setActiveTab] = useState<'spec' | 'diagram'>('spec');",
    `const [activeTab, setActiveTab] = useState<'spec' | 'diagram'>('spec');
  const diagramRef = useRef<HTMLDivElement | null>(null);
  const [diagramSvg, setDiagramSvg] = useState<string>('');

  useEffect(() => {
    if (!isOpen || activeTab !== 'diagram' || !question.mermaid_diagram) return;
    let cancelled = false;
    mermaid.initialize({ startOnLoad: false, theme: 'neutral' });
    const renderId = 'pz-mermaid-' + question.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    mermaid
      .render(renderId, question.mermaid_diagram)
      .then(({ svg }) => {
        if (!cancelled) setDiagramSvg(svg);
      })
      .catch(() => {
        if (!cancelled) setDiagramSvg('');
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, activeTab, question.id, question.mermaid_diagram]);`
  );

  code = code.replace(
    /<pre className="mermaid[^"]*">[\s\S]*?<\/pre>/,
    `{diagramSvg ? (
                <div
                  ref={diagramRef}
                  className="rounded-lg bg-white border border-[#dce3d9] p-3 overflow-x-auto [&_svg]:max-w-full [&_svg]:h-auto"
                  dangerouslySetInnerHTML={{ __html: diagramSvg }}
                />
              ) : (
                <pre className="rounded-lg bg-white border border-[#dce3d9] p-3 text-xs overflow-x-auto">
                  {question.mermaid_diagram}
                </pre>
              )}`
  );

  fs.writeFileSync(file, code, 'utf8');
}
EOF

# 3. Wire ExpandableQuestionDescription into QuestionCard.tsx right above "My notes"
node - <<'EOF'
const fs = require('fs');
const file = 'src/components/QuestionCard.tsx';
let code = fs.readFileSync(file, 'utf8');

if (!code.includes('ExpandableQuestionDescription')) {
  code = `import { ExpandableQuestionDescription } from './ExpandableQuestionDescription';\n` + code;
}

// Detect question prop name (question or activeQuestion)
const propMatch = code.match(/\b(activeQuestion|question)\b/);
const qProp = propMatch ? propMatch[1] : 'question';

const target = '<label>My notes';
const idx = code.indexOf(target);
if (idx !== -1) {
  const blockStart = code.lastIndexOf('<', idx);
  const mount = `<ExpandableQuestionDescription question={${qProp}} defaultOpen={false} />\n      `;
  code = code.slice(0, blockStart) + mount + code.slice(blockStart);
}

fs.writeFileSync(file, code, 'utf8');
EOF

# 4. Inspect git diff before building
git diff src/components/QuestionCard.tsx src/components/ExpandableQuestionDescription.tsx

# 5. Build and deploy hosting
npm run build && firebase deploy --only hosting
