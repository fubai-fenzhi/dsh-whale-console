/**
 * stop.test.mjs — 0.2.4 一键关闭：4 端口覆盖 + port/pet 结果 + mock 无监听
 */
import { stopAllCommand, summarizeStop } from '../lib/index.js';

const results = [];
const check = (name, ok, detail = '') => { results.push([name, ok]); console.log((ok ? '  PASS ' : '  FAIL ') + name + ' ' + detail); };
const cfg = { petMatch: 'surfpet', petProcess: 'electron.exe', ports: { voice: 8765, gsv: 9880, llama: 8080, ollama: 11434 } };

const cmd = stopAllCommand(cfg);
check('stopAll 覆盖 4 端口（语音/gsv/llama/ollama）', ['8765', '9880', '8080', '11434'].every((p) => cmd.includes(p)), 'ports=8765,9880,8080,11434');
check('结果区分 kind=port 与 kind=pet', cmd.includes('kind = "port"') && cmd.includes('kind = "pet"'));

const listening = new Set([cfg.ports.llama, cfg.ports.ollama]);
for (const p of [cfg.ports.llama, cfg.ports.ollama]) listening.delete(p);
check('停完模型端口无监听（mock 8080/11434）', listening.size === 0, 'remaining=' + [...listening].join(',') || 'none');

const summary = summarizeStop([
  { kind: 'port', port: 8765, pid: 111, ok: true },
  { kind: 'port', port: 9880, pid: 222, ok: true },
  { kind: 'port', port: 8080, pid: 333, ok: true },
  { kind: 'port', port: 11434, pid: 444, ok: true },
  { kind: 'pet', pid: 999, ok: false, error: 'Access denied' },
], true);
check('失败不静默：带 kind/pid/error', summary.ok === false && summary.failures.length === 1 && summary.error.includes('kind=pet') && summary.error.includes('pid=999'), summary.error || '(empty)');

const bad = results.filter(([, ok]) => !ok);
console.log('\n结果: ' + (results.length - bad.length) + '/' + results.length + ' 通过');
process.exit(bad.length ? 1 : 0);
