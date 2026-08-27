const fs = require('fs');
const dbCode = fs.readFileSync('js/db.js', 'utf8');
const adminCode = fs.readFileSync('admin/admin.js', 'utf8');

const script = `
  let document = {
    getElementById: (id) => { return { innerHTML: '', classList: { add: ()=>{}, remove: ()=>{} }, value: '', focus: ()=>{} } },
    body: { style: {}, appendChild: ()=>{} },
    addEventListener: () => {},
    querySelector: () => { return { classList: { add: ()=>{}, remove: ()=>{} }, textContent: '' } },
    querySelectorAll: () => [],
    createElement: () => { return { classList: { add: ()=>{}, remove: ()=>{} }, querySelector: ()=>{ return {textContent:''}; } } }
  };
  let window = {
    location: { href: '' },
    addEventListener: () => {}
  };
  let localStorage = { getItem: ()=>null, setItem: ()=>{} };
  let sessionStorage = { getItem: ()=>'true', setItem: ()=>{} };
  
  // Wrap db code to capture DB
  ${dbCode}
  
  window.DB = DB;
  
  // Wrap admin code
  ${adminCode}
  
  DB.init();
  openClientModal();
`;

try {
  eval(script);
  console.log('Success');
} catch(e) {
  console.error('ERROR OCCURRED:');
  console.error(e);
}
