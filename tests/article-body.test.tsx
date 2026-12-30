import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {ArticleBody} from '../src/presentation/components/article-body';
const rich=(content:unknown[])=>'UMCIHCS_RICH_V1:'+JSON.stringify({type:'doc',content});
test('legacy plain text and structured formatting render safely',()=>{assert.equal(renderToStaticMarkup(<ArticleBody body={'Old article text'}/>),'Old article text');const html=renderToStaticMarkup(<ArticleBody body={rich([{type:'paragraph',content:[{type:'text',text:'Hello',marks:[{type:'bold'},{type:'link',attrs:{href:'javascript:alert(1)'}}]}]}])}/>);assert.match(html,/<strong>Hello<\/strong>/);assert.doesNotMatch(html,/javascript|<a /)});
test('embedded videos allow YouTube only and images reject script URLs',()=>{const html=renderToStaticMarkup(<ArticleBody body={rich([{type:'youtube',attrs:{src:'https://www.youtube.com/watch?v=4XIAWrl4CEI'}},{type:'youtube',attrs:{src:'https://evil.example/embed/4XIAWrl4CEI'}},{type:'image',attrs:{src:'javascript:alert(1)'}}])}/>);assert.match(html,/youtube-nocookie\.com\/embed\/4XIAWrl4CEI/);assert.doesNotMatch(html,/evil\.example|javascript:/)});
