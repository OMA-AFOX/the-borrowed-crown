import pickle, sys; from pixel import *
PAL = ['#ee7d2b', '#fff0d8', '#5a2a22', '#0f8f86', '#4fe0c8', '#a8431a', '#17101f', '#c9695a', '#ffffff', '#35c4b4', '#1c8f8c', '#fdf6e6', '#8f5836', '#5a3520', '#ffd23f', '#c9851f', '#3f479a', '#4149a0', '#2a2b66', '#7d8ae0', '#4f5ab4', '#5a66c4', '#2f3478', '#d8304a', '#ff9a94', '#9a1c3f', '#fffaf0', '#ffb52e', '#d9701c', '#22234f', '#8f1c3f', '#ff7d77']
if __name__ == '__main__': draw(pickle.load(open('/tmp/s/bc.pkl', 'rb')), PAL, flat=('#ffffff', '#17101f', '#0f8f86', '#4fe0c8', '#ff9a94', '#9a1c3f')).save(sys.argv[1])
