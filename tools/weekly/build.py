"""Builds best-sellers.html from tools/weekly/weekly-edit.json.
Weekly update: edit the JSON (date, note, finds; best sellers when the ShopMy
orders change), then run from the repo root: python3 tools/weekly/build.py
Only list an order rank that ShopMy's orders support."""
import html, json, re
W = json.load(open('tools/weekly/weekly-edit.json'))
T = open('machine-washable-luxuries.html').read()
URL = 'https://laurenfine.com/best-sellers'
TITLE = 'Best Sellers and Friday Finds: What Readers Buy, and What to Skip'
DESC = ('What my readers buy most, this week\'s Fine Friday Finds, and a short coaching note '
        'on deciding once, buying less and making room for what matters.')
FAQ = [
 ('How is the best seller list ranked?', 'By the number of orders through the links on this site. The order on this page is as of %s.' % W['ranked_as_of']),
 ('How often does this page change?', 'The Friday Finds and the make room note change weekly. The best sellers change when the orders do.'),
 ('How do I stop impulse buying?', 'Put a pause between wanting and buying. Write the item down, wait a day, and check it against something you already own. If you still want it and the price is one you are fine with, buy it and stop thinking about it.'),
 ('What does shopping have to do with coaching?', 'Both come down to deciding. People tell themselves they need more time or more things, when what they often need is fewer open decisions.'),
]
def card(c, cls):
    slug, brand, name, desc, img, tag, contain = c
    desc = desc.replace('<em>', '').replace('</em>', '')
    gold = ' shop-tag--gold' if cls == 'finds' or tag.startswith('Number') else ''
    return (f'<a class="shop-card" id="{cls}-{slug}" href="/shop/{slug}" target="_blank" rel="noopener sponsored" data-placement="{cls}">'
      f'<div class="shop-tile"><span class="shop-tag{gold}">{tag}</span><img src="{img}" alt="{brand} {html.escape(name)}" class="{"contain" if contain else ""}" loading="lazy">'
      f'<span class="shop-quick">Shop now</span></div><p class="shop-brand">{brand}</p><h3 class="shop-name">{name}</h3><p class="shop-desc">{desc}</p><span class="shop-cta">Shop it</span></a>')
def grid(items, cls): return '<div class="shop-grid shop-grid--4">\n    ' + '\n    '.join(card(c, cls) for c in items) + '\n  </div>'
def ld(o): return '<script type="application/ld+json">\n' + json.dumps(o, ensure_ascii=False) + '\n</script>\n'
me = {'@type': 'Person', 'name': 'Lauren Fine', 'url': 'https://laurenfine.com/about'}
LD = (ld({'@context': 'https://schema.org', '@type': 'Article', 'headline': TITLE, 'description': DESC,
   'mainEntityOfPage': {'@type': 'WebPage', '@id': URL}, 'url': URL, 'author': me, 'publisher': me,
   'image': 'https://laurenfine.com/lauren-fence-2.jpg', 'datePublished': '2027-01-01', 'dateModified': W['iso_date']})
 + ld({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
   {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://laurenfine.com/'},
   {'@type': 'ListItem', 'position': 2, 'name': 'Best Sellers and Friday Finds', 'item': URL}]})
 + ld({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
   {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ]}))

