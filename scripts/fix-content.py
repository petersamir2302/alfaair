"""Builds prices/updates.json with cleaned names and descriptions.

Input: prices/catalogue.json (live export) + prices/products.json (series/model map).
Prices are copied unchanged from the live catalogue.
"""
import json, re

SERIES = {
    'Mission Pro': ('ميشن برو', 'Mission Pro'),
    'Mission Inverter': ('ميشن إنفرتر', 'Mission Inverter'),
    'AI Eco Master': ('AI إيكو ماستر إنفرتر', 'AI EcoMaster Inverter'),
    'Xtream Pro': ('إكستريم برو', 'Xtream Pro'),
    'Optimax Pro': ('أوبتيماكس برو', 'Optimax Pro'),
    'Optimax Inverter': ('أوبتيماكس إنفرتر', 'Optimax Inverter'),
    'XCOOL': ('إكس كول', 'XCOOL'),
    'XCOOL Inverter': ('إكس كول إنفرتر', 'XCOOL Inverter'),
    'ClassiCool Pro': ('كلاسيكول برو كونسيلد (مخفي في السقف)', 'ClassiCool Pro Concealed Ducted'),
    'ClassiCool Inverter': ('كلاسيكول إنفرتر كونسيلد (مخفي في السقف)', 'ClassiCool Inverter Concealed Ducted'),
}
BRAND = {'Carrier': 'كاريير', 'Midea': 'ميديا'}


def hp_txt(hp):
    return ('%g' % hp)


def names(q):
    s_ar, s_en = SERIES[q['series']]
    mode_ar = 'بارد ساخن' if q['mode'] == 'HP' else 'بارد فقط'
    mode_en = 'Cooling & Heating' if q['mode'] == 'HP' else 'Cooling Only'
    ar = f"تكييف {BRAND[q['brand']]} {s_ar} {hp_txt(q['hp'])} حصان {mode_ar}"
    en = f"{q['brand']} {s_en} {hp_txt(q['hp'])} HP {mode_en}"
    if q['series'] == 'XCOOL':
        ar += ' (عادي)'
        en += ' (Non-Inverter)'
    return ar, en


FIXES = [
    ('يتميز بزجزد بضاغط', 'يتميز بوجود ضاغط'),
    ('بزجزد', 'بوجود'),
    ('بوحود', 'بوجود'),
    ('سهولة وسرعة الخدمة من شركة كلفن للتكييف  والصيانة', 'سهولة وسرعة الخدمة والصيانة'),
    ('شركة كلفن للتكييف', ''),
    ('تتدفق الهواء', 'تدفق الهواء'),
    ('حتي ', 'حتى '),
]

LINE_RULES = [
    # "53QHCT12N-708F موديل جهاز التكييف:"  ->  "موديل جهاز التكييف: 53QHCT12N-708F"
    (re.compile(r'^([0-9A-Z][0-9A-Z-]+)\s*(موديل (?:جهاز التكييف|الوحدة الداخلية|الوحدة الخارجية))\s*:\s*$'), r'\2: \1'),
    # "Bمستوى كفاءة استهلاك الطاقة :"  ->  "مستوى كفاءة استهلاك الطاقة: B"
    (re.compile(r'^([A-G]\+*)\s*(مستوى كفاءة استهلاك الطاقة)\s*:\s*$'), r'\2: \1'),
    # "فلير \R410Aنوع الفريون\ نوع توصيلات المواسير:"
    (re.compile(r'^(\S+)\s*\\\s*(R[0-9]+A?)\s*نوع الفريون\s*\\\s*نوع توصيلات المواسير\s*:\s*$'), r'نوع الفريون / نوع توصيلات المواسير: \2 / \1'),
    # "42QHCT12N-708F ———— الوحدة الداخلية"
    (re.compile(r'^([0-9A-Z][0-9A-Z-]+)\s*[—–-]+\s*(الوحدة الداخلية|الوحدة الخارجية)\s*[—–-]*\s*$'), r'\2 (\1):'),
]


def clean_desc(t):
    if not t:
        return t
    for a, b in FIXES:
        t = t.replace(a, b)
    out = []
    for line in t.replace('\r', '').split('\n'):
        line = line.replace('\xa0', ' ')
        line = re.sub(r'[ \t]{2,}', ' ', line).strip()
        for rx, rep in LINE_RULES:
            line = rx.sub(rep, line)
        # "label :value" / "label:  value" -> "label: value"
        line = re.sub(r'\s*:\s*(?=\S)', ': ', line) if re.match(r'^[^:]{2,60}:', line) else line
        line = re.sub(r'\s+:$', ':', line)
        out.append(line)
    t = '\n'.join(out)
    t = re.sub(r'\n{3,}', '\n\n', t).strip()
    return t


def concealed_desc(q):
    inv = q['type'] == 'inverter'
    hp = hp_txt(q['hp'])
    kind = 'إنفرتر' if inv else 'عادي (ثابت السرعة)'
    return '\n'.join([
        f"تكييف كاريير كلاسيكول {'إنفرتر' if inv else 'برو'} كونسيلد {hp} حصان بارد ساخن",
        '',
        'تكييف دكت مخفي في السقف (كونسيلد): الوحدة الداخلية بتتركب فوق السقف المعلّق والهوا بيتوزّع من فتحات في السقف، فمش بيبان غير فتحات التكييف.',
        'مناسب للفلل والشقق الكبيرة والمكاتب والمحلات، وممكن يكيّف أكتر من أوضة بوحدة واحدة حسب تصميم مجاري الهوا.',
        f"تبريد وتدفئة، {kind}{' بيوفّر في استهلاك الكهربا' if inv else ''}.",
        '',
        f"الموديل: {q['model']}",
        f"القدرة: {hp} حصان",
        'النوع: كونسيلد (دكت مخفي في السقف)',
        'التشغيل: بارد ساخن',
        '',
        'التركيب محتاج معاينة وتصميم لمجاري الهوا، وبنحدد تكلفته بعد المعاينة. كلمنا على واتساب علشان نرشّح القدرة المناسبة للمساحة.',
    ])


cat = json.load(open('prices/catalogue.json'))['products']
P = {p['id']: p for p in json.load(open('prices/products.json'))['products']}
updates, changes = [], []
for p in cat:
    q = P[p['id']]
    ar, en = names(q)
    desc = p.get('description_ar') or ''
    new_desc = clean_desc(desc) if desc.strip() else (concealed_desc(q) if q['series'].startswith('ClassiCool') else desc)
    u = {'id': p['id'], 'price': p['price'], 'price_before': p['price_before']}
    if ar != p['name_ar']:
        u['name_ar'] = ar
    if en != p['name_en']:
        u['name_en'] = en
    if new_desc != desc:
        u['description_ar'] = new_desc
    if len(u) > 3:
        updates.append(u)
        changes.append((p['id'][:8], p['name_ar'].strip(), u.get('name_ar', '='), 'desc' if 'description_ar' in u else ''))

json.dump({'updates': updates}, open('prices/updates.json', 'w'), ensure_ascii=False, indent=1)
for c in changes:
    print(*c, sep=' | ')
print(len(updates), 'products updated')
