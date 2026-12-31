#!/usr/bin/env python3
# make_source.py <source folder> -o <output folder>      builds a source that a web server can serve as it is
#
# The source folder:
#   source.json                      { "name", "description", "icon": "icon.png" }
#   tweaks/<Name>/package.json       a script tweak (JavaScript for SpringBoard): { "id", "name", "version", ... }
#   tweaks/<Name>/tweak.js           its script
#   tweaks/<Name>/icon.png           optional
#   apptweaks/<Name>/package.json    an app tweak (a .deb injected into the app picked in the Target tab):
#                                    { "id", "name", "version", "author", "description", "section", "deb": "<file in this folder>" }
#   apptweaks/<Name>/*.deb           the Debian package (SmasHLoader.dylib, *.framework, ...)
#   apptweaks/<Name>/icon.png        optional
#
# repo.json gets "packages": script tweaks carry "file" (+ "sha256") to a package JSON holding "script" and "prefs";
# app tweaks carry "deb" (+ "sha256", "size") to the .deb file. Both are relative to repo.json.
import argparse, base64, hashlib, json, os, re, shutil, sys

def die(msg): sys.exit('make_source: ' + msg)
def load(path):
    try: return json.load(open(path, encoding='utf-8'))
    except Exception as e: die(f'{path}: {e}')
def sha256_file(path):
    h = hashlib.sha256(); h.update(open(path, 'rb').read()); return h.hexdigest()

ap = argparse.ArgumentParser(); ap.add_argument('folder'); ap.add_argument('-o', '--out')
a = ap.parse_args()
if not a.out: die('give -o <folder>')
src = load(os.path.join(a.folder, 'source.json'))
if not isinstance(src.get('name'), str): die('source.json needs "name"')
KINDS = {'switch', 'slider', 'text', 'choice', 'note'}
INDEX = ('id', 'name', 'version', 'author', 'description', 'section', 'only', 'app')
out = a.out
os.makedirs(os.path.join(out, 'packages'), exist_ok=True); os.makedirs(os.path.join(out, 'icons'), exist_ok=True)
os.makedirs(os.path.join(out, 'debs'), exist_ok=True)
repo = {'name': src['name'], 'description': src.get('description', ''), 'packages': []}
src_icon = os.path.join(a.folder, src.get('icon', 'icon.png'))
if os.path.isfile(src_icon): shutil.copyfile(src_icon, os.path.join(out, 'icon.png')); repo['icon'] = 'icon.png'
seen = set()

# ---- script tweaks (JavaScript) ----
tdir = os.path.join(a.folder, 'tweaks')
for name in sorted(os.listdir(tdir)) if os.path.isdir(tdir) else []:
    d = os.path.join(tdir, name)
    if not os.path.isfile(os.path.join(d, 'package.json')): continue
    p = load(os.path.join(d, 'package.json'))
    for k in ('id', 'name', 'version'):
        if not isinstance(p.get(k), str) or not p[k]: die(f'{name}/package.json needs "{k}" (text)')
    if p['id'] in seen: die(f'{name}: the id {p["id"]} is used twice')
    seen.add(p['id'])
    js = os.path.join(d, 'tweak.js')
    if not os.path.isfile(js): die(f'{name}: no tweak.js')
    body = {k: p[k] for k in INDEX if k in p}; body['prefs'] = p.get('prefs', []); body['script'] = open(js, encoding='utf-8').read()
    data = json.dumps(body, ensure_ascii=False, indent=1).encode('utf-8')
    rel = f'packages/{p["id"]}-{p["version"]}.json'; open(os.path.join(out, rel), 'wb').write(data)
    e = {k: p[k] for k in INDEX if k in p}; e['file'] = rel; e['sha256'] = hashlib.sha256(data).hexdigest()
    icon = os.path.join(d, 'icon.png')
    if os.path.isfile(icon): shutil.copyfile(icon, os.path.join(out, 'icons', p['id'] + '.png')); e['icon'] = f'icons/{p["id"]}.png'
    repo['packages'].append(e)

# ---- app tweaks (.deb for Documents/tweaks) ----
adir = os.path.join(a.folder, 'apptweaks')
for name in sorted(os.listdir(adir)) if os.path.isdir(adir) else []:
    d = os.path.join(adir, name)
    if not os.path.isfile(os.path.join(d, 'package.json')): continue
    p = load(os.path.join(d, 'package.json'))
    for k in ('id', 'name', 'version', 'deb'):
        if not isinstance(p.get(k), str) or not p[k]: die(f'{name}/package.json needs "{k}" (text)')
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]{0,99}', p['id']): die(f'{name}: bad id')
    if not re.fullmatch(r'[A-Za-z0-9._+-]+\.deb', p['deb']): die(f'{name}: "deb" must be a .deb file name in this folder')
    if p['id'] in seen: die(f'{name}: the id {p["id"]} is used twice')
    seen.add(p['id'])
    deb = os.path.join(d, p['deb'])
    if not os.path.isfile(deb): die(f'{name}: no {p["deb"]}')
    shutil.copyfile(deb, os.path.join(out, 'debs', p['deb']))
    e = {k: p[k] for k in INDEX if k in p}
    e['section'] = p.get('section') or 'App tweaks'
    e['kind'] = 'apptweak'
    e['deb'] = f'debs/{p["deb"]}'
    e['sha256'] = sha256_file(deb)
    e['size'] = os.path.getsize(deb)
    icon = os.path.join(d, 'icon.png')
    if os.path.isfile(icon): shutil.copyfile(icon, os.path.join(out, 'icons', p['id'] + '.png')); e['icon'] = f'icons/{p["id"]}.png'
    repo['packages'].append(e)

if not repo['packages']: die('no tweak found in ' + a.folder)
json.dump(repo, open(os.path.join(out, 'repo.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{out}/repo.json: {len(repo["packages"])} tweak(s): ' + ', '.join(p["name"] + " (" + p.get("kind", "script") + ")" for p in repo['packages']))
