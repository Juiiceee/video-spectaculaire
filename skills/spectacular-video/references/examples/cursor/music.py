import os,sys;sys.path.insert(0,os.path.expanduser("@SKILLS@/soundtrack/scripts"));os.makedirs("sounds",exist_ok=True)
from soundtrack import *
# the score: typing alone, each landing starts something, the dark one is close and quiet, the crowd and the chase climb, stop = nothing, then the machine reveals itself
E=[(0,1.6),(2.45,2),(2.5,3),(3.9,3),(4.0,1.4),(5.4,1.8),(5.5,2.7),(6.5,2.7),(7.0,3.1),(7.95,3.4),(8.0,4.3),(8.5,5),(9.48,5),(9.5,1),(10.7,1),(10.75,2),(12.4,2.2),(12.5,1.6),(13.9,2.2),(14,4.3),(17.4,4.4),(17.5,4.6),(19.3,4),(19.5,1),(21.75,1)]
HITS=[2.5,4.0,5.5,7.0,9.5,14.0,15.0,16.0,17.5,19.95]
RAMP=[(0,0),(4.65,4.65),(5,5.5),(21.25,21.75)]
typeT=[.12+i*.098 for i in range(15)];TXT="make me a video"
def foley(m,sc):
    f=m.fx
    for i,t in enumerate(typeT):                                  # it types: every letter is a stamp of its own
        if TXT[i]!=" ":f(key(.75),t,-13,-.35+i*.05);f(hit("type",.45,.4),t+.01,-19,-.35+i*.05)
        else:f(hit("plastic",1.7,.6),t,-15,-.3+i*.05)
    f(hit("clay",1.2,.5),1.98,-14);f(whoosh(.5,.35,250,3000,.4),1.98,-14)
    f(hit("glass",3,.9),2.5,-7,.1);f(hit("clay",2,.8),2.5,-5);f(glass(sc[0]+12,1.6),2.5,-19);f(hit("glass",.9,.6),2.62,-22,.3)
    for i in range(5):f(hit("type",.7,.45),2.55+i*.045,-20,-.3+i*.1)
    f(whoosh(.6,.4,300,3400,.5),3.38,-16)
    f(hit("clay",2.2,.7),4.0,-8,.1);f(noise(.05,1200,9000,120),4.0,-13);f(room(1.45,90,260),4.0,-26);f(modal(110,[(1,1,.6),(2,.5,.9),(3,.3,1.2)],1.45)*np.minimum(1,(1.45-T(1.45))*12),4.02,-26)   # the lamp hums
    for i in range(6):f(hit("type",.6,.3),4.06+i*.05,-25,.2-i*.08)
    f(whoosh(.66,.45,140,2200,.5),4.86,-15)
    f(hit("stone",9),5.5,-6);f(boom(26,1),5.5,-8);f(hit("metal",6,.5),5.52,-17);f(slide(.8,31,43),5.58,-12)
    for i in range(14):f(tick(sc[i%len(sc)]+12),5.95+i*.028,-25,rng.uniform(-.6,.6))            # windows light up
    f(whoosh(.5,.9,200,1600),6.5,-12);f(hit("stone",6,.9),6.97,-6);f(boom(29,1),7.0,-7)
    for i in range(34):                                           # the crowd pops up from the centre outwards
        u=i/34;f(plink(sc[int(rng.integers(len(sc)))]+(0,12)[i%2],.12),7.08+1.0*u**.8,-23-5*u,rng.uniform(-.8,.8));f(hit("clay",.6,.5),7.08+1.0*u**.8,-25,rng.uniform(-.8,.8))
    for k in range(3):f(hit("clay",1.6,.6),7.5+k*.5,-15,(-.4,.4,0)[k])
    f(whoosh(.26,.5,300,1800),7.74,-18)
    f(riser(1.4,45),8.08,-9)
    for k,t in enumerate([8.125,8.375]+[8.625+i*.125 for i in range(7)]):f(hit("plastic",1.3,.9),t,-8+k*.4);f(hit("wood",1,.7),t+.01,-13+k*.5)   # eighths, then sixteenths
    for i in range(40):t=8.3+1.18*(i/40)**.75;f(hit(("wood","clay")[i%2],.5+rng.random()*.5,.7),t,-19+7*i/40,rng.uniform(-.9,.9))   # dominoes, denser and denser
    f(hit("stone",6),9.5,1);f(hit("metal",3,.7),9.5,-6);f(boom(24,.35),9.5,-1);f(hit("type",3),9.5,-2)
    for k in range(4):f(key(.75),10.05+k*.075,-10,-.3+k*.1);f(hit('type',.8,.5),10.06+k*.075,-15,-.3+k*.1)   # how?
    f(noise(.06,1500,12000,60),10.75,-9);f(sweep(.7),10.75,-17)
    for i in range(60):f(key(.35),10.75+.7*(i/60)**.7,-23+rng.uniform(-3,3),rng.uniform(-.9,.9))    # the picture turns into characters
    f(hit("type",2.2,.9),11.2,-6)
    f(modal(55,[(1,1,1.6),(2,.6,2),(3.01,.4,2),(5,.2,1.4)],2.6)*np.minimum(1,(2.6-T(2.6))*3),11,-15)   # the machine hums while its insides show
    for i in range(14):f(key(.3),11.45+i*.063,-20,rng.uniform(-.8,.8))
    for i,c in enumerate("now my app"):f(key(.75) if c!=" " else hit("plastic",1.7,.6),12.6+i*.066,-12,-.3+i*.06)
    f(hit("clay",1.2,.5),13.5,-14);f(whoosh(.55,.7,160,3000,.4),13.48,-11)
    f(hit("stone",5),14,-3);f(boom(29,1.2),14,-4);f(hit("glass",4,.6),14,-14);f(plink(sc[0],.5),14.05,-12);f(noise(.25,900,7000,14),14.05,-17)     # it lands as a screen; its film starts
    for k in (0,1):f(hit(('clay','stone')[k],3),15+k,-3);f(boom(31-2*k,.6),15+k,-6);f(hit('type',2),15+k,-8)      # one film after the other, each on its beat
    f(cork(62),16.0,-8,-.2);f(whoosh(.6,.6,220,2600),16.0,-15);f(hit("glass",4,.7),16.36,-9,.1);f(hit("wood",2.4),16.36,-5,.1)
    f(whoosh(.4,.5,250,2600,.5),17.12,-13);f(hit("clay",2,.9),17.5,-3,.3);f(boom(31,.9),17.5,-5)
    for i in range(16):f(hit("type",.6,.4),17.54+i*.026,-18,.5-i*.07)
    f(hit("clay",1,.5),19.2,-18);f(whoosh(.5,.4,250,2600,-.6),19.46,-17);f(hit("clay",1.6,.8),19.95,-8,-.4)
    for i in range(8):f(key(.7),20.06+i*.06,-15,-.4+i*.08)
    for i in range(3):f(tick(sc[0]),20.95+i*.32,-19,.3)
