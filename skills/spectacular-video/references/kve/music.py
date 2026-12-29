import os,sys;sys.path.insert(0,os.path.expanduser("~/.claude/skills/soundtrack/scripts"))
from soundtrack import *
HIT=[4,4.5,5,5.25,5.5,5.75,6]+[6.125+i*.125 for i in range(12)];O=16000
# the wine drains at 10 and the music sinks with it; it comes back up as the drop falls into the glass at 14
def dive(low,start=O):return [(0,start),(4,start),(7.9,O),(9.8,O),(11.2,low),(12,low),(13.9,7000),(14,O)]
BACK=[(0,0),(9.8,0),(11,-9),(12,-9),(13.75,-2),(14,0)]
V={"1-funk":(48,[("Drop the Funk Electric Piano",-21,[(2,16.6)],"chords",-.15,dive(900,1400),None),("Drop the Funk Bass 01",-19,[(4,16)],"bass",0,dive(420),None),("Drop the Funk Clav",-27,[(6,16)],"chords",.35,dive(700),BACK),("Throwback Funk Beat 01",-18,[(4,16)],"drums",0,dive(600,500),BACK)]),
"2-night":(45,[("Glitter Nights Synth Pad",-23,[(.4,16.8)],"chords",0,dive(1000,900),None),("Glitter Nights Synth Bass 01",-19,[(4,16)],"bass",0,dive(450,700),None),("Glitter Nights Beat",-18,[(5,16)],"drums",0,dive(600,700),BACK),("Glitter Nights Hi-Hat Topper",-31,[(6,16)],"drums",.2,None,BACK)]),
"3-dream":(48,[("Landing in LA Synth 01",-21,[(2,16.8)],"chords",-.1,dive(1100,1000),None),("Landing in LA Bass 01",-19,[(4,16)],"bass",0,dive(450),None),("Landing in LA Synth 02",-26,[(8,16)],"chords",.3,dive(900),BACK),("Doubledown Beat 01",-18,[(5,16)],"drums",0,dive(600,700),BACK)])}
for name,(root,parts) in V.items():
    m=Mix(17,120,hits=[2,8,14],silences=[(0,2),(2,3.75)])
    for n,l,play,role,pan,cut,gain in parts:m.part(n,l,play,role,pan,cut,gain)
    P=lambda i:root+24+12*(i//5)+[0,3,5,7,10][i%5]
    m.fx(sweep(.65,False),1.35,-26);m.fx(boom(root-12),2,-7);m.fx(noise(.9,500,7000,6),2.01,-19);m.fx(plink(root+24,.9),2.02,-17)
    for i in range(8):m.fx(plink(P(5+int(rng.integers(0,8))),.25),2.35+i*.08+rng.random()*.03,-34,rng.uniform(-.7,.7))
    for i,t in enumerate(HIT):m.fx(plink(P([0,2,3,4,5,4,5,3,4,5,6,5,6,7,8,7,8,9,10][i])),t,-18 if i<7 else -22,(i%6-2.5)/4)
    m.fx(sweep(.8,True),7.22,-24);m.fx(boom(root-12),8,-10);m.fx(noise(1.6,150,2200,2.6),8,-22)
    for y in range(1,15):                                  # one tick per year as the cursor crosses the chart (same easing as the picture)
        k=np.linspace(0,1,2001);t=8.75+.75*float(np.interp(y/14,k*k*(3-2*k),k));m.fx(plink(P(9 if y<9 else 7 if y<11 else 5),.2),t,-31,-.6+y*.045)
    m.fx(sweep(1.3,False),9.9,-27);m.fx(plink(P(5),.8),10.55,-20,-.3)
    for i in range(11):m.fx(noise(.03,1800,6000,160),11+i*.0625,-30 if i%3 else -27,.25)
    for j,k in enumerate([3,5,7]):m.fx(plink(P(k),.9),12+j*.0625,-21,.2)
    m.fx(sweep(.9,True),13.12,-28);m.fx(boom(root-12),14,-8);m.fx(noise(.8,400,5000,7),14,-23);m.fx(glass(root+36),14,-21,-.3);m.fx(glass(root+43),14.5,-26,.2)
    m.write(f"sounds/{name}.m4a")
