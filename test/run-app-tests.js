// Runs all groups of app tests at the same time, each with its own data folder
const { spawn } = require('child_process');
const path = require('path');
const electron = require('electron');

const runs = ['editor', 'features', 'capture'].map(group => new Promise(resolve => {
  let output = '';
  const child = spawn(electron, [path.join(__dirname, 'app.e2e.js'), group]);
  const timer = setTimeout(() => child.kill(), 60000);
  child.stdout.on('data', d => { output += d; });
  child.stderr.on('data', d => { output += d; });
  child.on('close', code => {
    clearTimeout(timer);
    console.log(`--- ${group} ---\n${output.trim()}`);
    resolve(code === 0);
  });
}));
Promise.all(runs).then(results => process.exit(results.every(Boolean) ? 0 : 1));
