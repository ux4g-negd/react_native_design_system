const fs = require('fs');
const path = require('path');

const dir = 'storybook/src/pages';
const files = fs.readdirSync(dir).filter(f => f.endsWith('FlowDoc.tsx'));

for (const file of files) {
  const src = fs.readFileSync(path.join(dir, file), 'utf8');
  console.log('\n========================================');
  console.log('FILE:', file);
  console.log('========================================');

  // 1. Audit Ux4gRadioButton and Ux4gCheckbox
  const reRC = /<(Ux4gRadioButton|Ux4gCheckbox)\b/g;
  let m;
  let badRC = 0;
  while ((m = reRC.exec(src)) !== null) {
    const s = m.index;
    const ln = src.slice(0, s).split('\n').length;
    const c = src.indexOf('/>', s);
    const b = src.slice(s, c + 2);
    const hasSel = /\bselected=/.test(b);
    const hasOnSel = /\bonSelect=/.test(b);
    const hasChk = /\bchecked=/.test(b);
    const hasOnPrs = /\bonPress=/.test(b);
    const hasOnChkChg = /\bonCheckChange=/.test(b);
    const hasStar = /label=["'][^"']*\*/.test(b);
    const hasVal = /\bvalue=/.test(b);
    const hasGrp = /\bgroupValue=/.test(b);
    const hasOnChg = /\bonChanged=/.test(b);
    const isDisabled = /enabled=\{false\}/.test(b);
    const isRadio = m[1] === 'Ux4gRadioButton';
    if (hasSel || hasOnSel || hasChk || hasOnPrs || hasOnChkChg || hasStar || !hasVal || (!hasOnChg && !isDisabled) || (isRadio && !hasGrp)) {
      badRC++;
      console.log(`  [BAD ${m[1]}] L${ln}: val=${hasVal} grp=${hasGrp} onChg=${hasOnChg} | sel=${hasSel} onSel=${hasOnSel} chk=${hasChk} onPrs=${hasOnPrs} onChkChg=${hasOnChkChg} star=${hasStar}`);
    }
  }
  console.log('  Total bad Radio/Checkbox:', badRC);

  // 2. Audit Ux4gInputField / Ux4gDatePicker / Ux4gTextArea with * inside label
  const reField = /<(Ux4gInputField|Ux4gDatePicker|Ux4gTextArea)\b/g;
  let badField = 0;
  while ((m = reField.exec(src)) !== null) {
    const s = m.index;
    const ln = src.slice(0, s).split('\n').length;
    const c = src.indexOf('/>', s);
    const b = src.slice(s, c + 2);
    if (/label=["'][^"']*\*/.test(b)) {
      badField++;
      console.log(`  [STAR IN LABEL ${m[1]}] L${ln}`);
    }
  }
  console.log('  Total star-in-label Input/Date/TextArea:', badField);

  // 3. Audit <Text ...>...</Text> with * not in red
  const lines = src.split('\n');
  let blackStars = 0;
  lines.forEach((l, idx) => {
    if (/<Text[^>]*>[^<]*\*/.test(l) && !/UX4GColors\.red|requiredAsterisk|asterisk|#DC2626|#EF4444|#dc2626|#ef4444|UX4GColors\.danger/i.test(l)) {
      // Ignore comments or regex/code strings outside JSX
      if (!l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.includes('/*')) {
        blackStars++;
        console.log(`  [BLACK STAR TEXT] L${idx + 1}: ${l.trim().slice(0, 120)}`);
      }
    }
  });
  console.log('  Total potential black-star <Text>:', blackStars);
}

