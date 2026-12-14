"""Render representative public routes at desktop and mobile sizes.
Network-isolated: external ad networks/analytics are blocked during QA;
the real publisher markup remains untouched. This is not an ad-delivery test.
"""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROUTES=[
 ("/minecraft/strategy/","strategy"),("/minecraft/mod-ranking.html","mod-ranking"),("/minecraft/mod-diagnosis.html","mod-quiz"),("/minecraft/server.html","server"),("/minecraft/mods/install.html","mod-guide"),
 ("/minecraft/articles/free-vs-paid.html","article"),("/minecraft/strategy/items/category/tools.html","item-category"),("/minecraft/strategy/rare-mobs/baby-pink-sheep.html","mob-detail"),
 ("/minecraft/strategy/farm-designer/","farm"),("/minecraft/strategy/farm-designer/bamboo.html","farm-detail"),("/minecraft/strategy/slime-chunks/","slime"),("/minecraft/strategy/hardest-items/","hardest"),
 ("/minecraft/strategy/updates/","updates"),("/minecraft/strategy/updates/ver-26-3.html","update-detail"),("/minecraft/tools/stack-calculator.html","stack"),("/minecraft/tools/nether-coordinates.html","nether"),("/minecraft/tools/item-command-search.html","command"),("/minecraft/tools/crash-log-analyzer.html","crash"),("/minecraft/world-development.html","world"),
 ("/","home"),("/minecraft/","minecraft"),("/roblox/","roblox"),("/devices/","devices"),
 ("/minecraft/strategy/items/","items"),("/minecraft/strategy/items/detail/abandoned_camp_map.html","item"),
 ("/minecraft/strategy/rare-mobs/","mobs"),("/minecraft/tools/material-planner.html","materials"),
 ("/roblox/horror-games.html","horror"),("/devices/mice.html","mouse"),("/sitemap.html","search")
]
OUT=Path("playroom-qa");OUT.mkdir(exist_ok=True)
report=[];fatal=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True)
 for size in [(1280,900),(390,844)]:
  context=browser.new_context(viewport={"width":size[0],"height":size[1]},reduced_motion="reduce")
  context.route("**/*",lambda route:route.continue_() if route.request.url.startswith("http://127.0.0.1:8765/") else route.abort())
  page=context.new_page()
  for route,name in ROUTES:
   response=page.goto("http://127.0.0.1:8765"+route,wait_until="domcontentloaded",timeout=30000)
   page.wait_for_selector("body.mlg-playroom")
   page.wait_for_selector(".pr-search-link",timeout=10000)
   page.wait_for_timeout(150)
   data=page.evaluate("""() => {
     const body=document.body,header=document.querySelector('.mlg-site-header');
     const text=document.querySelector('main h1, main h2');
     const computed=e=>e?getComputedStyle(e):null;
     return {theme:body.classList.contains('mlg-playroom'),background:computed(body).backgroundColor,
       header:computed(header)?.backgroundColor,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
       h1:text?.textContent.trim().slice(0,100),
       navCount:document.querySelectorAll('.pr-search-link').length,
       navHref:document.querySelector('.pr-search-link')?.getAttribute('href'),
       adMarkup:!!document.querySelector('[data-admax-id],script[src*="ad-system"],script[src*="top-ad-loader"]'),
       jumpCount:document.querySelectorAll('.pr-jump a').length};
    }""")
   data.update(route=route,width=size[0],status=response.status if response else None)
   # Verify the actual shared language control, rather than just its stylesheet.
   trigger=page.locator(".mlg-lang-trigger")
   trigger.first.wait_for(state="visible",timeout=10000)
   page.wait_for_function("""() => {const e=document.querySelector(".mlg-lang-trigger");return e&&getComputedStyle(e).backgroundColor==="rgb(255, 255, 255)"&&e.getBoundingClientRect().height>=44}""",timeout=10000)
   if trigger.count():
    trigger.first.click()
    menu=page.locator(".mlg-lang-menu")
    options=menu.locator("button[data-lang]")
    assert menu.is_visible() and options.count()==4, (route,"language menu")
    assert trigger.first.bounding_box()["height"]>=44, (route,"language touch target")
    assert options.first.bounding_box()["height"]>=48, (route,"language option target")
    assert menu.evaluate("(e)=>getComputedStyle(e).backgroundColor")=="rgb(255, 255, 255)", (route,"language surface")
    assert menu.locator("button[aria-selected=true]").count()==1
    page.keyboard.press("ArrowDown")
    assert page.evaluate("document.activeElement.matches('.mlg-lang-menu button')")
    page.keyboard.press("Escape")
    assert not menu.is_visible() and trigger.first.evaluate("(e)=>document.activeElement===e")
    data["languageControl"]="passed"
   if route=="/":
    tiles=page.locator(".portal-grid a")
    shortcuts=page.locator(".quick-dock a")
    assert tiles.count()==4 and shortcuts.count()==8
    assert shortcuts.evaluate_all("els=>els.every(e=>{const b=e.getBoundingClientRect();return b.width>=44 && b.height>=44})")
    assert tiles.evaluate_all("els => new Set(els.map(e=>Math.round(e.offsetTop))).size")== (1 if size[0]>900 else 2)
    tiles.first.focus()
    page.keyboard.press("ArrowRight")
    assert tiles.nth(1).evaluate("e=>e===document.activeElement&&e.classList.contains('is-focused')")
    page.keyboard.press("End")
    page.keyboard.press("ArrowDown")
    assert page.evaluate("document.activeElement.matches('.quick-dock a')")
    page.keyboard.press("ArrowUp")
    assert page.evaluate("document.activeElement.matches('.portal-card')")
    page.locator(".pr-search-link").click()
    page.locator(".pr-input").fill("座標")
    page.locator(".pr-result:visible").first.wait_for(timeout=8000)
    assert page.locator(".pr-result:visible").first.evaluate("e=>e.dataset.source.includes('座標')")
    page.keyboard.press("Escape")
    assert page.evaluate("document.activeElement.matches('.pr-search-link')")
    if size[0]==390:
     page.locator(".pr-menu-button").click()
     assert page.locator(".mlg-site-primary").is_visible()
     page.keyboard.press("Escape")
     assert not page.locator(".mlg-site-primary").is_visible()
    data["launcherAndSearch"]="passed"
    tiles.first.focus()
    page.evaluate("window.scrollTo(0,0)")
   if route=="/devices/":
    bounds=page.locator("#categories .dv-grid > .dv-topic").evaluate_all("""els => els.map(e=>{
     const r=e.getBoundingClientRect();
     return {x:r.x,right:r.right,width:r.width,height:r.height};
    })""")
    assert len(bounds)==7 and all(b["x"]>=0 and b["right"]<=size[0]+1 and b["width"]>=230 and 60<b["height"]<600 for b in bounds),bounds
    data["categoryWidths"]=[round(b["width"]) for b in bounds]
   if name in ("strategy","updates"):
    assert page.locator(".mc-news .mu-ver").count()==2, (route,"both stable releases")
    assert page.locator(".mc-news").evaluate("(e)=>e.scrollWidth<=e.clientWidth+1"), (route,"news overflow")
   if name=="updates":
    page.locator("#stable-builds [data-edition=java]").click(timeout=6000)
    assert not page.locator("#bedrock-stable").is_visible() and page.locator("#java-stable").is_visible()
    assert not page.locator("#bedrock-preview").is_visible()
    page.locator("#stable-builds [data-edition=all]").click(timeout=6000)
    assert page.locator("#bedrock-stable").is_visible()
    page.locator("#mu-block").select_option("雪ブロック")
    page.locator("#mu-count").fill("65")
    assert "雪ブロックが68個" in page.locator("#mu-result").inner_text()
    assert "余り3個" in page.locator("#mu-result").inner_text()
    page.locator("#mu-count").fill("0")
    assert page.locator("#mu-count").get_attribute("aria-invalid")=="true"
    page.locator(".mu-kit input").first.check(timeout=6000)
    assert "1 / 5" in page.locator(".mu-progress output").inner_text()
    page.locator("#mu-reset").click(timeout=6000)
    assert "0 / 5" in page.locator(".mu-progress output").inner_text()
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
   if route.startswith("/minecraft/"):
    mc=page.evaluate("""() => {const el=document.querySelector('main :is(.ml-hero,.md-hero,.hero,.rare-hero,.st-hero,.ency-hero,.ency-detail-hero,.fs-hero,.sc-hero,.hard-rank-hero,.upd-hero,.tool-hero,.ml-i-hero,.cl-hero,.wd-hero,.st-detail-head,.ml-article)');return {scope:document.body.classList.contains("mlg-minecraft"),surface:el?getComputedStyle(el).backgroundColor:null,heading:el?.querySelector("h1")?getComputedStyle(el.querySelector("h1")).color:null}}""")
    data["minecraftStyle"]=mc
    if not mc["scope"] or data["background"]!="rgb(235, 235, 235)" or (mc["surface"] is not None and mc["surface"]!="rgb(255, 255, 255)"):
     fatal.append({"route":route,"size":size[0],"style":mc,"background":data["background"]})
   if data["navCount"]!=1 or data["navHref"]!="/sitemap.html#mlg-sitemap-query" or not data["theme"] or data["status"]!=200:fatal.append(data)
   if data["header"]!="rgb(255, 255, 255)":fatal.append({"route":route,"headerMismatch":data["header"],"width":size[0]})
   if data["jumpCount"]:
    page.locator(".pr-jump summary").first.click()
    data["jumpOpened"]=page.locator(".pr-jump").first.get_attribute("open") is not None
    if not data["jumpOpened"]:fatal.append({"route":route,"jump":"not opened"})
    page.locator(".pr-jump summary").first.click()
   page.screenshot(path=str(OUT/f"{name}-{size[0]}.png"),animations="disabled",timeout=15000)
   report.append(data)
  context.close()
 browser.close()
(OUT/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({"pages":report,"fatal":fatal,"note":"External ads and assets intentionally blocked; overflow reported for subsequent fixes."},ensure_ascii=False,indent=2))
if fatal:raise SystemExit(1)
