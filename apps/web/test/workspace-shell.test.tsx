// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WorkspaceShell } from '../src/components/workspace/WorkspaceShell';

describe('WorkspaceShell', () => {
  it('renders the Laper-style three-column director workspace', () => {
    render(<WorkspaceShell locale="zh-CN" projectTitle="Director Test" />);

    expect(screen.getByText('Director Test')).toBeTruthy();
    expect(screen.getByText('Script')).toBeTruthy();
    expect(screen.getByText('Shot Lab')).toBeTruthy();
    expect(screen.getByText('QA')).toBeTruthy();
  });
});
