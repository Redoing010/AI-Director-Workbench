'use client';

export type PromptVersionDiffInput = {
  historical: {
    qaStatus: string;
    modelName: string;
    lockedFieldsLabel: string;
    chinesePrompt: string;
  };
  current: {
    qaStatus: string;
    modelName: string;
    lockedFieldsLabel: string;
    chinesePrompt: string;
  };
};

function firstUniquePromptLine(source: string, comparison: string, fallback: string): string {
  const comparisonLines = new Set(
    comparison
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  );
  const uniqueLine =
    source
      .split('\n')
      .map((line) => line.trim())
      .find((line) => line.length > 0 && !line.startsWith('【') && !comparisonLines.has(line)) ?? fallback;

  return uniqueLine.length > 120 ? `${uniqueLine.slice(0, 120)}...` : uniqueLine;
}

export function buildPromptVersionDiffSummary(input: PromptVersionDiffInput): string[] {
  return [
    `QA：${input.historical.qaStatus} → ${input.current.qaStatus}`,
    `模型：${input.historical.modelName} → ${input.current.modelName}`,
    `锁定字段：${input.historical.lockedFieldsLabel} → ${input.current.lockedFieldsLabel}`,
    `正文长度：${input.historical.chinesePrompt.length} → ${input.current.chinesePrompt.length}`,
    `历史新增关键行：${firstUniquePromptLine(
      input.historical.chinesePrompt,
      input.current.chinesePrompt,
      '无明显历史独有关键行'
    )}`,
    `当前新增关键行：${firstUniquePromptLine(
      input.current.chinesePrompt,
      input.historical.chinesePrompt,
      '无明显当前独有关键行'
    )}`
  ];
}

export function PromptVersionDiffSummary(props: { diff: PromptVersionDiffInput }) {
  const summaryLines = buildPromptVersionDiffSummary(props.diff);

  return (
    <section aria-label="版本差异摘要" className="prompt-version-diff-summary">
      <h4>差异摘要</h4>
      <ul>
        {summaryLines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}
