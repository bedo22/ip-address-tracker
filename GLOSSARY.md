# IP Address Tracker

A one-page app that resolves an IP address or domain to its location and shows it on a map and an info card.

## Language

**Location**:
The display string for a resolved place: `city, region postalCode` using the region's full name as returned by the data source (e.g. "Brooklyn, New York 10001"), with missing parts omitted.
_Avoid_: Address (implies street-level, which this app never has)

**Visitor IP**:
The caller's own public IP address, resolved automatically on first load when no search target is given.
_Avoid_: My IP, current IP

**Lookup**:
One resolution of an IP address, domain, or the Visitor IP into a single result shown on the card and map.
_Avoid_: Search (that is the user's action), query (ambiguous with the text the user typed)

**Last result**:
The most recent successful Lookup, kept visible while another Lookup is loading or after one fails. It is replaced only by the next successful Lookup.
_Avoid_: Cache (implies storage beyond the session), previous data
