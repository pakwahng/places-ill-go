"""Writes data/beach-facts.js: toilets, parking and the like at each beach, for the filters on beaches.html.

What's there comes from the signs and facilities on each beach's Beachsafe page, plus toilets and parking within 500 m in
OpenStreetMap. Dogs, wheelchair access and snorkelling are in NOTES below, by hand, each with the page that says so.
Needs curl (Beachsafe sends its full page to curl), node, and a pickle of OpenStreetMap features, as written for
build-walks.py: python3 tools/build-beach-facts.py infrastructure.pkl
"""
import json, math, pathlib, pickle, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parent.parent
NEAR = 500  # metres

# id: {"dogs": [allowed some of the time?, words, page], "access": [words, page], "snorkel": words}
PV, IDEAS, QLD = "https://www.mornpen.vic.gov.au/Things-to-do/Explore-Mornington-Peninsula/Plan-your-trip/Accessible-Mornington-Peninsula/Accessible-activities/Accessible-Beaches", "https://www.ideas.org.au/facts/australian-beach-accessibility.html", "https://queensland.com/au/en/things-to-do/traveller/accessibility/accessible-beaches-queensland"
GORA, GC, SC = "https://greatoceanroadauthority.vic.gov.au/Stay-and-Explore/Accessible-Beaches", "https://www.goldcoast.qld.gov.au/Services/Supporting-our-community/People-with-disability/Beach-wheelchairs-matting", "https://www.sunshinecoast.qld.gov.au/living-and-community/community-support/access-inclusion-and-disability/accessible-beach-program"
COAST, CC = "https://www.sydney.com/articles/best-snorkelling-in-sydney", "https://www.centralcoast.nsw.gov.au/residents/accessibility-and-inclusion/accessible-nature-beaches-and-bush"
PARK = "No. It's in a national park, where pets aren't allowed."
NOTES = {
    "darwin-lagoon": {"access": ["A ramp, a mat into the water from 10 am to 6 pm, and a beach wheelchair.", "https://waterfront.nt.gov.au/recreation-lagoon"]},
    "kings-beach-pool": {"access": ["The pool has disabled access.", "https://www.sunshinecoast.qld.gov.au/Experience-Sunshine-Coast/Sports-and-Leisure/Aquatic-Centres-and-Pools/Kings-Beach-Ocean-Pool"]},
    "bondi": {"access": ["The lifeguards lend a beach wheelchair, and a mat goes down on some days. Book ahead with the council.", IDEAS]},
    "manly": {"access": ["The lifeguards lend a beach wheelchair, free.", IDEAS]},
    "cronulla": {"access": ["Three free beach wheelchairs, and a mat when lifeguards are on. Book with the council.", "https://www.sutherlandshire.nsw.gov.au/your-environment/beaches-and-waterways/beaches/accessible-beaches"], "snorkel": ["At Oak Park, the rocky bay south of the beaches: sponges, blue gropers and schools of fish.", COAST]},
    "terrigal": {"access": ["A mat in summer and free beach wheelchairs in patrol season. Book with the council.", CC]},
    "avoca": {"access": ["Free beach wheelchairs in patrol season, but no mat. Book with the council.", CC]},
    "austinmer": {"access": ["A mat over the sand. Nearby Thirroul has a beach wheelchair.", IDEAS]},
    "mollymook": {"access": ["The surf club has beach wheelchairs for an adult and a child. Book on (02) 4405 5950.", "https://www.shoalhaven.nsw.gov.au/For-Residents/Community-Facilities/Beach-Wheelchairs"]},
    "byron": {"access": ["A free beach wheelchair at Main Beach, lent by the lifeguards. Book ahead.", "https://www.byron.nsw.gov.au/Residential-Services/My-Community/Resources-for-People-with-Disabilities/Beach-Wheelchairs-for-Hire-in-the-Byron-Shire"]},
    "st-kilda": {"access": ["A mat at the life saving club from mid November to late April, a free floating chair to book, and a powered beach wheelchair.", "https://www.portphillip.vic.gov.au/accessible-beaches"],
                 "dogs": [1, "Off leash on two parts only: from the north-west end of Pier Road to the pier, and from Brookes Jetty to the northern end of the marina car park. Summer hours may be shorter, so read the signs.", "https://www.portphillip.vic.gov.au/media/tvjmzg5n/dog-off-leash_map_beaches_0925_fa.pdf"]},
    "williamstown": {"access": ["A mat every day, and free beach wheelchairs on summer weekends and public holidays. Book with the council.", "https://hobsonsbay.vic.gov.au/Community/Community-services/Age-disability/General-services-for-the-community/Accessible-Beaches"]},
    "mount-martha": {"access": ["A mat all year and a beach wheelchair at the life saving club.", PV]},
    "sorrento-front": {"access": ["A mat from November to May.", PV]},
    "lorne": {"access": ["A mat from early December to mid April, with beach wheelchairs, walkers and a hoist to book.", GORA]},
    "apollo-bay": {"access": ["A mat by the surf club from early December to mid April.", GORA]},
    "surfers-paradise": {"access": ["A mat and beach wheelchairs on Sundays, 9:30 am to 3:30 pm, September to May.", GC]},
    "burleigh": {"access": ["Beach wheelchairs at the surf club on weekends, 9 am to 4 pm, September to May, and a locker to borrow from on other days. The mat may be away.", GC]},
    "tallebudgera": {"access": ["A mat and beach wheelchairs at the creek on Saturdays, September to May.", QLD]},
    "noosa": {"access": ["A permanent mat and beach wheelchairs at Main Beach.", QLD], "dogs": [0, "Not on Main Beach. Dogs can run off leash at nearby Noosa Spit.", "https://www.noosa.qld.gov.au/dogs/dog-ownership"]},
    "mooloolaba": {"access": ["A mat and beach wheelchair at the surf club, on weekends and public holidays, September to May. Book with the council.", SC]},
    "kings-beach": {"access": ["Usually a mat and beach wheelchair, but the council stopped taking bookings in April 2026 while it rebuilds the access. Check first.", SC]},
    "palm-cove": {"access": ["The surf club has a beach wheelchair.", QLD], "dogs": [1, "Off leash between the jetty and the rocks at the northern end. On a leash elsewhere, and never by the stinger net.", "https://www.cairns.qld.gov.au/community-environment/animals/dogs/exercising-and-socialising-your-dog"]},
    "four-mile": {"access": ["A roll-out mat, and a free beach wheelchair from the lifeguard hut.", QLD], "dogs": [1, "Off leash at the southern end, south of Barrier Street. On a leash elsewhere, and never between the flags.", "https://douglas.qld.gov.au/dog-parks-exercise-areas/"]},
    "horseshoe-magnetic": {"access": ["The convenience store has a floating beach chair.", QLD]},
    "agnes-water": {"dogs": [1, "Off leash north of the Atlantis Boulevard entrance. Not at the patrolled end, south of Tom Jeffrey Park.", "https://www.gladstone.qld.gov.au/Living-Here/Pets-and-Animals/Dogs-in-Public-Places"]},
    "glenelg": {"access": ["A mat just north of the jetty all summer, joined to a ramp.", "https://www.holdfast.sa.gov.au/glenelg-beach"], "dogs": [1, "On a lead from 10 am to 8 pm during daylight saving. Off lead at other times, under control.", "https://holdfast.sa.gov.au/change-of-rules-for-dogs-on-our-beaches"]},
    "henley": {"access": ["A mat every day from October to Easter when the tide allows, and free beach wheelchairs to book.", "https://www.charlessturt.sa.gov.au/services/aged-and-disability/accessibility"], "dogs": [1, "On a lead from 10 am to 8 pm during daylight saving. Off lead at other times, under control.", "https://www.charlessturt.sa.gov.au/services/pets-and-animal-management/dogs/dog-on-and-off-lead-areas"]},
    "horseshoe-bay": {"dogs": [1, "On a leash all day in December and January, and from 10 am to 6 pm from February to April.", "https://www.alexandrina.sa.gov.au/live/animal-management/dogs-on-and-off-leash"]},
    "port-noarlunga": {"dogs": [1, "Not from 10 am to 8 pm during daylight saving north of the surf club. On a leash south of it. The council has looked at tighter rules, so read the signs.", "https://yoursay.onkaparinga.sa.gov.au/dog-leash-and-prohibited-areas-review/port-noarlunga-beach"], "snorkel": ["Off the steps at the end of the jetty, along the reef. For confident swimmers.", ""]},
    "cottesloe": {"access": ["Free beach wheelchairs from October to March. Book online.", "https://cottesloe.wa.gov.au/events-bookings/other-bookings/beach-wheelchair.aspx"], "dogs": [0, "The dog beaches are nearby: South Cottesloe, south of the Beach Street groyne, and Grant Street, except 10 am to 4 pm from October to March.", "https://www.cottesloe.wa.gov.au/explore-cottesloe/beaches-parks-and-wilderness/beaches/dog-beaches.aspx"]},
    "scarborough": {"access": ["The city's beach team at the surf club has beach wheelchairs.", "https://www.westernaustralia.com/en/plan-my-trip/planning-tools/travel-stories/perths-accessible-waterways-and-beaches"]},
    "cable-beach": {"dogs": [1, "Yes, under control, and carry a leash. Read the signs for the parts they can use.", "https://visitbroome.com.au/info/travelling-with-dogs"]},
    "brighton": {"dogs": [1, "Off leash all year at the Sandown Street end. Most of the rest bans dogs in the day from November to March.", "https://www.bayside.vic.gov.au/news/summer-dog-restrictions-beaches"]},
    "port-fairy": {"dogs": [1, "Not from 9 am to 6 pm on the town's restricted beaches, from 24 December to Easter Monday.", "https://www.moyne.vic.gov.au/Our-services/Animals/Summer-restrictions-for-dogs-on-beaches"]},
    "cowes": {"dogs": [1, "On Cowes West Beach, with set hours. Read the signs.", "https://www.penguins.org.au/assets/About/community-news/Dog-Brochure-2025.pdf"]},
    "kingston": {"access": ["Beachsafe lists a mat over the sand.", ""], "dogs": [1, "Beachsafe lists dogs as allowed. Read the signs for where and when.", ""]},
    "sorrento-back": {"dogs": [0, "No. It's in a national park, and dogs are banned all year.", "https://www.mornpen.vic.gov.au/Services/Pets-and-animals/Dogs-on-the-Peninsula"]},
    **{id: {"dogs": [0, PARK, ""]} for id in ["squeaky", "norman", "wineglass-bay", "friendly", "lucky-bay", "whitehaven", "little-beach"]},
    "turquoise-bay": {"dogs": [0, PARK, ""], "snorkel": ["Coral and fish a few metres from the sand. Mind the strong current at the point.", ""]},
    "the-basin": {"dogs": [0, "No. Pets aren't allowed on Rottnest Island.", ""], "snorkel": ["Clear, shallow water inside the reef, good for a first try.", ""]},
    "coral-bay": {"snorkel": ["The reef starts just off the beach.", ""]},
    "greens-pool": {"dogs": [0, PARK, ""], "snorkel": ["Around the boulders, in water the rocks keep calm.", ""]},
    "yallingup": {"snorkel": ["In the lagoon at the southern corner, on calm days.", ""]},
    "shelly": {"snorkel": ["Cabbage Tree Bay is a marine reserve, with blue gropers, cuttlefish and rays.", COAST]},
    "clovelly": {"snorkel": ["Blue gropers and fish in a long sheltered inlet, with Gordons Bay next door.", COAST]},
    "palm-beach": {"snorkel": ["Octopus and cuttlefish around the rocks, and rays over the sand.", COAST]},
    "hyams": {"snorkel": ["Clear water in Jervis Bay, around the rocks at each end.", ""]},
    "wylies-baths": {"snorkel": ["Fish live in the pool, so bring goggles.", ""]},
    "jemeluk-beach": {"snorkel": ["Coral and fish close to the sand, best early. Snorkels are for hire.", ""]},
    "blue-lagoon": {"snorkel": ["Coral and fish close to shore, inside the bay only. Snorkels are for hire.", ""]},
    "crystal-bay": {"snorkel": ["Clear water and coral, inside the bay only. The currents outside are dangerous.", ""]},
    "binalong-bay": {"snorkel": ["Clear water and kelp around the granite boulders. Cold, so wear a wetsuit.", ""]},
}
SHOW = {"Showers": "showers", "Change Rooms": "change rooms", "Playground": "a playground", "BBQ": "barbecues", "Picnic": "picnic tables", "Kiosk": "a kiosk", "Shade": "shade", "Natural shade": "shade", "Artificial shade": "shade", "Drinking water": "drinking water"}


