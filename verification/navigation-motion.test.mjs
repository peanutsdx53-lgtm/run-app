import assert from 'node:assert/strict';
import {direction,nearestItem,GESTURE,bindSlideNavigation,disposeSlideNavigation} from '../ui/navigationMotion.js';
let checks=0;const eq=(a,b)=>{assert.equal(a,b);checks++};
for(const [x,y,want] of [[0,0,'pending'],[11,0,'pending'],[12,0,'horizontal'],[-50,10,'horizontal'],[10,50,'vertical'],[20,20,'pending'],[50,-10,'horizontal'],[0,-12,'vertical'],[13,10,'pending']])eq(direction(x,y),want);
const items=[{center:20,id:'a'},{center:60,id:'b'},{center:100,id:'c'}];
for(const [x,want] of [[-5,'a'],[20,'a'],[39,'a'],[40,'a'],[41,'b'],[60,'b'],[81,'c'],[200,'c']])eq(nearestItem(items,x).id,want);
eq(nearestItem([],0),null);eq(GESTURE.commit,42);
// Deterministic event/state simulation. Not a real browser or device test.
globalThis.window={matchMedia:()=>({matches:false}),innerWidth:390};globalThis.document={documentElement:{classList:{contains:()=>false}}};
class Fake {
 constructor(x=0,y=0,w=60,h=54){this.rect={left:x,top:y,right:x+w,bottom:y+h,width:w,height:h};this.attrs=new Map();this.events={};this.children=[];this.isConnected=true;this.clicks=0;this.style={setProperty:()=>{}};this.ownerDocument={getSelection:()=>({isCollapsed:true})};this.dataset={};}
 addEventListener(k,fn){(this.events[k]??=[]).push(fn)}
 emit(k,props={}){const e={pointerId:1,pointerType:'touch',isPrimary:true,button:0,clientX:30,clientY:27,cancelable:true,target:this,isTrusted:true,detail:1,preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true},...props};for(const fn of this.events[k]??[])fn(e);return e;}
 getBoundingClientRect(){return this.rect} getClientRects(){return [this.rect]} closest(){return null} matches(s){return s.includes('aria-current')&&this.attrs.get('aria-current')==='page'||s.includes('aria-disabled')&&this.attrs.get('aria-disabled')==='true'} contains(el){return el===this||this.children.includes(el)}
 querySelectorAll(s){return s==='[data-slide-preview]'?this.children.filter(el=>el.hasAttribute('data-slide-preview')):this.children;} setAttribute(k,v){this.attrs.set(k,v)} getAttribute(k){return this.attrs.get(k)||null} hasAttribute(k){return this.attrs.has(k)} removeAttribute(k){this.attrs.delete(k)} toggleAttribute(k,v){v?this.setAttribute(k,''):this.removeAttribute(k)} setPointerCapture(){} click(){this.clicks++}
}
function scenario({allow=true,wrap=false,selected=true}={}){const group=new Fake(0,0,180,54);group.children=[new Fake(0),new Fake(60),new Fake(120,wrap?54:0)];if(selected)group.children[0].setAttribute('aria-current','page');group.children.forEach((el,i)=>el.setAttribute('href','#/'+i));bindSlideNavigation(group,{selector:'a',scopeKey:group,allow:()=>allow});return {group,items:group.children};}
function drag(group,from,to,up=to){group.emit('pointerdown',{target:from.target,clientX:from.x,clientY:from.y});group.emit('pointermove',{clientX:to.x,clientY:to.y});group.emit('pointerup',{clientX:up.x,clientY:up.y});}
{
 const {group,items}=scenario();eq(group.hasAttribute('data-slide-indicator'),true);drag(group,{target:items[0],x:30,y:27},{x:150,y:27});eq(items[2].clicks,1);eq(items[0].clicks,0);eq(group.hasAttribute('data-slide-dragging'),false);disposeSlideNavigation(group);
}
for(const opts of [{allow:false},{wrap:true},{selected:false}]){const {group,items}=scenario(opts);drag(group,{target:items[0],x:30,y:27},{x:150,y:27});eq(items[2].clicks,0);disposeSlideNavigation(group);}
{
 const {group,items}=scenario();drag(group,{target:items[0],x:30,y:10},{x:34,y:40});eq(items[1].clicks+items[2].clicks,0);eq(group.emit('click',{target:items[0]}).prevented,true);disposeSlideNavigation(group);
}
{
 const {group,items}=scenario();group.emit('pointerdown',{target:items[0]});group.emit('pointermove',{clientX:150});eq(group.hasAttribute('data-slide-dragging'),true);group.emit('pointercancel');group.emit('pointerup',{clientX:150});eq(items[2].clicks,0);eq(group.hasAttribute('data-slide-dragging'),false);disposeSlideNavigation(group);
}
{
 const {group,items}=scenario();drag(group,{target:items[0],x:30,y:27},{x:150,y:27},{x:150,y:150});eq(items[2].clicks,0);disposeSlideNavigation(group);
}
globalThis.Element=Fake;
{
 const group=new Fake(0,0,180,54),hero=new Fake(0,100,180,150);group.children=[new Fake(0),new Fake(60),new Fake(120)];group.children[0].setAttribute('aria-current','page');group.children.forEach((el,i)=>el.dataset.tab=String(i));
 bindSlideNavigation(group,{selector:'button',scopeKey:group,body:hero});
 hero.emit('pointerdown',{target:hero,clientX:150,clientY:150});hero.emit('pointermove',{clientX:70,clientY:150});hero.emit('pointerup',{clientX:70,clientY:150});eq(group.children[1].clicks,1);eq(group.children[2].clicks,0);
 hero.emit('pointerdown',{target:hero,clientX:15,clientY:150});hero.emit('pointermove',{clientX:100,clientY:150});hero.emit('pointerup',{clientX:100,clientY:150});eq(group.children[1].clicks,1);
 disposeSlideNavigation(group);
}
console.log(`${checks} assertions passed (pure functions + mocked event state; no browser)`);
