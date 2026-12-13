import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createWorld,setWorldMode,updateWorld} from './world.js';
import {createRider,updateRider,triggerJump,triggerBell,openBeak,updateFeed} from './rider.js';
import {createFX,updateFX,dustBurst,splashBurst,feedFish} from './fx.js';

const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xe5b184,24,110);const camera=new THREE.PerspectiveCamera(46,innerWidth/innerHeight,.1,180);camera.position.set(8.2,4.8,10.1);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;document.getElementById('app').prepend(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,2.05,0);controls.enableDamping=true;controls.dampingFactor=.065;controls.minDistance=7;controls.maxDistance=19;controls.maxPolarAngle=Math.PI*.48;controls.minPolarAngle=.55;controls.enablePan=false;
const world=createWorld(scene);const rider=createRider();scene.add(rider.root);const fx=createFX(scene);setWorldMode(world,1);rider.bike.userData.headLight.intensity=0;
const ui={speed:document.getElementById('speedValue'),distance:document.getElementById('distanceValue'),fish:document.getElementById('fishValue'),mult:document.getElementById('multiplierValue'),weather:document.getElementById('weatherLabel'),dot:document.getElementById('weatherDot'),toast:document.getElementById('toast'),slider:document.getElementById('speedSlider'),pause:document.getElementById('pauseBtn'),sound:document.getElementById('soundBtn')};
let multiplier=1,paused=false,distance=0,fishCount=0,weather=1,view=0;const clock=new THREE.Clock();let toastTimer=0;
function toast(msg){ui.toast.textContent=msg;ui.toast.classList.add('show');toastTimer=2.1}
const weatherNames=['晴朗海风','加州日落','星空夜航'];
function setWeather(){weather=(weather+1)%3;setWorldMode(world,weather);rider.bike.userData.headLight.intensity=weather===2?3.8:0;ui.weather.textContent=weatherNames[weather];ui.dot.style.background=weather===2?'#9fbaff':weather===0?'#9de9f0':'#ffb65e';scene.fog.color.set(weather===2?0x0a1832:weather===0?0x93c7d1:0xe5b184);scene.fog.near=weather===2?30:24;toast(weatherNames[weather]+' · 海岸线已换上新光线')}
function setView(){view=(view+1)%4;const poses=[[8.2,4.8,10.1],[11,3.2,1.2],[4.6,3.0,6.7],[0,12,7.5]];camera.position.set(...poses[view]);controls.target.set(0,2.0,0);toast(['经典三分之四','侧面明信片','车头特写','环绕航拍'][view])}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))}addEventListener('resize',resize);
ui.slider.addEventListener('input',()=>{multiplier=parseFloat(ui.slider.value);ui.mult.textContent=multiplier.toFixed(1)+'×'});
ui.pause.addEventListener('click',()=>{paused=!paused;ui.pause.innerHTML=paused?'▶ <span>继续</span>':'Ⅱ <span>暂停</span>';toast(paused?'海风暂停了':'继续向前骑行')});
document.getElementById('bellBtn').addEventListener('click',()=>{fx.audio.bell();triggerBell(rider);toast('叮铃铃 · 海鸥都回头了')});
document.getElementById('jumpBtn').addEventListener('click',()=>{triggerJump(rider);fx.audio.splash();dustBurst(fx,new THREE.Vector3(0,.12,-.3));toast('飞跃浪花！')});
document.getElementById('feedBtn').addEventListener('click',()=>{if(!fx.fishActive&&rider.feed<=0){feedFish(fx);openBeak(rider);fx.audio.pelican();toast('小鱼飞向鹈鹕的喉囊');}});
document.getElementById('weatherBtn').addEventListener('click',setWeather);document.getElementById('viewBtn').addEventListener('click',setView);ui.sound.addEventListener('click',()=>{const on=fx.audio.toggle();ui.sound.classList.toggle('sound-off',!on);toast(on?'音效已开启':'音效已关闭')});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(!paused){distance+=dt*multiplier*5.2;updateWorld(world,dt,multiplier);updateRider(rider,dt,multiplier);updateFX(fx,dt,multiplier);if(updateFeed(rider,dt)){fishCount++;ui.fish.textContent=fishCount;fx.audio.pelican();splashBurst(fx,new THREE.Vector3(0,2.7,.35));toast('接住了！新鲜小鱼 +1')}}controls.update();renderer.render(scene,camera);ui.speed.textContent=(18.4*multiplier).toFixed(1);ui.distance.textContent=distance<1000?Math.floor(distance): (distance/1000).toFixed(1)+'k';if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)ui.toast.classList.remove('show')}}animate();
