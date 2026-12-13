#!/usr/bin/env python3
"""Idempotently apply physical UI to every public content page and real Ninja advertising where absent."""
import argparse, json, re
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
DEPTH="/design-depth.css?v=20261204depth2"
CSS="/arcade-overdrive.css?v=20261204chromatic2"
JS="/arcade-overdrive.js?v=20261204arcade1"
PLAY_CSS="/playroom.css?v=20261213a"
PLAY_JS="/playroom.js?v=20261213a"
AD_ID="8f484decc94c10e43e237e6221290bc5"
AD_SLOT=('<aside class="as-slot as-inline-single mlg-auto-placed-ad" aria-label="広告">'
 '<span class="as-slot-label">広告</span><div class="as-ad-content">'
 '<!-- admax --><script src="/ad-review-gate.js" data-admax-id="'+AD_ID+'"></script><!-- admax -->'
 '</div></aside>')
AD_HEAD=('<link rel="stylesheet" href="/ad-system.css">'
 '<script defer src="/ad-config.js"></script>'
 '<script defer src="/ad-system.js"></script>')
BODY=re.compile(r'<body\b[^>]*>',re.I|re.S)
CLASS=re.compile(r'\bclass\s*=\s*(["\x27])(.*?)\1',re.I|re.S)
HEAD=re.compile(r'</head\s*>',re.I)
MAIN=re.compile(r'</main\s*>',re.I)
REDIRECT=re.compile(r'<meta\b[^>]*http-equiv\s*=\s*["\x27]refresh|\blocation\.(?:replace|assign)\s*\(',re.I)
ADS=re.compile(r'ad-review-gate\.js|adm\.shinobi\.jp/s/|/ad-system\.js|\bdata-admax-id\s*=',re.I)
DEPTH_LINK=re.compile(r'<link\b[^>]*\bhref\s*=\s*["\x27][^"\x27]*design-depth\.css[^"\x27]*["\x27][^>]*>',re.I)
CSS_LINK=re.compile(r'<link\b[^>]*\bhref\s*=\s*["\x27][^"\x27]*arcade-overdrive\.css[^"\x27]*["\x27][^>]*>',re.I)
SCRIPT_TAG=re.compile(r'<script\b[^>]*\bsrc\s*=\s*["\x27][^"\x27]*arcade-overdrive\.js[^"\x27]*["\x27][^>]*>\s*</script>',re.I)
PLAY_LINK=re.compile(r'<link\b[^>]*\bhref\s*=\s*["\x27][^"\x27]*playroom\.css[^"\x27]*["\x27][^>]*>',re.I)
PLAY_SCRIPT=re.compile(r'<script\b[^>]*\bsrc\s*=\s*["\x27][^"\x27]*playroom\.js[^"\x27]*["\x27][^>]*>\s*</script>',re.I)
def skip_reason(path,html):
 rel=path.relative_to(ROOT).as_posix()
 if REDIRECT.search(html) or not MAIN.search(html): return 'redirect_fragment'
 if not BODY.search(html) or not HEAD.search(html): return 'invalid_markup'
 return None
def set_class(s):
 def change(match):
  body=match.group();m=CLASS.search(body)
  if not m:return body[:-1]+' class="mlg-depth-ui mlg-overdrive mlg-playroom">'
  words=m.group(2).split()
  for v in ('mlg-depth-ui','mlg-overdrive','mlg-playroom'):
   if v not in words:words.append(v)
  return body[:m.start(2)]+' '.join(words)+body[m.end(2):]
 return BODY.sub(change,s,count=1)
def set_assets(s):
 missing=[]
 for exp,tag in [
  (DEPTH_LINK,'<link rel="stylesheet" href="'+DEPTH+'">'),
  (CSS_LINK,'<link rel="stylesheet" href="'+CSS+'">'),
  (SCRIPT_TAG,'<script defer src="'+JS+'"></script>'),
  (PLAY_LINK,'<link rel="stylesheet" href="'+PLAY_CSS+'">'),
  (PLAY_SCRIPT,'<script defer src="'+PLAY_JS+'"></script>')]:
  if exp.search(s):s=exp.sub(tag,s)
  else:missing.append(tag)
 if missing:s=HEAD.sub(lambda m:'\n'+'\n'.join(missing)+'\n'+m.group(),s,count=1)
 return s
def add_ads(s,rel):
 if rel.startswith('admin/') or ADS.search(s):return s,False
 s=HEAD.sub(lambda m:AD_HEAD+'\n'+m.group(),s,count=1)
 s=MAIN.sub(lambda m:'\n'+AD_SLOT+'\n'+m.group(),s,count=1)
 return s,True
def main():
 p=argparse.ArgumentParser()
 p.add_argument('--check',action='store_true')
 args=p.parse_args()
 stats=Counter();modified=[];new_ads=[];bad=[]
 for path in sorted(ROOT.rglob('*.html')):
  if '.git' in path.parts or 'node_modules' in path.parts:continue
  old=path.read_text(encoding='utf-8');stats['html_total']+=1
  reason=skip_reason(path,old)
  if reason:stats['skipped_'+reason]+=1;continue
  rel=path.relative_to(ROOT).as_posix();stats['eligible_pages']+=1
  s=set_assets(set_class(old));s,ad_added=add_ads(s,rel)
  if ad_added:new_ads.append(rel)
  if s!=old:
   stats['modified_pages']+=1;modified.append(rel)
   if not args.check:path.write_text(s,encoding='utf-8')
  if not all(x in s for x in ('mlg-depth-ui','mlg-overdrive','mlg-playroom',DEPTH,CSS,JS,PLAY_CSS,PLAY_JS)) or (not rel.startswith('admin/') and not ADS.search(s)):bad.append(rel)
 stats['added_publisher_ads']=len(new_ads)
 print(json.dumps({'mode':'check' if args.check else 'apply','stats':dict(stats),'new_ad_pages':new_ads[:60],'changed_examples':modified[:20],'errors':bad[:20]},ensure_ascii=False,indent=2))
 if bad or (args.check and modified):raise SystemExit(1)
if __name__=='__main__':main()
