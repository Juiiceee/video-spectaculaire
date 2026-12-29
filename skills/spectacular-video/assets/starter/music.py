# Placeholder: replace the parts and effects. How to arrange and mix: the soundtrack skill.
import os,sys;sys.path.insert(0,os.path.expanduser("~/.claude/skills/soundtrack/scripts"));os.makedirs("sounds",exist_ok=True)
from soundtrack import *
m=Mix(4,120,hits=[.5,2],silences=[(0,.5)])
m.part("Landing in LA Synth 01",-21,[(.5,4)],"chords")
m.fx(boom(36),.5,-7);m.fx(glass(84),2,-20)
m.write("sounds/1-test.m4a")
