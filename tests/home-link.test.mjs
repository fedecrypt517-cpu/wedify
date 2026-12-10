import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync('src/web/app.js','utf8'),texts=readFileSync('src/web/public-texts.js','utf8');

// «/» per chi ha fatto l'accesso apre i progetti: la home del sito è sempre /home (canonical verso /).
test('every "Home" of the public site goes to /home, never to the projects',()=>{
 assert.match(app,/const HOME_BTN='<button class="home-btn" data-nav="\/home"/);
 assert.doesNotMatch(app,/HOME_BTN\.replace\(/);
 assert.match(app,/,hp='\/home';/);
 assert.match(app,/data-nav="\$\{g&&editing\?'\/prova':g\?'\/home':'\/'\}"/);
 assert.doesNotMatch(texts,/data-nav="\/"/);
});
