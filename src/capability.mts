/**
 * @file src/capability.mts
 * @description Native Capability entrypoint (`io.github.awesome-os.cap-sectium-browser`).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CHROMIUM_CONTENT_BRIDGE,
  createLumiShell,
  HOST_DEVICE_PRESETS,
  LUMI_QUICK_LINKS,
  renderLumiShellHtml,
  SectiumVirtualFrameShell,
  type LumiShellPortalOptions,
} from './index.mts';

export {
  CHROMIUM_CONTENT_BRIDGE,
  createLumiShell,
  HOST_DEVICE_PRESETS,
  LUMI_QUICK_LINKS,
  renderLumiShellHtml,
  SectiumVirtualFrameShell,
  type LumiShellPortalOptions,
};

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const capabilityManifest = JSON.parse(
  readFileSync(join(root, 'manifest.json'), 'utf8'),
) as Record<string, unknown>;

export function createSectiumBrowserCapability() {
  return {
    'sectium.createShell': () => createLumiShell(),
    'sectium.bridge': () => CHROMIUM_CONTENT_BRIDGE,
    'sectium.hostDevices': () => [...HOST_DEVICE_PRESETS],
    'sectium.quickLinks': () => [...LUMI_QUICK_LINKS],
    'sectium.renderHtml': (options?: LumiShellPortalOptions) => renderLumiShellHtml(options),
  };
}
