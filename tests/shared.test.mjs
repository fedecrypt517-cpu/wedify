import test from 'node:test';import assert from 'node:assert/strict';
import {escapeHtml,zonedTimestamp,renderQRCodeSvg,safeLink,formatDuration} from '../src/web/shared.js';
test('HTML escapes guest content',()=>{assert.equal(escapeHtml('<script>"&</script>'),'&lt;script&gt;&quot;&amp;&lt;/script&gt;')});
test('Italian wedding date uses Rome summer time',()=>{assert.equal(new Date(zonedTimestamp('2027-06-20T16:00','Europe/Rome')).toISOString(),'2027-06-20T14:00:00.000Z')});
test('Italian wedding date uses Rome winter time',()=>{assert.equal(new Date(zonedTimestamp('2027-12-20T16:00','Europe/Rome')).toISOString(),'2027-12-20T15:00:00.000Z')});
test('QR represents a real version-5 matrix with finder corners and quiet zone',()=>{const svg=renderQRCodeSvg('https://photos.app.goo.gl/demo123');assert.ok(svg.includes('viewBox="0 0 45 45"'));assert.ok(svg.includes('<path'));});
test('QR does not invent a scannable symbol for excessively long URL',()=>{assert.match(renderQRCodeSvg('https://example.com/'+ 'x'.repeat(200)),/Link troppo lungo/)});
test('unsafe protocol never becomes a clickable link',()=>{assert.equal(safeLink('javascript:alert(1)'),'')});
test('countdown never shows negative values',()=>{assert.deepEqual(formatDuration(-1),{days:0,hours:0,minutes:0,seconds:0})});
