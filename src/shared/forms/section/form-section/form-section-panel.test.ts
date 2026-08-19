import { describe, expect, it } from 'vitest';

import { cn } from '@/lib/utils';
import { formSectionPanelClassName } from '@/shared/forms/section/form-section/form-section-panel';

const FRAME_PANEL_BASE = 'px-(--frame-panel-px) py-(--frame-panel-py)';

describe('formSectionPanelClassName', () => {
  it('drops FramePanel padding so FormSectionRow owns its own row spacing', () => {
    const merged = cn(FRAME_PANEL_BASE, formSectionPanelClassName);

    expect(merged).toContain('p-0');
    expect(merged).not.toContain('px-(--frame-panel-px)');
    expect(merged).not.toContain('py-(--frame-panel-py)');
  });

  it('stays overflow-visible so popovers/dropdowns are never clipped', () => {
    expect(formSectionPanelClassName).toContain('overflow-visible');
  });
});
