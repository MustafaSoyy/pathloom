# Pathloom

**[Launch the interactive planner](https://mustafasoyy.github.io/pathloom/)** · [View test runs](https://github.com/MustafaSoyy/pathloom/actions)

A critical path planner for release engineering. Change **Interface** from 4 to 7 days in the sample. The release moves from day 13 to day 15 because the first day of extra work consumes available slack. Set a baseline to compare another scenario.

## Try it locally

Run `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000. Run `node --test` with Node 22+ to check the scheduling engine. No package install or build step.

## How it works

Enter one task per line as `name, duration, dependency, dependency`. Names must be unique and cannot contain commas. Dependencies are optional and can refer to later lines.

[The engine](schedule.mjs) traverses prerequisites depth first, rejects cycles and records earliest finish times. A reverse pass propagates latest allowed finishes. Tasks with zero slack are critical, including ties. Both passes take O(V + E) time and space.

The model assumes unlimited parallel capacity, finish-to-start dependencies and whole days without weekends or holidays. Plans stay in browser memory and disappear on refresh. Input is capped at 200 tasks.
