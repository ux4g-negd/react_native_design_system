const fs = require('fs');
const path = require('path');
const https = require('https');

const emblemSrc = fs.readFileSync('storybook/src/utils/nationalEmblemSource.ts', 'utf8');
const eqIdx = emblemSrc.indexOf('= "');
const endIdx = emblemSrc.lastIndexOf('"');
if (eqIdx === -1 || endIdx <= eqIdx) throw new Error('Could not extract NATIONAL_EMBLEM_SOURCE');
let nationalEmblemJs = JSON.parse(emblemSrc.slice(eqIdx + 2, endIdx + 1));
nationalEmblemJs = nationalEmblemJs
  .replace('import * as React from "react";', "import React from 'react';")
  .replace('import Svg, { Path, SvgProps } from "react-native-svg";', 'import Svg, { Path } from "react-native-svg";')
  .replace('(props: SvgProps)', '(props)');

function publishSnack(name, description, appJs, includeEmblem) {
  return new Promise((resolve, reject) => {
    const code = {
      'App.js': { type: 'CODE', contents: appJs },
    };
    if (includeEmblem) {
      code['NationalEmblem.js'] = { type: 'CODE', contents: nationalEmblemJs };
    }
    // Let useColorScheme() follow the device so the flows can render in dark mode.
    code['app.json'] = {
      type: 'CODE',
      contents: JSON.stringify({ expo: { name, userInterfaceStyle: 'automatic' } }, null, 2),
    };
    const payload = JSON.stringify({
      manifest: {
        sdkVersion: '51.0.0',
        name,
        description,
      },
      code,
      dependencies: {
        'react-native-svg': { version: '*' },
        'expo-document-picker': { version: '*' },
        'expo-image-picker': { version: '*' },
        'ux4g-react-native-components': { version: 'latest' },
      },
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
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            if (res.statusCode === 200 && data.id) {
              resolve(data.id);
            } else {
              reject(new Error('HTTP ' + res.statusCode + ': ' + body));
            }
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

(async () => {
  const dir = 'storybook/src/pages';
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('FlowDoc.tsx'));

  for (const file of files) {
    const filePath = path.join(dir, file);
    const docSrc = fs.readFileSync(filePath, 'utf8');
    const startToken = 'const fullAppCodeString = useMemo';
    const startIdx = docSrc.indexOf(startToken);
    if (startIdx === -1) {
      console.log('SKIP (no fullAppCodeString):', file);
      continue;
    }
    const appStart = docSrc.indexOf('import React', startIdx);
    const closeMemo = docSrc.indexOf('}, []);', appStart);
    const tickEnd = docSrc.lastIndexOf(String.fromCharCode(96), closeMemo);
    const appJs = docSrc.slice(appStart, tickEnd).trim();
    const includeEmblem = appJs.includes('./NationalEmblem');

    const title = file.replace('FlowDoc.tsx', '').replace(/([A-Z])/g, ' $1').trim();
    const name = 'UX4G ' + title + ' Flow';
    const desc = title + ' Service Pattern built with UX4G components (Expo SDK 51)';

    const newId = await publishSnack(name, desc, appJs, includeEmblem);
    const updatedSrc = docSrc.replace(
      /const SNACK_ID = ['"][^'"]+['"];/,
      `const SNACK_ID = '${newId}';`
    );
    fs.writeFileSync(filePath, updatedSrc, 'utf8');
    console.log(`${file} -> ${newId} (emblem=${includeEmblem})`);
  }

  // Update individual scratch publish scripts to 58.0.0 as well
  for (const f of fs.readdirSync('scratch')) {
    if (f.startsWith('publish_') && f.endsWith('_snack.cjs')) {
      const p = path.join('scratch', f);
      const s = fs.readFileSync(p, 'utf8');
      if (s.includes("sdkVersion: '51.0.0'")) {
        fs.writeFileSync(p, s.replace("sdkVersion: '51.0.0'", "sdkVersion: '58.0.0'"), 'utf8');
        console.log('Updated script sdkVersion -> 58.0.0:', f);
      }
    }
  }
})();

