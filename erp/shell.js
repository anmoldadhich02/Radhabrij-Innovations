const device=document.querySelector('#device');
const expand=document.querySelector('#expand');
function setExpanded(open){
 device.classList.toggle('expanded',open);
 expand.setAttribute('aria-pressed',String(open));
 expand.textContent=open?'Collapse':'Expand';
}
expand.onclick=()=>setExpanded(!device.classList.contains('expanded'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')setExpanded(false)});
const theme=document.querySelector('#theme');
const frame=device.querySelector('iframe');
function applyTheme(){
 frame.contentDocument?.documentElement.classList.toggle('dark-studio',theme.getAttribute('aria-pressed')==='true');
}
theme.onclick=()=>{
 const dark=theme.getAttribute('aria-pressed')!=='true';
 theme.setAttribute('aria-pressed',String(dark));
 theme.textContent=dark?'Light mode':'Dark mode';
 device.classList.toggle('dark',dark);
 applyTheme();
};
frame.addEventListener('load',applyTheme);
