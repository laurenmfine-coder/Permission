/* Related pages, two ways:
   1. "Keep reading": 4 links to related pages, placed in the article before the FAQ.
      Plain links, so search engines see them as internal links.
   2. "You might also like": a small corner card with 3 more related pages, shown once
      per session when a reader is halfway down. These open in a new tab so the
      reader keeps their place. Closing it hides it for 3 days.
   Pages are grouped by topic. Pages that need a ranking push (BOOST) come first.
   Clicks go to GA as related_block_click and more_reads_click. */
(function () {
  var SKIP = /^\/(index)?$|\/(deals|thank-you|gift-thank-you|booking-confirmed|join-emails|friday-finds-stop|post-template|sunday-letter-template)(\.html)?$/;
  var SEEN_KEY = 'lf_more_reads_session', CLOSED_KEY = 'lf_more_reads_closed', CLOSED_DAYS = 3;
  // slug: [title, topic, boost]. Topics: 0 boundaries, 1 work, 2 goals, 3 skin, 4 home, 5 gifts
  var CAT = {"coaching":["Coaching for High-Achieving Women",1,0],"physician-coaching":["Physician Career Coach & Life Coach for Physicians",1,0],"career-reinvention":["Career Reinvention Coach",1,1],"post-its-just-where-you-arent-looking":["It's Not Lost. It's Just Where You Aren't Looking.",1,0],"post-mindset-isnt-who-you-are":["Mindset Isn't Who You Are. It's Where You're Looking.",1,0],"post-permission-to-put-it-down":["On Permission to Put It Down",1,0],"post-what-if-your-ikigai-was-allowed-to-move":["What If Your Ikigai Was Allowed to Move?",1,0],"post-never-out-memorize-ai":["You Will Never Out-Memorize AI. And That's Not the Point.",1,0],"post-guilt-of-leaving":["The Guilt of Leaving What You Built",1,0],"post-my-ikigai-didnt-die":["My Ikigai Didn't Die. It Grew Up With Me.",1,0],"post-what-i-lost":["What I Lost (And What I Found Instead)",1,0],"post-light-in-their-eyes":["The Light in Their Eyes",1,0],"post-what-i-found-on-the-other-side":["What I Found on the Other Side",1,0],"post-discomfort-you-choose":["The Discomfort You Choose vs. The Pain You Borrow",1,0],"post-decision-that-didnt-make-sense":["The Decision That Didn't Make Sense: A Career Change Story",1,0],"post-pessimism-disguised-as-realism":["Pessimism Disguised as Realism: How to Tell the Difference",1,0],"post-why-lifelong-learning-is-permission":["Why Lifelong Learning Is Permission to Keep Changing",1,0],"post-path-to-your-purpose-healthcare-edition":["Path To Your Purpose",1,0],"post-you-have-permission-to-change":["You Have Permission to Change",1,0],"sunday-letter":["The Sunday Letter",1,0],"sunday-letter-09-what-will-you-do-with-the-extra-hour":["What Will You Do With the Extra Hour?",1,0],"sunday-letter-08-what-are-you-about-to-unpack-this-year":["What Are You About to Unpack This Year?",1,0],"sunday-letter-07-three-myths-that-are-costing-you-money-and-sleep":["Three Myths That Are Costing You Money and Sleep",1,0],"sunday-letter-06-the-questions-we-are-asking-google":["The Questions We Are Asking Google",1,0],"sunday-letter-05-philadelphia-a-standby-seat-and-a-surprise":["Philadelphia, a standby seat, and a surprise",1,0],"sunday-letter-04-make-room":["Make room",0,0],"sunday-letter-03-who-you-are-when-the-title-is-gone":["Who you are when the title is gone",1,0],"sunday-letter-02-no-is-a-complete-sentence-but-a-script-helps":["No is a complete sentence, but a script helps",1,0],"sunday-letter-01-the-question-you-havent-said-out-loud-yet":["The question you haven't said out loud yet",1,0],"non-clinical-careers-for-physicians":["Non-Clinical Careers for Physicians: The Honest Version",1,0],"boundary-setting":["Boundary Setting Coach for High-Achieving Women",0,0],"what-to-do-when-people-dont-respect-your-boundaries":["What to Do When People Don’t Respect Your Boundaries",0,0],"how-to-say-your-workload-is-too-much":["How to Professionally Say Your Workload Is Too Much (+ Email)",1,0],"how-to-set-boundaries-with-parents":["How to Set Boundaries With Your Parents as an Adult",0,0],"how-to-set-boundaries-in-marriage":["How to Set Boundaries in a Marriage",0,0],"how-to-set-boundaries-with-in-laws":["How to Set Boundaries With In-Laws",0,0],"how-to-say-no-to-hosting-the-holidays":["How to Say No to Hosting the Holidays",0,0],"default-parent":["What Is a Default Parent?",0,0],"weaponized-incompetence":["Weaponized Incompetence: Examples and Exactly What to Say",0,0],"how-to-set-boundaries-with-your-boss":["How to Set Boundaries With Your Boss",0,0],"gift-giving-boundaries":["How to Set Gift-Giving Boundaries With Family",0,0],"holiday-mental-load-checklist":["Holiday Mental Load Checklist",0,0],"how-to-get-your-husband-to-help-without-nagging":["How to Get Your Husband to Help Without Nagging",0,0],"mom-guilt":["Mom Guilt: What It Is and How to Cope",0,0],"how-to-delegate-at-home":["How to Delegate at Home",0,0],"how-to-set-boundaries":["How to Set Boundaries: Scripts for Work, Family and You",0,0],"how-to-say-no":["How to Say No Without Guilt: Polite Scripts for Work and Family",0,0],"work-life-balance":["What Is Work-Life Balance? Meaning, Signs and the 8-8-8 Rule",1,0],"how-to-be-happy-at-work":["How to Be Happy at Work, Even When You Hate It",1,0],"make-time-for-healthy-habits":["How to Make Time for Healthy Habits When Your Life Is Already Full",2,0],"dust-mite-allergy":["Dust Mites in Your Bed? The Allergist's Bedroom Product Checklist",4,1],"hypoallergenic-dogs":["Are Hypoallergenic Dogs Real? An Allergist's Answer",4,0],"hypoallergenic-skin-care":["Hypoallergenic Skin Care: What Allergy Tested Really Means",3,1],"boundaries-with-family":["Boundaries With Family at the Holidays, Without the Guilt Spiral",0,0],"allergist-gift-guide":["Gifts for People With Allergies: An Allergist's Gift Guide",5,0],"gifts-for-the-woman-who-does-everything":["Gifts for the Woman Who Does Everything",5,0],"holiday-allergies":["Holiday Allergies: An Allergist's Checklist for the Season",4,0],"post-why-i-trust-clinique":["Is Clinique Hypoallergenic? What 6 Million Allergy Tests Mean",3,0],"decision-coaching":["Decision Coaching for Big Life and Career Decisions",1,0],"should-i-quit-my-job":["Should I Quit My Job? Stay or Go Decision Coaching",1,0],"how-to-change-careers-at-40":["How to Change Careers at 40 or 50",1,0],"coach-or-therapist":["Life Coach vs Therapist: Which Do You Need?",1,0],"make-room":["Make Room: Guides on Boundaries, Time, Habits and Goals",0,0],"how-to-stop-people-pleasing":["How to Stop People Pleasing (Without Becoming Selfish)",0,0],"how-to-make-time-for-yourself":["How to Make Time for Yourself When Everyone Needs You",0,0],"how-to-build-a-habit":["How to Build a Habit That Sticks, and How Long It Really Takes",2,0],"how-to-keep-new-years-resolutions":["How to Keep Your New Year's Resolutions Past January",2,0],"how-to-explain-mental-load-to-husband":["How to Explain the Mental Load to Your Husband",0,0],"how-to-reduce-mental-load":["How to Reduce the Mental Load and Finally Share It",0,0],"invisible-list":["How to Explain the Mental Load to Your Husband",0,0],"how-to-stop-feeling-overwhelmed":["How to Stop Feeling Overwhelmed When Everything Feels Urgent",0,0],"stuck":["What's Taking Up Your Room? The Stuck Differential",1,0],"post-i-didnt-ask-permission":["I Didn't Ask Anyone What They Thought",1,0],"sunday-letter-13-the-handoff":["The Handoff: How to Delegate the Whole Job, Not Just the Task",1,0],"sunday-letter-12-what-are-your-boundaries":["What Are Your Boundaries? Hosting the Holidays Without Doing It All",0,0],"sunday-letter-11-the-person-nobody-wants-to-fight":["The Person Nobody Wants to Fight: Holiday Boundaries",1,0],"sunday-letter-10-the-empty-nespresso-boxes":["The Empty Nespresso Boxes and the Mental Load",1,0],"boundaries":["Boundaries Coaching for High-Achieving Women",0,0],"habits":["Healthy Habits Coaching: Habits That Survive a Busy Week",2,0],"workshop":["Boundaries That Hold: A Live Workshop",1,0],"deals":["This Week’s Deals and Codes",5,0],"gifts-for-busy-moms":["Gifts for Busy Moms: The 4-Gift Rule",5,0],"best-books-on-boundaries":["The Best Books on Boundaries",0,0],"boundaries-book-cloud-townsend":["Boundaries by Cloud and Townsend: What It Says and Who It Is For",0,1],"types-of-boundaries":["7 Types of Boundaries, With Examples and Scripts",0,1],"best-skin-care-for-sensitive-skin":["Best Skin Care for Sensitive Skin, Picked by an Allergist",3,1],"leaving-medicine":["Leaving Medicine: How to Decide, and What Comes Next",1,0],"leaving-academic-medicine":["Leaving Academic Medicine: What to Weigh Before You Go",1,0],"leave-medicine-without-leaving":["How to Leave Medicine Without Leaving: The Partial Exit",1,0],"skin-that-reacts-to-everything":["Skin That Reacts to Everything? The Gentle Products an Allergist Picks",3,0],"hypoallergenic-perfume":["Is There Hypoallergenic Perfume? An Allergist Explains",3,0],"clinique-vs-vanicream":["Clinique vs Vanicream: Which Is Better for Sensitive Skin?",3,0],"fragrance-free-laundry-detergent":["Best Fragrance-Free Laundry Detergent for Sensitive Skin",4,1],"laundry-detergent-allergy":["Laundry Detergent Allergy: The Fragrance-Free Detergents I Use",4,1],"are-dryer-sheets-bad-for-allergies":["Are Dryer Sheets Bad for Allergies? What to Use Instead",4,0],"non-toxic-cleaning-products":["Non-Toxic Cleaning Products: An Allergist Reads the Label",4,0],"clinique-holiday-gift-sets":["Best Clinique Gift Sets 2026: Fragrance-Free Picks by Budget",5,0],"best-fragrance-free-gift-sets":["Best Fragrance-Free Gift Sets for 2026, Picked by an Allergist",5,0],"origins-holiday-gift-sets":["Best Origins Holiday Gift Sets 2026, Picked by an Allergist",5,0],"naturium-gift-sets":["Best Naturium Gift Sets for the Holidays",5,0],"first-aid-beauty-gift-sets":["Best First Aid Beauty Gift Sets for Sensitive Skin",5,0],"grove-holiday-gifts":["Best Grove Holiday Gifts and Gift Sets",5,0],"eberjey-pajama-gifts":["Eberjey Pajama Gifts: The Best Sets to Give in 2026",5,1],"best-clinique-products-for-sensitive-skin":["Best Clinique Products for Sensitive Skin: 6 Allergist Picks",3,0],"gifts-for-nurses":["Gifts for Nurses They Will Actually Use",5,0],"gifts-for-doctors":["Gifts for Doctors and Residents, Picked by a Doctor",5,1],"are-goldendoodles-hypoallergenic":["Are Goldendoodles Hypoallergenic? An Allergist Answers",4,1],"fragrance-free-cleaning-products":["Fragrance-Free Cleaning Products an Allergist Recommends",4,1],"real-vs-artificial-christmas-tree-allergies":["Real or Fake Christmas Tree for Allergies? An Allergist's Answer",4,1],"ai-jobs-for-physicians":["AI Jobs for Physicians: What the Work Is, What It Pays and How to Apply",1,1],"setting-boundaries-at-work":["Setting Boundaries at Work: Examples and Scripts",0,0],"boundary-scripts":["Boundary Scripts: What to Say at Work, With Family and Friends",0,0],"how-to-set-boundaries-with-friends":["How to Set Boundaries With Friends",0,0],"how-to-keep-work-and-personal-life-separate":["How to Keep Work and Personal Life Separate",1,0],"quiet-morning-coffee-setup":["Moka Pot Coffee Station Setup for Slow Mornings",5,0],"is-grove-worth-it":["Is Grove Collaborative Worth It? An Allergist's Honest Review",4,1],"fragrance-free-dish-soap":["Best Fragrance-Free Dish Soap and Hand Soap",4,0],"hypoallergenic-earrings-nickel-allergy":["Hypoallergenic Earrings: An Allergist on Nickel Allergy",3,0],"cleaning-products-for-asthma":["Best Cleaning Products for Asthma and Allergies",4,0],"mascara-for-sensitive-eyes":["Mascara for Sensitive Eyes: The Best Hypoallergenic Pick",3,1],"allergy-home":["Dust Mite & Pet Dander Home Edit",4,0],"boundaries-with-adult-children":["Boundaries With Adult Children: Scripts for Grown Kids at Home",0,0],"boundaries-with-teenagers":["How to Set Boundaries With Teenagers (Without Daily Fights)",0,1],"boundary-vs-ultimatum":["Boundary vs. Ultimatum: The Difference, With Examples",0,0],"setting-boundaries-with-yourself":["How to Set Boundaries With Yourself: 12 Personal Boundary Examples",0,0],"default-daughter":["What Is a Default Daughter? Signs and How to Share the Load",0,0],"how-to-balance-work-and-school":["How to Balance Work and School as an Adult: A Realistic Plan",1,1],"how-to-enjoy-life-while-working-full-time":["How to Enjoy Life While Working Full Time: 9 Ways That Actually Work",1,0],"midlife-reinvention":["Midlife Reinvention: How to Start Over at 40, 50 or Beyond",1,1],"how-to-reinvent-yourself-at-50":["How to Reinvent Yourself at 50: A Step-by-Step Guide",1,0],"clinique-vs-origins":["Clinique vs Origins: Which Is Better for Sensitive Skin?",3,0],"clinique-skincare-routine-over-40":["Clinique Skincare Routine Over 40: 5 Simple Steps",3,0],"allergy-proof-bedroom":["Allergy-Proof Bedroom: The Allergist's Product Checklist",4,0],"allergy-friendly-guest-room":["How to Set Up an Allergy-Friendly Guest Room (Before the Holidays)",4,0],"working-moms":["Coaching for Working Moms",1,0],"people-pleasing":["Coaching for People Pleasers",0,0],"work-life-balance-coaching":["Work-Life Balance Coaching",1,0],"friday-finds":["Friday Finds: The Week's Best Deals",5,0],"what-does-hypoallergenic-mean":["What Does Hypoallergenic Mean? An Allergist Explains the Label",4,1],"clinique-makeup-for-sensitive-skin":["Is Clinique Makeup Good for Sensitive Skin? An Allergist Answers",3,0],"midlife-coach":["Midlife Coaching",1,0],"life-coach-fort-lauderdale":["Life Coach in Fort Lauderdale",1,0],"is-merit-makeup-good-for-sensitive-skin":["Is Merit Makeup Good for Sensitive Skin? An Allergist Reads the Labels",3,0],"gifts-for-someone-who-has-everything":["Gifts for Someone Who Has Everything: 15 Ideas They Will Actually Use",5,1],"work-life-balance-goals":["Work-Life Balance Goals for 2027: 15 Examples You Can Keep",2,0],"new-years-resolutions-boundaries":["New Year's Resolutions That Are Really Boundaries",0,0],"stop-doing-list":["The Stop-Doing List: An Anti-Resolution for 2027",2,0],"best-organic-sheets-and-bedding":["Best Organic Sheets and Bedding",4,0],"home-coffee-bar-ideas":["Coffee Bar Ideas for Small Spaces and Every Budget",5,0],"non-toxic-mattress":["Best Non-Toxic Mattress",4,0],"holiday-boundaries":["Holiday Boundaries: Scripts for Family, In-Laws, Gifts and Hosting",0,0],"seventh-generation-vs-ecos":["Seventh Generation vs. ECOS: Which Free & Clear Is Better?",4,0],"brooklinen-vs-boll-and-branch":["Brooklinen vs. Boll & Branch: Which Bedding Is Worth It?",4,0],"splurge-gifts-for-her":["Splurge Gifts for Her Under $250 She Will Actually Use",5,0],"coaching-gift-certificate":["Life Coaching Gift Certificate: Give Coaching as a Gift",5,0],"what-is-a-life-coach":["What Is a Life Coach? What They Do, and When One Helps",1,0],"gifts-for-teenagers":["Gifts for Teenagers They Will Actually Use",5,0],"gifts-for-college-students":["Gifts for College Students: Dorm, Study and Self-Care Picks",5,0],"gifts-for-college-graduates":["Gifts for College Graduates: First Job and First Apartment",5,0],"gifts-for-dads":["Gifts for Dads: Coffee, Recovery, Gear and Splurges",5,0],"gifts-for-grandparents":["Gifts for Grandparents: Cozy, Thoughtful and Useful",5,0],"gifts-for-coffee-lovers":["Gifts for Coffee Lovers: From Moka Pots to Espresso Machines",5,0],"gifts-for-italy-lovers":["Gifts for the Lover of All Things Italian",5,0],"gifts-for-travelers":["Gifts for Travelers: Carry-Ons, Organizers and Flight Comforts",5,0],"gifts-for-organizers":["Gifts for the Organizer: Planners, Dividers and Tidy Upgrades",5,0],"gifts-for-yoga-and-pilates-lovers":["Gifts for Yoga and Pilates Lovers: Mats, Grip Socks and Recovery",5,0],"new-years-resolutions-for-moms":["New Year's Resolutions for Moms: 15 Ideas That Make Room for You",2,1],"new-years-resolutions-for-doctors":["New Year's Resolutions for Doctors: 12 Ideas That Fit a Real Schedule",2,1],"new-years-resolutions-for-work":["New Year's Resolutions for Work: 15 Professional Goals for 2027",2,1],"valentines-day-gifts-for-her":["Valentine's Day Gifts for Her 2027: Thoughtful Picks She'll Use",5,1],"valentines-day-gifts-for-him":["Valentine's Day Gifts for Him 2027: Picks He Will Actually Use",5,1]};
  var NEAR = [[2, 1], [2, 0], [0, 1], [4, 5], [3, 5], [4, 3]];
  var RX = [[1, /^post-|^sunday-letter/], [0, /boundar|pleas|say-no|ultimatum|weaponized|default|in-laws|mental-load|invisible|delegate|husband|guilt|hosting|make-room|overwhelm/],
    [2, /habit|resolution|goals|stop-doing|make-time|new-year/], [5, /gift|deal|discount|promo|black-friday|cyber|coffee|sale/],
    [3, /skin|clinique|origins|naturium|mascara|merit|beauty|perfume|makeup|earring/], [4, /allerg|dust|laundry|clean|mattress|sheet|bed|dog|grove|fragrance|hypoallergenic/],
    [1, /work|boss|career|quit|job|leav|physician|doctor|reinvent|midlife|decision|coach|burnout/]];

  var path = window.location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
  var slug = path.split('/').pop();
  if (SKIP.test(window.location.pathname) || !slug) return;

  function topicOf(s) {
    if (CAT[s]) return CAT[s][1];
    for (var i = 0; i < RX.length; i++) if (RX[i][1].test(s)) return RX[i][0];
    return 0;
  }
  function h(str) { var x = 0; for (var i = 0; i < str.length; i++) x = (Math.imul(x, 31) + str.charCodeAt(i)) >>> 0; return x; }
  function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function ranked() {
    var onPage = {};
    var links = document.querySelectorAll('main a[href^="/"], article a[href^="/"], .post-body a[href^="/"], .shop a[href^="/"]');
    for (var i = 0; i < links.length; i++) onPage[links[i].getAttribute('href').split(/[?#]/)[0].replace(/^\//, '')] = 1;
    var t = topicOf(slug), groups = [t].concat(NEAR[t]), out = [];
    groups.forEach(function (g, gi) {
      var list = Object.keys(CAT).filter(function (s) { return CAT[s][1] === g && s !== slug && !onPage[s]; });
      list.sort(function (a, b) { return h(slug + a) - h(slug + b); });
      if (gi === 0) {
        // alternate a page that needs a push with a regular page, so links spread across the site
        var b = list.filter(function (s) { return CAT[s][2]; }), n = list.filter(function (s) { return !CAT[s][2]; }), mix = [];
        while (b.length || n.length) { if (b.length) mix.push(b.shift()); if (n.length) mix.push(n.shift()); }
        list = mix;
      }
      out = out.concat(list.slice(0, gi === 0 ? 50 : 3));
    });
    return out;
  }

  var picks = [];
  function inline() {
    var heads = document.querySelectorAll('h2'), anchor = null;
    for (var i = 0; i < heads.length; i++) if (/frequently asked/i.test(heads[i].textContent)) { anchor = heads[i]; break; }
    var parent = anchor ? anchor.parentNode : document.querySelector('article.post-body, .post-body, main article, main');
    if (!parent) return;
    var items = picks.slice(0, 4);
    if (items.length < 2) return;
    var box = document.createElement('aside');
    box.className = 'lf-keep';
    box.setAttribute('aria-label', 'Keep reading');
    box.style.cssText = 'margin:36px 0;padding:22px 26px 12px;border:1px solid #EDE9E4;background:#FBF9F6;';
    var html = '<p style="font-size:0.72rem;letter-spacing:0.14em;text-transform:uppercase;color:#B8975A;font-weight:600;margin:0 0 10px;">Keep reading</p><ul style="list-style:none;margin:0;padding:0;">';
    items.forEach(function (s) {
      html += '<li style="border-top:1px solid #EDE9E4;margin:0;padding:0;"><a href="/' + s + '" data-keep="' + s + '" style="display:block;padding:11px 0;color:#1A1A1A;text-decoration:none;font-size:0.98rem;line-height:1.45;">' + esc(CAT[s][0]) + ' <span aria-hidden="true" style="color:#B8975A;">&rarr;</span></a></li>';
    });
    box.innerHTML = html.replace('<li style="border-top:1px solid #EDE9E4;', '<li style="') + '</ul>';
    if (anchor) parent.insertBefore(box, anchor); else parent.appendChild(box);
    box.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-keep]') : null;
      if (a && typeof window.gtag === 'function') window.gtag('event', 'related_block_click', { page_path: window.location.pathname, target: a.getAttribute('data-keep') });
    });
  }

  function get(store, key) { try { return window[store].getItem(key); } catch (e) { return null; } }
  function set(store, key, v) { try { window[store].setItem(key, v); } catch (e) {} }

  var shown = false;
  function card() {
    if (shown) return;
    var m = document.querySelector('.pf-modal');
    if (m && m.offsetParent !== null) { setTimeout(card, 15000); return; }
    shown = true;
    var items = picks.slice(4, 7);
    if (!items.length) return;
    set('sessionStorage', SEEN_KEY, '1');
    var css = document.createElement('style');
    css.textContent =
      '.lf-mr{position:fixed;right:20px;bottom:20px;z-index:950;width:320px;max-width:calc(100vw - 32px);background:#fff;border:1px solid #EDE9E4;box-shadow:0 12px 40px rgba(0,0,0,0.16);padding:20px 22px 14px;font-family:inherit;transform:translateY(20px);opacity:0;transition:transform .35s ease,opacity .35s ease;}' +
      '.lf-mr.on{transform:none;opacity:1;}' +
      '.lf-mr-eyebrow{font-size:0.7rem;letter-spacing:0.14em;text-transform:uppercase;color:#B8975A;font-weight:600;margin:0 0 10px;}' +
      '.lf-mr ul{list-style:none;margin:0;padding:0;}.lf-mr li{border-top:1px solid #F1EDE8;}.lf-mr li:first-child{border-top:none;}' +
      '.lf-mr a{display:block;padding:10px 0;color:#1A1A1A;text-decoration:none;font-size:0.93rem;line-height:1.4;}.lf-mr a:hover{color:#23406E;text-decoration:underline;}' +
      '.lf-mr-note{font-size:0.72rem;color:#8C8580;margin:6px 0 0;}' +
      '.lf-mr-x{position:absolute;top:8px;right:10px;background:none;border:none;font-size:1.3rem;line-height:1;color:#8C8580;cursor:pointer;padding:4px;}' +
      '@media(max-width:640px){.lf-mr{right:16px;left:16px;bottom:16px;width:auto;}}';
    document.head.appendChild(css);
    var box = document.createElement('aside');
    box.className = 'lf-mr';
    box.setAttribute('aria-label', 'You might also like');
    var html = '<button class="lf-mr-x" type="button" aria-label="Close">&times;</button><p class="lf-mr-eyebrow">You might also like</p><ul>';
    items.forEach(function (s) {
      html += '<li><a href="/' + s + '" target="_blank" rel="noopener" data-mr="' + s + '">' + esc(CAT[s][0]) + ' <span aria-hidden="true">&#8599;</span></a></li>';
    });
    box.innerHTML = html + '</ul><p class="lf-mr-note">Opens in a new tab, so you keep your place.</p>';
    document.body.appendChild(box);
    var bar = document.querySelector('.mobile-book-bar');
    if (bar && bar.offsetParent !== null && getComputedStyle(bar).position === 'fixed') box.style.bottom = (bar.offsetHeight + 16) + 'px';
    requestAnimationFrame(function () { box.className += ' on'; });
    box.querySelector('.lf-mr-x').addEventListener('click', function () {
      set('localStorage', CLOSED_KEY, String(Date.now()));
      box.parentNode.removeChild(box);
    });
    box.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-mr]') : null;
      if (a && typeof window.gtag === 'function') window.gtag('event', 'more_reads_click', { page_path: window.location.pathname, target: a.getAttribute('data-mr') });
    });
  }

  function start() {
    picks = ranked();
    inline();
    if (get('sessionStorage', SEEN_KEY)) return;
    var closed = parseInt(get('localStorage', CLOSED_KEY) || '0', 10);
    if (closed && (Date.now() - closed) / 86400000 < CLOSED_DAYS) return;
    function onScroll() {
      var hh = document.documentElement.scrollHeight - window.innerHeight;
      if (hh > 0 && window.scrollY / hh > 0.5) { window.removeEventListener('scroll', onScroll); card(); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
