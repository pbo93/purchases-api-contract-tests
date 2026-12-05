module.exports = {
  spec: 'test/**/*.test.js',
  timeout: 10000,
  reporter: 'mochawesome',
  'reporter-option': ['reportDir=reports', 'reportFilename=relatorio-testes', 'html=true', 'json=true'],
};
