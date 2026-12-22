import json
meta={k:json.load(open(f'/home/claude/v2out/{k}.json')) for k in ['bosses','banim','heroes','mobs','props','ui','tiers']}
open('/home/claude/bezodnia/app/src/main/assets/www/js/artmeta.js','w').write("'use strict';\n// Згенеровано з аркушів Mikadorian (tools/v2/*.py)\nconst ART_META = "+json.dumps(meta,separators=(',',':'))+";\n")
