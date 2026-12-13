#!/usr/bin/env python3
"""Idempotently apply physical UI to every public content page and real Ninja advertising where absent."""
import argparse, json, re
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
DEPTH="/design-depth.css?v=20261204depth2"
CSS="/arcade-overdrive.css?v=20261204chromatic2"
JS="/arcade-overdrive.js?v=20261204arcade1"
PLAY_CSS="/playroom.css?v=20261213home4"
PLAY_JS="/playroom.js?v=20261213home4"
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
def set_class(s,rel):
 def change(match):
  body=match.group();m=CLASS.search(body)
  if not m:return body[:-1]+' class="mlg-playroom'+(' mlg-minecraft' if rel.startswith('minecraft/') else '')+'">'
  words=[v for v in m.group(2).split() if v not in ('mlg-depth-ui','mlg-overdrive')]
  for v in (('mlg-playroom','mlg-minecraft') if rel.startswith('minecraft/') else ('mlg-playroom',)):
   if v not in words:words.append(v)
  return body[:m.start(2)]+' '.join(words)+body[m.end(2):]
 return BODY.sub(change,s,count=1)
def set_assets(s):
 # Match the phone's browser bar to the white navigation on every route.
 s=re.sub(r'<meta\b[^>]*\bname\s*=\s*["\x27]theme-color["\x27][^>]*>', '',s,flags=re.I)
 # Controls can load independently of publisher scripts below the header.
 s=re.sub(r'(<script\b[^>]*\bsrc=["\x27])(?:/|\.\./)*site-language\.js(?:\?[^"\x27]*)?(["\x27])',r'\g<1>/site-language.js?v=20261213lang2\g<2>',s,flags=re.I)
 # Disconnect historical visual layers, not just cover their colors.
 for exp in (DEPTH_LINK,CSS_LINK,SCRIPT_TAG,PLAY_LINK,PLAY_SCRIPT):
  s=exp.sub('',s)
 # Every public page with the shared header must have a language selector.
 if 'mlg-site-header' in s and not re.search(r'<script\b[^>]*\bsrc=["\x27][^"\x27]*site-language\.js',s,re.I):
  s=HEAD.sub(lambda m:'<script defer src="/site-language.js?v=20261213lang2"></script>'+m.group(),s,count=1)
 s=s.replace('<script defer src="/site-language.js?', '<script async src="/site-language.js?')
 # Keep exactly one theme at the end of head, after all local page styles.
 return HEAD.sub(lambda m:'<meta name="theme-color" content="#ffffff"><link rel="stylesheet" href="'+PLAY_CSS+'"><script async src="'+PLAY_JS+'"></script>'+m.group(),s,count=1)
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
  s=set_assets(set_class(old,rel));s,ad_added=add_ads(s,rel)
  if ad_added:new_ads.append(rel)
  if s!=old:
   stats['modified_pages']+=1;modified.append(rel)
   if not args.check:path.write_text(s,encoding='utf-8')
  if rel.startswith('minecraft/') and 'mlg-minecraft' not in BODY.search(s).group():bad.append(rel)
  if 'mlg-site-header' in s and '/site-language.js?v=20261213lang2' not in s:bad.append(rel)
  if not all(x in s for x in ('mlg-playroom',PLAY_CSS,PLAY_JS)) or (not rel.startswith('admin/') and not ADS.search(s)):bad.append(rel)
 stats['added_publisher_ads']=len(new_ads)
 print(json.dumps({'mode':'check' if args.check else 'apply','stats':dict(stats),'new_ad_pages':new_ads[:60],'changed_examples':modified[:20],'errors':bad[:20]},ensure_ascii=False,indent=2))
 if bad or (args.check and modified):raise SystemExit(1)
if __name__=='__main__':main()