def icons(beach):
    """The words under each sign and facility on a Beachsafe page."""
    if not beach.get("beachsafe"):
        return set()
    html = subprocess.run(["curl", "-s", "-m", "25", beach["beachsafe"]], capture_output=True, text=True, errors="replace").stdout
    return {re.sub(r"\s+", " ", t).strip() for t in re.findall(r'width: 60px; height: 60px;">\s*<span class="text">([^<]*)', html)}


def main():
    script = 'global.window={};require(process.argv[1]);console.log(JSON.stringify(window.BEACHES.list))'
    beaches = json.loads(subprocess.check_output(["node", "-e", script, str(ROOT / "data/beaches.js")]))
    features = pickle.load(open(sys.argv[1], "rb"))  # [(lat, lon, class, subtype, name, tags)]
    with ThreadPoolExecutor(6) as pool:
        signs = list(pool.map(icons, beaches))
    rows = []
    for b, sign in zip(beaches, signs):
        found = set()
        for lat, lon, kind, _, _, tags in features:
            if abs(lat - b["lat"]) > .006 or abs(lon - b["lon"]) > .008 or (tags or {}).get("access") in ("private", "customers", "no"):
                continue
            if math.hypot(lat - b["lat"], (lon - b["lon"]) * math.cos(math.radians(lat))) * 111195 <= NEAR:
                found.add(kind)
                if kind == "toilets" and (tags or {}).get("wheelchair") in ("yes", "designated"):
                    found.add("wc")
        facts = {}
        if any("Toilets" in s for s in sign) or "toilets" in found: facts["toilets"] = 1
        if "Toilets Block Disabled" in sign or "wc" in found: facts["wc"] = 1
        if sign & {"Formal parking area", "Street parking"} or "parking" in found: facts["parking"] = 1
        more = list(dict.fromkeys(SHOW[s] for s in SHOW if s in sign))
        if more: facts["more"] = more
        note = NOTES.get(b["id"], {})
        if "dogs" not in note and sign & {"No Dogs Allowed", "No Cats or Dogs"} and not sign & {"Dogs Allowed", "Dogs Allowed off Leash"}:
            facts["dogs"] = [0, "Beachsafe lists a no dogs sign.", ""]
        rows.append(f"  {json.dumps(b['id'])}: {json.dumps({**facts, **note}, ensure_ascii=False)},\n")
    (ROOT / "data/beach-facts.js").write_text("// What's at each beach. Made by tools/build-beach-facts.py, so change the notes there. Checked 2 January 2027.\n"
        "// Toilets and parking are within 500 m: Beachsafe and OpenStreetMap contributors (ODbL). wc: an accessible toilet.\n"
        "// dogs: [1 if they're allowed at least some of the time, words, page]. access: wheelchair access, [words, page]. snorkel: [words, page].\nwindow.BEACH_FACTS = {\n" + "".join(rows) + "};\n")
    missing = set(NOTES) - {b["id"] for b in beaches}
    print(len(rows), "beaches.", "No such beach:" if missing else "", *missing)


if __name__ == "__main__":
    main()