head = T[:T.index('<main')]
a, b = head.index('<title>'), head.index('<link rel="preconnect"')
meta = f'''<title>{TITLE}</title>
<meta name="description" content="{html.escape(DESC)}">
<meta name="author" content="Lauren Fine, MD">
<meta name="robots" content="index, follow">
<link rel="canonical" href="{URL}">
<meta property="og:type" content="article">
<meta property="og:url" content="{URL}">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{html.escape(DESC)}">
<meta property="og:image" content="https://laurenfine.com/lauren-fence-2.jpg">
<meta property="og:site_name" content="Lauren Fine, MD">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{TITLE}">
<meta name="twitter:description" content="{html.escape(DESC)}">
<meta name="twitter:image" content="https://laurenfine.com/lauren-fence-2.jpg">
'''
head = head[:a] + meta + LD + head[b:]
n = W['note']
mosaic = ''.join(f'<a href="/shop/{c[0]}" target="_blank" rel="noopener sponsored" data-placement="hero"><img src="{c[4]}" alt="{c[1]} {html.escape(c[2])}"></a>' for c in (W['best_sellers'][1], W['best_sellers'][0], W['best_sellers'][2]))
ffcss = re.search(r'<style id="ff-css">.*?</style>', T, re.S).group(0)
faq = '\n  '.join(f'<h3>{q}</h3><p>{a}</p>' for q, a in FAQ)
main = f'''<main class="shop">
<header class="shop-hero">
  <div>
    <p class="shop-eyebrow">{W['theme']}</p>
    <h1>What readers love, <em>and what to leave in the cart</em></h1>
    <p>The things my readers order most, this week's Friday finds, and one small way to make room in your week. Buy what you will use. Skip the rest.</p>
    <p class="shop-byline" style="font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;color:#6E6863;">Lauren Fine, MD, life coach &middot; Week of {W['week_of']}</p>
    <p style="font-size:.85rem;color:#6E6863;">Product links are affiliate links. If you buy through one, I may earn a small commission at no extra cost to you.</p>
  </div>
  <div class="shop-mosaic">{mosaic}</div>
</header>
<div class="shop-chips" role="navigation" aria-label="Sections"><div class="shop-chips-inner"><a href="#best-sellers">Best sellers</a><a href="#finds">Friday finds</a><a href="#note">This week's note</a><a href="#before-you-buy">Before you buy</a><a href="#make-room">Make room</a><a href="/deals">Codes</a></div></div>

<section class="shop-section" id="best-sellers">
  <div class="shop-section-head"><div><p class="shop-step">Most ordered</p><h2>Reader <em>best sellers</em></h2></div><p class="shop-lede">Ranked by orders through this site, as of {W['ranked_as_of']}. My codes are on the <a href="/deals" style="color:#23406E;">deals page</a>.</p></div>
  {grid(W['best_sellers'], 'best-sellers')}
</section>

<section class="shop-note" id="note">
  <div class="shop-note-inner"><p class="shop-note-label">{n['label']}<strong>{n['title']}</strong></p><div>{n['html']}</div></div>
</section>

<section class="shop-section" id="finds">
  <div class="shop-section-head"><div><p class="shop-step">Week of {W['week_of']}</p><h2>Fine <em>Friday Finds</em></h2></div><p class="shop-lede">A short list, on purpose. New picks every Friday.</p></div>
  {grid(W['finds'], 'finds')}
</section>

<div class="shop-prose" id="before-you-buy" style="margin-top:56px;">
  <h2>Before you buy: three questions</h2>
  <p>January makes it easy to shop for a new version of yourself. The planner, the matching set, the bins. Some of it helps. A lot of it is a decision you are putting off, in a nicer box.</p>
  <h3>1. What problem does this solve on a Tuesday?</h3>
  <p>Picture an ordinary day, not your best one. If you can name the moment you would reach for it, that is a good sign. If you can only picture it on a shelf, leave it there.</p>
  <h3>2. What does it replace?</h3>
  <p>Every new thing needs a place, and someone has to clean it, charge it or put it away. If nothing leaves when it arrives, you have added to your list. Try one in, one out.</p>
  <h3>3. Am I buying this, or am I tired?</h3>
  <p>Late-night shopping is often the end of a long day of taking care of other people. Put it in the cart and close the laptop. If you still want it in the morning, at a price you are fine with, buy it. Then stop checking.</p>
  <p>The pause works for requests too. &ldquo;Let me look at my week and get back to you tomorrow&rdquo; is a full answer. Here is more on <a href="/how-to-say-no">how to say no without guilt</a>.</p>
</div>

<div class="shop-prose" id="make-room">
  <h2>A fresh start that costs nothing</h2>
  <p>You do not need to add something to start the year well. Take one thing out first.</p>
  <ul>
    <li><strong>Name what is full.</strong> Is it your calendar, your house or your head? Pick one. The <a href="/how-full-is-your-plate">two-minute self-check</a> can help you see it.</li>
    <li><strong>Drop one thing for two weeks.</strong> A meeting, a chore, a favor that became a job. You are testing it, not quitting. There are examples in <a href="/stop-doing-list">the stop-doing list</a>.</li>
    <li><strong>Decide what gets the space.</strong> Put it on the calendar before someone else fills it. A walk counts. So does sitting down.</li>
  </ul>
  <p>If you set a goal this month, make it small enough to survive a bad week. This is <a href="/how-to-keep-new-years-resolutions">how to keep a resolution past January</a>.</p>
</div>

<section class="shop-invite">
  <h2>Stuck on something bigger than a cart?</h2>
  <p>A job, a move, a yes you regret. I help people think it through and leave with a next step. Your first 55-minute session is free.</p>
  <p><a class="inline" href="/free-session?utm_source=site&amp;utm_content=best_sellers">Book a free session</a></p>
</section>

{ffcss}
<section class="ff-box" data-source="ff-best-sellers" aria-label="Fine Friday Finds, the weekly email">
  <div>
    <p class="ff-kicker">Fine Friday Finds &middot; Free weekly email</p>
    <p class="ff-title">Get next week's list <em>first.</em></p>
    <p class="ff-text">A few good finds and the codes brands give me. One email before the weekend.</p>
  </div>
  <form novalidate>
    <input type="text" name="company" class="ff-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
    <input type="email" name="email" placeholder="Email address" autocomplete="email" aria-label="Email" required>
    <button type="submit">Send me the finds</button>
    <p class="ff-note">One email a week. Unsubscribe anytime.</p>
    <p class="ff-msg" role="status" aria-live="polite"></p>
  </form>
</section>

<div class="shop-prose" id="faq">
  <h2>Questions</h2>
  {faq}
</div>
<p class="shop-disclosure">Product links on this page are affiliate links. If you buy through one, I may earn a small commission at no extra cost to you. No brand paid to be included. Codes are shared with me by the brands. Coaching is not medical care or therapy.</p>
'''
out = head + main + T[T.index('</main>'):]
open('best-sellers.html', 'w').write(out)
print(len(out), 'em dashes in page body:', main.count('\u2014'))
