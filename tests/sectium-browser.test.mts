/**
 * @file tests/sectium-browser.test.mts
 * @description Unit tests for `awesome-os/cap-sectium-browser` Lumi TS shell entrypoint,
 * Chromium `//content` bridge, inline `<script>` syntax, and SemVer-Triplet manifest.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHROMIUM_CONTENT_BRIDGE,
  createLumiShell,
  HOST_DEVICE_PRESETS,
  LUMI_QUICK_LINKS,
  renderLumiShellHtml,
} from '../src/index.mts';
import { capabilityManifest, createSectiumBrowserCapability } from '../src/capability.mts';

test('createLumiShell boots SectiumVirtualFrameShell with Lumi New Tab and tab groups', () => {
  const shell = createLumiShell();
  const groups = shell.listTabGroups();
  assert.ok(groups.some((g) => g.id === 'core'));
  assert.ok(groups.some((g) => g.id === 'web'));
  const stats = shell.getStats();
  assert.equal(stats.totalFrames, 1);
  assert.equal(stats.activeCount, 1);
});

test('CHROMIUM_CONTENT_BRIDGE enforces //content-only shared capabilities (zero //chrome bloat)', () => {
  assert.equal(CHROMIUM_CONTENT_BRIDGE.zeroChromeBloat, true);
  assert.equal(CHROMIUM_CONTENT_BRIDGE.shellEntrypoint, 'lumi-ts-shell');
  assert.equal(CHROMIUM_CONTENT_BRIDGE.contentCapability, 'io.github.awesome-os.cap-chromium-content');
  assert.equal(CHROMIUM_CONTENT_BRIDGE.casLayout, 'v11');
});

test('renderLumiShellHtml emits valid self-contained HTML5 with valid inline script', () => {
  const html = renderLumiShellHtml();
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /Lumi Virtual Frames/);
  assert.match(html, /sectium:\/\/newtab/);
  assert.ok(HOST_DEVICE_PRESETS.length >= 3);
  assert.ok(LUMI_QUICK_LINKS.length >= 5);

  const match = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(match, 'expected inline <script> block');
  assert.doesNotThrow(() => new Function(match[1]!));
});

test('createSectiumBrowserCapability exposes manifest handlers', () => {
  assert.equal(capabilityManifest.id, 'io.github.awesome-os.cap-sectium-browser');
  const cap = createSectiumBrowserCapability();
  assert.equal(cap['sectium.bridge']().zeroChromeBloat, true);
  assert.ok(cap['sectium.hostDevices']().length >= 3);
});
