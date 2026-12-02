const https = require('https');

function testSdk(ver) {
  return new Promise((resolve) => {
    const payload = JSON.stringify({
      manifest: { sdkVersion: ver, name: 'SDK Test' },
      code: {
        'App.js': {
          type: 'CODE',
          contents: "import React from 'react'; import { Text } from 'react-native'; export default () => <Text>Hi</Text>;",
        },
      },
      dependencies: {},
    });
    const req = https.request(
      'https://exp.host/--/api/v2/snack/save',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => {
          console.log(ver, '->', res.statusCode, body.slice(0, 140));
          resolve();
        });
      }
    );
    req.on('error', (e) => {
      console.log(ver, 'ERR:', e.message);
      resolve();
    });
    req.write(payload);
    req.end();
  });
}

(async () => {
  for (const v of ['51.0.0', '52.0.0', '53.0.0', '54.0.0', '55.0.0', '56.0.0', '57.0.0', '58.0.0']) {
    await testSdk(v);
  }
})();

