export type PromptHistoryVersionInput = {
  promptPackageId: string;
  chinesePrompt: string;
  modelFormats?: Array<{
    format: string;
    label: string;
  }>;
};

export function promptHistoryDisplayLabel(prompt: PromptHistoryVersionInput): string {
  const promptBody = prompt.chinesePrompt.trimStart();

  if (
    prompt.promptPackageId.startsWith('prompt_intake_') ||
    prompt.promptPackageId.startsWith('prompt_creative_intake_') ||
    promptBody.startsWith('【稳定视频提示词】')
  ) {
    return '内容输入稳定提示词';
  }

  return promptHistoryVersionLabel(prompt);
}

export function promptHistoryVersionLabel(prompt: PromptHistoryVersionInput): string {
  const selectedModelFormat =
    prompt.modelFormats?.length === 1 && prompt.modelFormats[0] ? prompt.modelFormats[0] : null;

  if (
    selectedModelFormat &&
    (prompt.promptPackageId.endsWith(`_${selectedModelFormat.format}`) ||
      prompt.chinesePrompt.trimStart().startsWith(`【${selectedModelFormat.label}】`))
  ) {
    return `模型格式版本 · ${selectedModelFormat.label}`;
  }

  if (prompt.promptPackageId.endsWith('_edited')) {
    return '编辑版本';
  }

  return '完整总包';
}
