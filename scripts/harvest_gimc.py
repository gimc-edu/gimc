#!/usr/bin/env python3
"""Low-rate harvester for publicly accessible GIMC teacher/result listing pages.
Outputs review-only JSON and source text; never publishes to Supabase or accesses private student records.
"""
import argparse, json, re, time
from pathlib import Path
from urllib.request import Request, urlopen
from html.parser import HTMLParser
from urllib.parse import urljoin
BASE='https://gimc.edu.bd/'
URLS={
 'teachers':urljoin(BASE,'teachers-list.php'),
 'board_results':urljoin(BASE,'results-list.php?menu_name=board_exam_result'),
 'academic_results':urljoin(BASE,'results-list.php?menu_name=academic_exam_result')}
class Parser(HTMLParser):
 def __init__(self): super().__init__(); self.parts=[]
 def handle_data(self,d):
  s=' '.join(d.split())
  if s:self.parts.append(s)
def fetch(url):
 req=Request(url,headers={'User-Agent':'GIMC-public-data-review/1.0'})
 with urlopen(req,timeout=25) as r:return r.read().decode(r.headers.get_content_charset() or 'utf-8',errors='replace')
def harvest(url,kind):
 p=Parser();p.feed(fetch(url)); lines=p.parts; records=[]
 if kind=='teachers':
  for i,x in enumerate(lines):
   if x.lower()=='name' and i+1<len(lines):
    name=lines[i+1]; des=''; qual=''
    for j in range(i+2,min(i+10,len(lines))):
     if lines[j].lower()=='designation' and j+1<len(lines):des=lines[j+1]
     if lines[j].lower()=='education qualification' and j+1<len(lines):qual=lines[j+1]
    if name and des and name.lower() not in ('our teachers','contact'):
     records.append({'name':name,'designation':des,'qualification':qual,'verified':False,'source_url':url})
 else:
  for i,x in enumerate(lines):
   if ('GIMC Board Result Summary' in x or 'Progress report' in x):
    m=re.search(r'(20\d{2})',x) or re.search(r"'(\d{2})",x)
    year=int(m.group(1)) if m and len(m.group(1))==4 else (2000+int(m.group(1)) if m else None)
    date=''
    for y in lines[i+1:i+5]:
     d=re.search(r'(\d{2})-(\d{2})-(\d{4})',y)
     if d:date=f'{d.group(3)}-{d.group(2)}-{d.group(1)}';break
    records.append({'exam_type':'Board Exam' if kind=='board_results' else 'Academic Exam','exam_year':year,'title':x,'published_at':date or None,'document_url':None,'verified':False,'source_url':url})
 # dedupe
 seen=set(); out=[]
 for r in records:
  key=(r.get('name'),r.get('title'),r.get('designation'))
  if key not in seen:seen.add(key);out.append(r)
 return {'source_url':url,'retrieved_at':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'records':out,'raw_text':'\n'.join(lines)}
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--out',default='data/harvested');a=ap.parse_args();dest=Path(a.out);dest.mkdir(parents=True,exist_ok=True);report={'status':'review_required','files':{}}
 for kind,url in URLS.items():
  try:
   data=harvest(url,kind);(dest/f'{kind}.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8');(dest/f'{kind}-source.txt').write_text(data['raw_text'],encoding='utf-8');report['files'][kind]={'status':'success','count':len(data['records'])}
  except Exception as e:report['files'][kind]={'status':'failed','error':str(e)}
  time.sleep(2)
 (dest/'harvest-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(report,ensure_ascii=False,indent=2));print('Review records and obtain college approval; nothing was published.')
if __name__=='__main__':main()
