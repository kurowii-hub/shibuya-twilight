import {play} from './play.js'
import {createDisplay} from './engine.js'
import {heroine} from './hero.js'
import {world,collectibles} from './world.js'
import {ui,$} from './ui.js'
ui()
let display
try{display=createDisplay($('game'))}
catch(error){
 $('load').textContent='WebGL 2 is required. Open this game in a WebGL-enabled browser.'
 throw error
}
const {scene}=display
const updateWorld=world(display),hero=heroine(scene),items=collectibles(scene)
const game=play(display,hero,items)
function frame(now){
 const {worldTime,left,dt}=game.update(now)
 game.draw(dt,()=>updateWorld(worldTime,left))
 $('load').hidden=true;requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
