import {readFileSync} from 'node:fs';
import {parseArgs} from 'node:util';
import {renderProof} from './index.mjs';

try {
  const {values, positionals} = parseArgs({
    allowPositionals: true,
    options: {
      standalone: {type: 'boolean'},
      numprems: {type: 'string'},
      label: {type: 'string'},
    },
  });
  if (positionals.length !== 1 || (values.numprems !== undefined && !/^\d+$/.test(values.numprems))) {
    throw new Error('Usage: node fitch-html/render.mjs proof.json [--numprems N] [--label TEXT] [--standalone]');
  }
  const proof = JSON.parse(readFileSync(positionals[0], 'utf8').replace(/^\uFEFF/, ''));
  const table = renderProof(proof, {
    numprems: values.numprems === undefined ? undefined : Number(values.numprems),
    label: values.label,
  });
  const style = '<style>\n' + readFileSync(new URL('./fitch.css', import.meta.url), 'utf8') + '</style>';
  const credit = '<!-- Fitch notation reference: Kevin C. Klement / Open Logic Project, https://github.com/OpenLogicProject/fitch-checker -->';
  const markup = credit + '\n' + table;
  console.log(values.standalone
    ? '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>Fitch proof</title>\n' + style + '\n</head>\n<body>\n' + markup + '\n</body>\n</html>'
    : style + '\n' + markup);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
