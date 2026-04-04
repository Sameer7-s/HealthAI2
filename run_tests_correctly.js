import fs from 'fs';

const code = fs.readFileSync('sepsis_agent_test_suite.js', 'utf8');

// Quick and dirty execution in the global context
const runner = new Function(`
  const exports = {};
  const module = { exports };
  ${code.replace('module.exports = { results, passed, failed, total };', '')}
  return { results, passed, failed, total };
`);

const { results, passed, failed, total } = runner();
const failures = results.filter(r => r.status === 'FAIL');
fs.writeFileSync('failures.json', JSON.stringify({passed, failed, total, failures}, null, 2));
console.log("Done");
