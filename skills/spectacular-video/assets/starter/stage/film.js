// THE FILM'S TIMELINE. Placeholder: replace all of it. 120 BPM, one beat = .5 s.
const FILM={dur:4,cuts:[]};
// U(t) = everything the 3D scene needs at instant t. s: scene number, A..D: free numbers read as uA..uD in scene.glsl,
// ro: camera position, ta: what it looks at (also the focus), cam: [zoom, lens opening]
function U(t){const k=out(t/1.6);return{s:0,A:[.5+1.2*k+.08*t,.9*(1-spr(t-.5,9,6))*(t<2?1:0),mx(-3,3,ss(1.8,2.8,t)),0],ro:[0,1.5,mx(6.4,V?7.4:5.2,k)],ta:[V?.1:.2,.75,0],cam:[V?1.7:2,.03]}}
// texts, written in index.html
function dom(t){lines("t1",t,.8,3.4)}
