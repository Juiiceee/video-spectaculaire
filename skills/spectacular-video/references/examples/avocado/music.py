import os,sys;sys.path.insert(0,os.path.expanduser("@SKILLS@/soundtrack/scripts"));os.makedirs("sounds",exist_ok=True)
from soundtrack import *
# the score, written from the picture: tease, NOW, deflate, years fly, breath, the pick, logo, gag
E=[(0,2.6),(2.45,2.8),(2.5,1),(2.98,1.4),(3.0,5),(4.2,4.6),(4.25,1),(5.6,1),(5.75,3.2),(6.9,3.2),(7.1,2.6),(8.9,3.4),(8.96,4.6),(9.4,4.4),(9.9,3.4),(11.35,3.2),(11.5,2.2),(13.1,2.9),(13.25,5),(14.45,4.6),(14.5,2),(15.3,2.4),(15.4,5),(17.7,4.6),(17.75,1),(17.84,2.6),(18.2,1),(19.5,1)]
HITS=[.327,3.0,4.25,10.16,12.29,13.25,15.4,17.75]
def year(y):                                   # second at which the film reaches this year (same easing as film.js)
    v=(y-2010)/16;p=1.7;u=(v/2**(p-1))**(1/p) if v<.5 else 1-((1-v)/2**(p-1))**(1/p);return 7.1+2.35*u
