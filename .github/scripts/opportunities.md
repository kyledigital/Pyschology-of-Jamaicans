# Opportunity Guide maintenance

The scheduled action is designed for 07:47 Jamaica time with an 11:47 retry. Both run in GitHub Actions. A scheduled retry reuses valid, successful checks from the same Jamaican calendar day. Manual dispatch rechecks all sources. The action only writes assets/opportunities-daily.json through the Contents API with a matching prior blob SHA. It cannot update programme text, enrol people or publish a third-party form.

From the repository root, use Python 3.12 with no extra packages.

    python -B -m unittest discover -s .github/scripts -p test_training.py
    python -B -m unittest discover -s .github/scripts -p test_employers.py
    python -B -m unittest discover -s .github/scripts -p test_opportunities.py
    python -B .github/scripts/opportunities.py --check
    python -B .github/scripts/opportunities.py --fresh

Run opportunities.py without options to rebuild from the public sites. Use --scheduled to skip successful sources already checked today. Exit 2 indicates a partial result. The workflow saves valid partial results and flags the missing sources for a retry. A complete outage preserves the previous file. Failed sources carry no fresh date. The browser hides snapshots older than yesterday, hides dated intakes on their start or application closing day, and respects employer removal dates separately from deadlines.

## Adding or reviewing sources

- training.py lists iSIMS URLs, campus evidence and the parser. Keep unknown campuses out. Explicit online courses are separate. A named campus is an administrative location, not proof of physical teaching, available seats or eligibility. Check the live enabled options and add a campus test before activating another institution. Knox is disabled pending a reliable origin response.
- employers.py reads public active Jamaican duty stations only. The existing Job Board is independent. The page uses workBoard.active() for its listings. A city without an explicit parish goes under Check parish. Never infer a worksite from an employer's head office.
- The university and scholarship checks each cover one specific intake. When a call closes, replace it only after reviewing new opening and deadline evidence. A changed scholarship document requires checking the full new notice, dates, digest and any related copy in assets/js/opportunities-data.js. Do not bump editorial dates automatically.
- NHT, JADEP and HEART checks compare limited public facts. Review changed wording with the official source before editing guide text, terms or contacts. The JIS links come from the separate Pulse snapshot and expire after 21 days. News never opens or renews a listing.
- Keep the approved destinations in assets/opportunity-matches.js in sync with the adapters. Verify the official campus and employer links using the direct #openings route and the three questions. Check an empty parish, expiry, keyboard operation and the phone view. The guide downloads fixed site files only. Do not add query parameters for answers, analytics, or saved profiles.
