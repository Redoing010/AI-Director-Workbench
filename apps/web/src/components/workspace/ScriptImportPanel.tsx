'use client';

import { useState } from 'react';
import { apiPost } from '../../lib/api';

type ImportedScriptResponse = {
  scriptId: string;
  projectId: string;
  title: string;
  sourceFormat: string;
  canonicalText: string;
};

type ParsedScriptResponse = {
  scriptId: string;
  projectId: string;
  shots?: Array<{ shotId: string }>;
};

export function ScriptImportPanel(props: {
  projectId: string;
  onParsed?: ((parsed: ParsedScriptResponse) => void | Promise<void>) | undefined;
}) {
  const [title, setTitle] = useState('未命名剧本');
  const [canonicalText, setCanonicalText] = useState(
    'INT. 办公室 - 夜\n人物停在门口，听见硬币落地，慢慢看向桌上的信封。'
  );
  const [status, setStatus] = useState('等待导入剧本');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);

  async function handleParseScript() {
    const text = canonicalText.trim();

    if (!text) {
      setErrorMessage('请先输入剧本文本');
      setStatus('无法解析空剧本');
      return;
    }

    setIsParsing(true);
    setErrorMessage(null);
    setStatus('正在导入剧本');

    try {
      const imported = await apiPost<ImportedScriptResponse>('/api/scripts/import', {
        projectId: props.projectId,
        title: title.trim() || '未命名剧本',
        sourceFormat: 'plain_text',
        canonicalText: text
      });

      setStatus('正在解析场次、节拍、镜头');
      const parsed = await apiPost<ParsedScriptResponse>(`/api/scripts/${imported.scriptId}/parse`, {});
      await props.onParsed?.(parsed);

      const shotCount = parsed.shots?.length ?? 0;
      setStatus(`已解析 ${shotCount} 个镜头，并刷新项目结构`);
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      setErrorMessage(`解析失败：${message}`);
      setStatus('解析失败，已保留当前输入');
    } finally {
      setIsParsing(false);
    }
  }

  return (
    <section className="script-import-panel" aria-label="剧本导入">
      <div className="script-import-heading">
        <div>
          <p className="eyebrow">剧本入口</p>
          <h2>剧本导入</h2>
        </div>
        <span>{status}</span>
      </div>
      <div className="script-import-fields">
        <label>
          剧本标题
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label>
          剧本文本导入
          <textarea value={canonicalText} onChange={(event) => setCanonicalText(event.target.value)} />
        </label>
      </div>
      <div className="script-import-actions">
        {errorMessage ? <p className="inline-error">{errorMessage}</p> : <p>支持纯文本剧本，解析后进入镜头列表。</p>}
        <button disabled={isParsing} onClick={handleParseScript}>
          {isParsing ? '解析中' : '解析成镜头'}
        </button>
      </div>
    </section>
  );
}
