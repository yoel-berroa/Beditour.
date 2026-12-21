"""Static multilingual navigation regression: no commercial form interaction."""
from pathlib import Path
from lxml import html
for lang in ('','en/','fr/','pt/','it/','de/'):
 home=html.parse(lang+'index.html')
 for name,other in [('isla-saona','saona-vip-4-playas'),('saona-vip-4-playas','isla-saona')]:
  path=lang+name+'.html';doc=html.parse(path)
  page_url='https://beditours.com/'+lang+name
  assert doc.xpath('//link[@rel="canonical"]/@href')==[page_url],path
  assert len(doc.xpath('//main//a[@href="/'+lang+other+'"]'))==1,path
  assert doc.xpath('//main//*[@id="precios"]'),path
  assert doc.xpath('//main//*[@id="reserve"]' if name=="isla-saona" else '//main//*[@id="bt-start"]'),path
  assert doc.xpath('//main/p/a[@href="#precios"]') if name=='isla-saona' else doc.xpath('//main//a[@href="#precios"]'),path
  home_link=home.xpath('//main//a[@href="/'+lang+name+'"]')
  assert len(home_link)==1 and 'Saona' in home_link[0].text_content(),path
  photos=doc.xpath('//main//img')
  assert all(p.get('loading')=='lazy' for p in photos[1:]) and photos[0].get('fetchpriority')=='high',path
print('12 Saona pages: canonical, reciprocal links, quick price access, original reserve control and image loading OK')