def mix(bpm=120):return Mix(21.25,bpm,ramp=RAMP,hits=HITS,silences=[(0,2.5),(3.9,5.5),(9.5,11.2),(12.3,14),(19,21.75)],energy=E)
UP=[(5.5,9.5),(14,19.4)];only=sys.argv[1:] or ["1","2","3"]
if "1" in only:                                       # hard electro, dry, robotic
    m=mix();m.part("Go Time Beat 01",-16,UP,"drums",start=5.5,fade=(.004,.03));m.part("Go Time Layered Bass",-17,[(2.5,3.95)]+UP+[(12.5,13.5)],"bass",start=5.5,fade=(.004,.05))
    m.part("World Champion Synth",-20,[(7.0,9.5),(14,19.4)],start=7,fade=(.004,.05));m.part("Landing in LA Synth 02",-27,[(4.05,5.45),(10.8,13.8)],key=2,start=4,cut=[(4,700),(10.7,500),(13.8,3000)])
    m.part("Digital Riff Synth",-23,[(2.5,3.95),(14,19.4)],start=2.5,cut=[(2.5,5000),(10.7,600),(14,9000)],fade=(.01,.1));foley(m,[62,65,69,72,74]);m.write("sounds/1-electro.m4a")
if "2" in only:                                       # nothing but drums and matter
    m=mix();m.part("Heavy Toms Break",-17,UP,"drums",start=5.5,fade=(.004,.03));m.part("Indian Dholak Drum 03",-19,[(2.5,3.95),(7,9.5),(14,19.4)],"drums",pan=.25,start=2.5,fade=(.004,.05))
    m.part("Egyptian Nile Darbouka 01",-20,[(5.5,9.5),(14,19.4)],"drums",pan=-.3,start=5.5,fade=(.004,.04));m.part("Remix Shaker 01",-23,[(8.0,9.5),(14,19.4)],"drums",start=8.0)
    m.part("Go Time Layered Bass",-20,[(7.0,9.5),(14,19.4)],"bass",start=7,fade=(.004,.05));foley(m,[62,65,69,72,74]);m.write("sounds/2-drums.m4a")
if "3" in only:                                       # night drive: picked guitar and warm synths, the tempo climbs in the chase
    m=mix([(0,120),(8.0,120),(9.45,138),(9.55,120),(21.75,120)]);m.part("Hyperlapse Guitar",-20,[(2.5,3.95),(5.5,9.5),(14,19.4)],start=2.5,cut=[(2.5,14000),(10.7,500),(14,12000)],fade=(.004,.06))
    m.part("Hyperlapse Synth",-20,UP+[(10.8,13.8)],start=5.5,cut=[(5.5,12000),(10.7,700),(14,12000)],fade=(.004,.06));m.part("Hyperlapse Bass",-18,UP+[(14,14.1)],"bass",start=5.5,fade=(.004,.05))
    m.part("Doubledown Beat 01",-17,UP,"drums",start=5.5,fade=(.004,.03));foley(m,[61,65,68,73,77]);m.write("sounds/3-night-drive.m4a")
