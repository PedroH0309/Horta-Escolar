const test=require('node:test');const assert=require('node:assert/strict');
const c=require('../core'),xl=require('../xlsx');
test('generates OOXML ZIP with data and formulas',()=>{const bytes=xl.build(c.makeDemo());assert.ok(bytes.length>2000);assert.equal(bytes[0],0x50);assert.equal(bytes[1],0x4b);assert.equal(bytes[2],0x03);assert.equal(bytes[3],0x04);const source=new TextDecoder().decode(bytes);assert.ok(source.includes('Resumo mensal'));assert.ok(source.includes('Receita líquida'));assert.ok(source.includes('<f>E2*F2</f>'));assert.ok(source.includes('DADOS DESTE ARQUIVO SÃO DEMONSTRATIVOS'));});
test('exports empty dataset without error',()=>{const bytes=xl.build(c.newStore());assert.ok(bytes.length>1000);});