LIFE={"14":(2016,2021,0),"11":(2013,2023,2024),"98":(0,2010.5,0),"15":(2017,0,0),"08":(2011,2016,0),"05":(0,2012,0)}
YR=["14","11","11","11","11","11","85","85","85","14","14",0,0,"98","15","15","15","15","08","08","05"]
def foley(m,scale):
    calm=[(0,.3,-3),(1.2,3,-4),(4.2,5.74,-8),(5.75,9.9,-4),(11.4,13.2,-5),(13.9,15.35,-5),(17.7,19.5,-8)]
    f=lambda x,t,l,p=0:m.fx(x,t,l+next((g for a,b,g in calm if a<=t<b),-1),p)   # quiet passages stay quiet
    f(whoosh(.36,.93,300,2600),-.03,-17,.3);f(hit("fruit",1.5),.327,-3,.35);f(hit("fruit",1,.4),.62,-19,.35)
    f(hit("type",1.6,.8),.40,-10,-.3)
    f(roll(.47,"fruit",[(0,1),(1,.12)]),1.27,-9,-.1);f(whoosh(.35,.3,300,2000,1),1.22,-20)
    f(hit("fruit",.7,.7),1.78,-7,.2);f(squish(.16),1.80,-19,.2)
    f(noise(.10,900,6500,40),2.60,-13);f(squish(.42),2.62,-9);f(whoosh(.42,.75,250,3000),2.60,-15);f(hit("fruit",1.8,.5),3.0,-8)     # the skin gives, it opens
    f(hit("type",3),3.0,-4);f(hit("type",2.2,.8),3.09,-9,.4)
    f(slide(.75,57,43),4.28,-13);f(squish(.7),4.28,-10,-.3);f(hit("type",2,.8),4.25,1,.3)
    f(cork(50),4.80,-13,-.3);f(hit("stone",.8,.8),4.98,-10,-.2);m.fx(roll(.78,"stone",[(0,.2),(.5,.5),(1,1)]),4.97,-6);m.fx(whoosh(.55,.92,120,1800),5.18,-7)
    f(boom(33),5.72,-6);f(hit("wood",3),5.75,-8);f(whoosh(.8,.25,160,2600),5.75,-14)
    n=0
    for i,y in enumerate(YR):                  # each bottle slides in and knocks the wall; a note each time one turns ready
        if not y or y not in LIFE:continue
        a,b,c=LIFE[y]
        if 1<i<6:t=9.26+i*.05;f(hit("glass",1.5,.5),t+.3,-22,(i%6-2.5)*.22);f(hit("wood",.8,.8),t+.3,-12,(i%6-2.5)*.22);continue
        j=(i*7%5)*.13;p=(i%6-2.5)*.22
        if a:t=year(a+j);f(hit("glass",1.5,.5),t+.30,-24,p);f(hit("wood",.8,.8),t+.30,-13,p)
        if b:f(plink(scale[(n*2)%len(scale)]+12*(n//4%2),.5),year(b+j),-20,p);n+=1
        if c:f(glass(scale[i%len(scale)]+12,.9),year(c+j),-22,p)
    f(glass(scale[0]+24,1.6),year(2024),-13,-.2);f(hit("type",1.6,.7),year(2024)+.03,-9)
    f(hit("type",1.6),year(2013)+.2,-9,.2)
    for y in range(2010,2027):f(hit("plastic",.5,.6),year(y),-23)       # the year flips
    f(whoosh(1.0,.45,140,3400),9.70,-10);f(hit("plastic",3,.6),10.06,-12,-.4);f(whoosh(.3,.8,400,3000,-1),9.94,-17);f(hit("type",1.6),10.16,-4,.3);f(hit("plastic",2,.9),10.16,-9,.3)
    for i in range(9):f(plink(scale[i%len(scale)],.18),10.30+i*.055,-17,-.5+i*.1)
    f(whoosh(.55,.6,300,2400),11.43,-17);f(hit("type",1.4,.6),11.75,-13,.4)
    for i in range(5):f(tick(scale[i%len(scale)]+12),11.78+i*.05,-19,-.4+i*.12)
    for i in range(3):f(hit("glass",2.2,.45),12.05+i*.08,-25,-.3)
    f(cork(62),12.29,-5,-.3);f(whoosh(.8,.55,220,2600,.6),12.33,-13)
    f(hit("glass",5,.7),13.25,-13,.1);f(hit("wood",2.6),13.25,-3,.1);f(hit("type",1.2),13.29,-13,.4)
    f(whoosh(.62,.85,200,3600),13.93,-9);f(tick(84),14.5,-14)
    f(cork(55),14.76,-5);f(whoosh(.64,.72,110,2600),14.78,-9);f(boom(31),15.12,-9)
    f(boom(33,.9),15.4,-3);f(hit("metal",2.2,.6),15.4,-15,-.2);f(glass(scale[0]+24,1.8),15.4,-17,-.2);f(hit("type",2.4),15.56,-7,.3)
    f(hit("fruit",1.4,.8),17.75,0,.3);f(hit("type",2.4),17.84,-8,-.3);f(hit("wood",1.2,.7),17.84,-13,-.3);f(tick(72),17.86,-16,-.3)   # the last line lands, dry
    f(slide(.8,52,36),18.48,-13);f(squish(.75),18.46,-7,.3)
RAMP=[(0,0),(6.35,6.35),(7.05,6.7),(9.45,9.1),(10.31,9.42),(11.55,10.66),(11.89,11.35),(12.44,11.9),(12.95,12.2),(17.2,16.45),(17.95,17.45),(20,19.5)]   # same as film.js
def mix(bpm=120):
    m=Mix(20,bpm,ramp=RAMP,hits=HITS,silences=[(2.45,3.0),(4.25,5.75),(11.4,13.25),(14.45,15.4),(17.7,19.5)],energy=E);m.stop(10.05,10.15);return m   # a blink of air before "Kve knows when."
ALL=[(0,2.5),(3,4.25),(5.75,11.45),(13.25,14.5),(15.4,17.75)];BIG=[(3,4.25),(8.0,11.45),(13.25,14.5),(15.4,17.75)]
only=sys.argv[1:] or ["1","2","3"]
if "1" in only:                                # brass funk, slap, loud
    m=mix()
    m.part("Throwback Funk Beat 02",-17,BIG+[(7.1,8.0)],"drums",start=3,fade=(.005,.05));m.part("Throwback Funk Beat 02",-21,[(5.75,7.1)],"drums",start=3,fade=(.005,.02));m.part("Throwback Funk Synth Bass",-19,[p for p in ALL if p[0]!=13.25],"bass",start=3,fade=(.005,.06));m.part("Throwback Funk Synth Bass",-17,[(13.25,14.5)],"bass",start=13.25,fade=(.005,.06))
    m.part("Electric Funk Guitar 01",-20,[(0,2.5),(5.75,11.45),(15.4,17.75)],pan=-.3,start=0,fade=(.005,.06))
    m.part("Glitter Nights Hi-Hat Topper",-21,[(5.75,8.0),(11.45,13.25)],"drums",pan=.2,start=5.75);m.part("Throwback Funk Brass 01",-18,[p for p in BIG if p[0]!=13.25],start=3,fade=(.005,.12));m.part("Throwback Funk Brass 01",-18,[(13.25,14.5)],start=13.25,fade=(.005,.12));foley(m,[69,72,74,76,79]);m.fx(plink(57,.4),18.95,-13);m.write("sounds/1-brass-funk.m4a")
if "2" in only:                                # comedy caper: plucked strings, upright bass, brushes
    m=mix([(0,120),(6.7,120),(9.5,132),(10.5,124),(19.5,120)])
    m.part("Wonderland Pizzicato Strings",-18,ALL+[(11.45,13.25)],start=0,fade=(.005,.12));m.part("Upright Funk Bass 01",-19,[(1.25,2.5)]+BIG+[(7.1,8)],"bass",key=2,start=3,fade=(.005,.06))
    m.part("Clap Clap Beat 01",-20,[(3,4.25),(9.0,11.45),(13.25,14.5),(15.4,17.75)],"drums",start=3,fade=(.005,.05));m.part("Conga Groove 02",-21,[(5.75,11.45),(15.4,17.75)],"drums",pan=.35,start=5.75)
    m.part("Orchestra Strings 27",-22,[(3,4.25),(13.25,14.5),(15.4,17.75)],key=2,start=3);foley(m,[62,65,69,72,74]);m.fx(plink(50,.4),18.95,-13);m.write("sounds/2-caper.m4a")
if "3" in only:                                # Cuban street band
    m=mix(112)
    m.part("Cuban Son Horns 01",-18,BIG,start=3,fade=(.005,.12));m.part("Upright Funk Bass 02",-19,ALL,"bass",start=3,fade=(.005,.06))
    m.part("Cuban Timba Conga 01",-18,ALL+[(11.45,13.25)],"drums",pan=.3,start=0,fade=(.005,.06));m.part("Latin Danza Drumset 01",-18,BIG,"drums",start=3,fade=(.005,.05));m.part("Latin Bembe Cowbell",-25,[(9.0,11.45),(15.4,17.75)],"drums",pan=-.4,start=3)
    m.part("Cuban Son Sax 01",-20,[(5.75,8.0)],start=5.75);foley(m,[60,64,67,69,72]);m.fx(plink(48,.4),18.95,-13);m.write("sounds/3-cuban.m4a")
