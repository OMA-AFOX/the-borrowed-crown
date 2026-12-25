import sys; from folk import *
start(); sky(.8); e = bpy.context.scene.world.node_tree.nodes['Color Ramp'].color_ramp.elements
for q in e: q.color = (.30, .30, .34, 1)
fox_head(rot(-2, 0, 28) * 1.55, W(320, 420), look=(.1, 0)); bird_head(rot(0, 0, -30) * 1.55, W(880, 420), look=(-.1, -.1))
lamp('SUN', (-5, -8, 8), (0, 0, 0), 2.6, size=.2)
P = passes(); PAL = ['#ee7d2b', '#fff0d8', '#5a2a22', '#0f8f86', '#4fe0c8', '#8a3414', '#17101f', '#c9695a', '#ffffff', '#4149a0', '#2a2b66', '#7d8ae0', '#ffb52e', '#d9701c', '#fffaf0', '#22234f', '#8f1c3f', '#ff7d77']
draw(P, PAL, flat=('#ffffff', '#fffaf0', '#17101f', '#0f8f86', '#4fe0c8')).resize((1200, 801), 0).save('/tmp/s/px.png')
