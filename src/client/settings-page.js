import { createElement as h, useEffect, useState } from 'react';
import { defaults, normalize } from '../settings.js';
import { readSettings, subscribe, writeSettings } from '../store.js';

const EFFECTS = [
  ['off', '关闭'], ['snow', '飘雪'], ['sakura', '樱花'], ['rain', '雨滴'],
  ['leaves', '秋叶'], ['fireflies', '萤火'], ['meteor', '流星'], ['dandelion', '蒲公英'],
];
const CLEANERS = [
  ['random', '随机'], ['monk', '小和尚'], ['witch', '小女巫'], ['astronaut', '宇航员'],
  ['snowman', '小雪人'], ['robot', '扫地机器人'], ['cat', '橘猫'], ['shiba', '柴犬'],
  ['panda', '熊猫'], ['penguin', '企鹅'], ['frog', '青蛙'],
  ['whale', '蓝色鲸鱼娘'], ['whaleq', 'Q版鲸鱼娘'], ['whalewinter', '冬装版Q版DeepSeek娘'], ['liang', '梁圣'], ['none', '不出现'],
];

const field = {
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  marginBottom: 16,
  color: 'var(--dsw-alias-label-primary)',
  fontSize: 13,
};
const control = {
  height: 32,
  padding: '0 8px',
  border: '1px solid var(--dsw-alias-border-l2)',
  borderRadius: 8,
  background: 'var(--dsw-alias-bg-layer-1)',
  color: 'var(--dsw-alias-label-primary)',
};

function commit(draft, setDraft) {
  const next = writeSettings(draft);
  setDraft(next ?? readSettings());
}

export function SettingsPage() {
  const [draft, setDraft] = useState(() => readSettings());
  useEffect(() => subscribe(setDraft), []);

  const set = (key, value) => setDraft(current => ({ ...current, [key]: value }));

  return h('div', { style: { maxWidth: 560, padding: '8px 4px 24px' } },
    h('label', { style: field }, '窗景',
      h('select', {
        style: control,
        value: draft.effect,
        onChange: event => commit({ ...draft, effect: event.target.value }, setDraft),
      }, EFFECTS.map(([value, label]) => h('option', { key: value, value }, label)))),
    h('label', { style: field }, `密度 ${draft.density}`,
      h('input', {
        type: 'range', min: 0.1, max: 3, step: 0.1, value: draft.density,
        onChange: event => commit({ ...draft, density: Number(event.target.value) }, setDraft),
      })),
    h('label', { style: field }, `速度 ${draft.speed}`,
      h('input', {
        type: 'range', min: 0.1, max: 3, step: 0.1, value: draft.speed,
        onChange: event => commit({ ...draft, speed: Number(event.target.value) }, setDraft),
      })),
    h('label', { style: field }, `不透明度 ${draft.opacity}`,
      h('input', {
        type: 'range', min: 0, max: 1, step: 0.05, value: draft.opacity,
        onChange: event => commit({ ...draft, opacity: Number(event.target.value) }, setDraft),
      })),
    h('label', { style: { ...field, flexDirection: 'row', alignItems: 'center', gap: 8 } },
      h('input', {
        type: 'checkbox',
        checked: draft.pile,
        onChange: event => commit({ ...draft, pile: event.target.checked }, setDraft),
      }),
      '底部堆积'),
    h('label', { style: field }, '清扫间隔（分钟）',
      h('input', {
        type: 'number', min: 1, max: 60, step: 1, style: control, value: draft.cleanEvery,
        onChange: event => set('cleanEvery', event.target.value === '' ? NaN : Number(event.target.value)),
        onBlur: event => commit({ ...draft, cleanEvery: Number(event.currentTarget.value) }, setDraft),
      })),
    h('label', { style: field }, '清扫小人',
      h('select', {
        style: control,
        value: draft.cleaner,
        onChange: event => commit({ ...draft, cleaner: event.target.value }, setDraft),
      }, CLEANERS.map(([value, label]) => h('option', { key: value, value }, label)))),
    normalize(draft) ? null : h('p', {
      style: { color: 'var(--dsw-alias-label-secondary, var(--dsw-alias-label-primary))', fontSize: 12 },
    }, '请检查密度、速度、不透明度和清扫间隔。'),
  );
}
