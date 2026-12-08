import sys
ORDER=['1_core.js','2_map.js','2a_data.js','2b_missions.js','2c_path.js','3_game.js','4_render.js','4a_ground.js','4b_objects.js','4c_units.js','6_kit.js','5b_texts.js','5_ui.js']
out='build/index.html'; repo='__REPO__'
a=sys.argv[1:]
if '--out' in a: out=a[a.index('--out')+1]
if '--repo' in a: repo=a[a.index('--repo')+1]
js='\n'.join(open('src/'+p,encoding='utf-8').read() for p in ORDER)
js=js.replace("https://github.com/__REPO__","https://github.com/"+repo)
open(out.replace('.html','.js'),'w',encoding='utf-8').write(js)
html=open('src/shell.html',encoding='utf-8').read().replace('/*__JS__*/',js)
open(out,'w',encoding='utf-8').write(html)
print(out,len(html))
