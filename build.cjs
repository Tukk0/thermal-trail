const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const read = file => fs.readFileSync('src/' + file, 'utf8');
const core = read('levels.js') + read('missions.js') + read('echo.js') + read('coop.js') + read('engine.js');
const runCore = script => vm.runInNewContext(core + '\n' + script, { console, require, performance });

// Compute minimum viable entry heat backwards, including the all-recordings route.
function calculateThresholds() {
  const needs = [10], storyNeeds = [10], localNeeds = [10];
  function minimum(logs, reserve) {
    let lo = 1, hi = 11;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (solve(initial(m * 10), logs, false, reserve)) hi = m;
      else lo = m + 1;
    }
    if (lo === 11) throw new Error('Unreachable route in ' + area.name);
    return lo * 10;
  }
  for (let i = levels.length - 1; i >= 0; i--) {
    configure(i);
    localNeeds.unshift(minimum(false, 10));
    needs.unshift(minimum(false, needs[0]));
    storyNeeds.unshift(minimum(true, storyNeeds[0]));
  }
  return { needs, storyNeeds, localNeeds };
}
const thresholds = runCore('(' + calculateThresholds.toString() + ')()');
const reserves = 'const ' + Object.entries(thresholds)
  .map(([k, v]) => k + '=' + JSON.stringify(v)).join(',') + ';\n';
const admin = process.argv.includes('--admin');
const script = core + reserves + ['sessions.js', 'sectors.js', 'scenery.js', 'campaign.js', 'music.js', 'sound.js', 'effects.js', 'transmissions.js', 'lobby.js', 'echo-ui.js', 'coop-ui.js', 'play.js'].map(read).join('') + (admin ? read('admin.js') : '');
new vm.Script(script);
const mark = read('mark.svg').trim();
const logo = read('logo.svg.in').replace('{{mark}}', () => mark.replace('<svg ', '<svg width="100" height="100" '));
const tracks = ['orbit', 'aurora'].map((name, i) => {
  const data = fs.readFileSync('music/' + name + '.mp3').toString('base64');
  return '<script type="audio/mpeg" id="track' + i + '">' + data + '</script>';
}).join('\n');
const filename = admin ? 'thermal-trail-admin.html' : 'thermal-trail.html';
const html = read('shell.html')
  .replace('{{adminButton}}', admin ? '<button id="adminBtn" class="ghost">Админка</button>' : '')
  .replace('{{devices}}', () => read('devices.svg') + read('scenery.svg'))
  .replace('{{transmission}}', () => read('transmission.html'))
  .replace('{{adminPanel}}', () => admin ? read('admin.html') : '')
  .replace('{{style}}', () => read('game.css') + read('lobby.css') + read('transmission.css') + read('scenery.css') + read('echo.css') + read('coop.css') + (admin ? read('admin.css') : ''))
  .replace('{{cover}}', () => 'data:image/webp;base64,' + fs.readFileSync('src/station.webp').toString('base64'))
  .replace('{{lobby}}', () => read('lobby.html'))
  .replace('{{logo}}', () => logo)
  .replace('{{mark}}', () => mark)
  .replace('{{stars}}', () => read('stars.svg'))
  .replace('{{script}}', () => script)
  .replace('{{tracks}}', () => tracks);

if (process.argv.includes('--test')) {
  assert.ok(html === fs.readFileSync(filename, 'utf8'), 'Rebuild the selected game first');
  const test = file => fs.readFileSync('test/' + file, 'utf8');
  runCore(reserves + test('audit.js'));
  runCore(test('trail-test.js'));
  runCore(test('echo-test.js'));
  runCore(test('coop-test.js'));
  runCore(reserves + test('devices.js'));
  require('./test/player.cjs');
  require('./test/sim.cjs');
} else {
  fs.writeFileSync(filename, html);
}
