import { PROBLEM_PRESETS } from '../data/problems';
import { TopicId, TopicParams } from '../types/math';

export interface SharedAppState {
  config: TopicParams;
  progress: number;
  selectedPresetId: string;
  isCustomMode: boolean;
}

const VALID_TOPICS: TopicId[] = [
  'work-pool',
  'percentage',
  'age',
  'river-boat',
  'venn',
  'informatics',
];

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const normalized = b64.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeShareUrl(state: SharedAppState): string {
  const payload = {
    v: 1,
    c: state.config,
    p: Math.round(Math.max(0, Math.min(1, state.progress)) * 1000) / 1000,
    id: state.selectedPresetId,
    m: state.isCustomMode ? 1 : 0,
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  const url = new URL(window.location.href);
  url.searchParams.set('s', encoded);
  return url.toString();
}

export function decodeShareStateFromUrl(): SharedAppState | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('s');
    if (!raw) return null;

    const parsed = JSON.parse(fromBase64Url(raw));
    if (!parsed || typeof parsed !== 'object') return null;

    const cfg = parsed.c as TopicParams | undefined;
    if (
      !cfg ||
      typeof cfg !== 'object' ||
      !VALID_TOPICS.includes(cfg.topic) ||
      !cfg.params ||
      typeof cfg.params !== 'object'
    ) {
      return null;
    }

    // Merge with topic default params to guarantee all required fields exist
    const fallbackPreset = PROBLEM_PRESETS.find((pr) => pr.topic === cfg.topic);
    if (!fallbackPreset) return null;

    const mergedConfig = {
      topic: cfg.topic,
      params: {
        ...fallbackPreset.config.params,
        ...cfg.params,
      },
    } as TopicParams;

    const progress =
      typeof parsed.p === 'number' && Number.isFinite(parsed.p)
        ? Math.max(0, Math.min(1, parsed.p))
        : 0;

    const presetExists = PROBLEM_PRESETS.some((pr) => pr.id === parsed.id);
    const selectedPresetId = presetExists ? String(parsed.id) : fallbackPreset.id;
    const isCustomMode = Boolean(parsed.m);

    return {
      config: mergedConfig,
      progress,
      selectedPresetId,
      isCustomMode,
    };
  } catch {
    return null;
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
