// THE FILM'S TIMELINE. Placeholder: replace all of it. 120 BPM, one beat = .5 s.
const FILM={dur:4,cuts:[],look:{}};
function setup(){type(0,"It runs.",{font:"800 100px Film"})}
// U(t) = the shot at instant t, or a list of shots sharing the picture through `wipe`.
// s: scene number, A..F: free numbers read as uA..uF, ro: camera, ta: what it looks at (and focus), cam: [zoom, lens opening], key/keyc: sun direction+size / colour, look: grading
function U(t){const k=out(t/1.6);return{s:0,ro:[mx(-1.6,.5,k),1.6,V?11:mx(8,6.4,k)],ta:[0,.6,0],cam:[2,.03],key:[-.6,1.1,.8,.05],keyc:[1.5,1.4,1.25]}}
