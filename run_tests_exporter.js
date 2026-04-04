import fs from 'fs';
let code = fs.readFileSync('sepsis_agent_test_suite.js', 'utf8');
code = code.replace(/function test\(id, name, category, fn\) \{([^\}]*)\}/m, `
function test(id, name, category, fn) {
  const startTime = Date.now();
  let status = "PASS";
  let error = null;
  const initialFailed = failed;
  try {
    fn();
  } catch (e) {
    status = "FAIL";
    error = e.message;
    failed++;
  }
  if (failed > initialFailed) {
    status = "FAIL";
    error = "Assertion failed";
  }
  const elapsed = Date.now() - startTime;
  results.push({ id, name, category, status, error, elapsed });
}
`);
code = code + "\nfs.writeFileSync('output.json', JSON.stringify({passed, failed, total, results: results.filter(r => r.status === 'FAIL')}, null, 2));\n";
fs.writeFileSync('temp_runner.js', code);
