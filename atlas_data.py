import json
import math
import re
from decimal import Decimal
from statistics import median
from urllib.parse import urlsplit


LANGUAGES = ("zh", "en")
AXES = ("hours", "pay")
ID = re.compile(r"[A-Za-z][A-Za-z0-9_-]*\Z")
COLOR = re.compile(r"#[0-9a-fA-F]{6}\Z")
MARKERS = {"sample", "national", "domestic", "public", "job"}
STATUS = {"documented", "legacy", "unknown"}
UNITS = {"hours": "hours_per_week", "pay": "annual_pretax_ppp_usd"}
DISPLAY_MAX = {"hours": 168, "pay": 2 ** 53 - 1}
METHOD_FIELDS = ("status", "hours", "pay", "ppp", "range")
METRIC_REQUIRED = ("year", "sourceIds", "method")
METRIC_OPTIONAL = ("basisYear", "modelYear", "proxy", "parameterIds")
EXPLANATIONS = {
    "incomeNote": set(),
    "referenceNote": {"n", "hours", "pay"},
    "range": set(),
    "pointRangeHint": set(),
    "legendReferences": {"n"},
}


class AtlasError(ValueError):
    pass


def require(condition, where, message):
    if not condition:
        raise AtlasError(f"{where}: {message}")


def reject_duplicate_keys(pairs):
    result = {}
    for key, value in pairs:
        require(key not in result, "JSON", f"duplicate key {key!r}")
        result[key] = value
    return result


def reject_json_constant(token):
    raise AtlasError(f"JSON: {token} is not a finite number")


def fields(value, where, required=(), optional=()):
    require(isinstance(value, dict), where, "expected an object")
    keys = value.keys()
    missing = set(required) - keys
    extra = keys - set(required) - set(optional)
    require(not missing, where, "missing fields " + ", ".join(sorted(missing)))
    require(not extra, where, "unknown fields " + ", ".join(sorted(extra)))


def label(value, where):
    require(isinstance(value, str) and bool(value.strip()), where, "expected non-empty text")


def translation(value, where, partial=False):
    fields(value, where, () if partial else LANGUAGES, LANGUAGES if partial else ())
    require(bool(value), where, "provide at least one translation")
    for lang, text in value.items():
        label(text, f"{where}.{lang}")


def aliases(value, where):
    require(isinstance(value, list), where, "expected a list of search aliases")
    for index, item in enumerate(value):
        label(item, f"{where}[{index}]")


def identifier(value, where):
    require(isinstance(value, str) and ID.fullmatch(value), where, "expected a stable ASCII ID")


def mapping(value, where):
    require(isinstance(value, dict), where, "expected an object keyed by ID")
    for key in value:
        identifier(key, f"{where}.{key}")


def reference(value, targets, where):
    identifier(value, where)
    require(value in targets, where, f"unknown ID {value!r}")


def references(items, targets, where):
    require(isinstance(items, list), where, "expected a list of IDs")
    found = set()
    for index, value in enumerate(items):
        location = f"{where}[{index}]"
        reference(value, targets, location)
        require(value not in found, location, f"duplicate reference {value!r}")
        found.add(value)


def number(value, where):
    require(type(value) in (int, Decimal), where, "expected a finite JSON number")
    try:
        as_float = float(value)
    except (ValueError, OverflowError):
        raise AtlasError(f"{where}: number exceeds browser precision") from None
    require(math.isfinite(as_float) and Decimal(str(as_float)) == value, where,
            "number cannot be represented at its stated decimal precision in the browser")


def axis_value(value, axis, precision, where):
    number(value, where)
    require(0 <= value <= DISPLAY_MAX[axis], where, f"must be between 0 and {DISPLAY_MAX[axis]}")
    if not value:
        return
    exponent = Decimal(value).normalize().as_tuple().exponent
    require(exponent >= -precision, where, f"use at most {precision} decimal places")


def endpoints(value, where):
    require(isinstance(value, list) and len(value) == 2, where, "expected [low, high] bounds")
    for index, item in enumerate(value):
        number(item, f"{where}[{index}]")
    require(value[0] < value[1], where, "the low bound must be less than the high bound")


def year(value, where):
    require(value is None or (type(value) is int and 1800 <= value <= 2200), where,
            "use a four-digit observation year or null for unknown")


def validation_status(value, where):
    require(isinstance(value, str) and value in STATUS, where, "use documented, legacy, or unknown")


def validate_units(units):
    fields(units, "units", AXES)
    for axis, unit in units.items():
        where = f"units.{axis}"
        fields(unit, where, ("id", "decimalPlaces"))
        require(unit["id"] == UNITS[axis], where + ".id", f"expected canonical unit {UNITS[axis]}")
        digits = unit["decimalPlaces"]
        require(type(digits) is int and 0 <= digits <= 10, where + ".decimalPlaces",
                "use an integer in the range 0 to 10")
    return {axis: item["decimalPlaces"] for axis, item in units.items()}


def validate_sources(sources):
    mapping(sources, "sources")
    for key, value in sources.items():
        where = f"sources.{key}"
        fields(value, where, ("name",), ("url", "locator"))
        translation(value["name"], where + ".name")
        if "url" in value:
            label(value["url"], where + ".url")
            try:
                url = urlsplit(value["url"])
                valid = url.scheme == "https" and url.hostname and not (url.username or url.password)
            except ValueError:
                valid = False
            require(valid and not any(char.isspace() for char in value["url"]), where + ".url",
                    "use an HTTPS source URL without credentials")
        if "locator" in value:
            label(value["locator"], where + ".locator")


def validate_parameters(parameters, sources):
    mapping(parameters, "parameters")
    for key, value in parameters.items():
        where = f"parameters.{key}"
        fields(value, where, ("value", "unit", "note", "sourceIds"), ("year", "range", "status"))
        number(value["value"], where + ".value")
        label(value["unit"], where + ".unit")
        translation(value["note"], where + ".note")
        references(value["sourceIds"], sources, where + ".sourceIds")
        if "year" in value:
            year(value["year"], where + ".year")
        if "range" in value:
            endpoints(value["range"], where + ".range")
            require(value["range"][0] <= value["value"] <= value["range"][1], where + ".range",
                    "the model value must sit inside its bounds")
        if "status" in value:
            validation_status(value["status"], where + ".status")


def validate_method(method, sources, parameters, where, has_ranges=False):
    fields(method, where, ("status", "hours", "pay", "ppp"), ("range",))
    validation_status(method["status"], where + ".status")
    documented = method["status"] == "documented"
    for axis in ("hours", "pay", "ppp"):
        metric = method[axis]
        metric_path = f"{where}.{axis}"
        fields(metric, metric_path, METRIC_REQUIRED, METRIC_OPTIONAL)
        year(metric["year"], metric_path + ".year")
        references(metric["sourceIds"], sources, metric_path + ".sourceIds")
        translation(metric["method"], metric_path + ".method")
        if documented:
            require(axis == "ppp" or metric["year"] is not None or metric.get("modelYear") is not None, metric_path + ".year",
                    "documented hours and pay need an observation or model year")
            require(any("url" in sources[key] for key in metric["sourceIds"]), metric_path + ".sourceIds",
                    "documented metrics need at least one source with a link")
        if "basisYear" in metric:
            year(metric["basisYear"], metric_path + ".basisYear")
        if "modelYear" in metric:
            year(metric["modelYear"], metric_path + ".modelYear")
        if "parameterIds" in metric:
            references(metric["parameterIds"], parameters, metric_path + ".parameterIds")
        if "proxy" in metric:
            translation(metric["proxy"], metric_path + ".proxy")
    if "range" in method:
        interval = method["range"]
        fields(interval, where + ".range", ("type", "note"))
        require(interval["type"] == "modelSensitivity", where + ".range.type", "use modelSensitivity")
        translation(interval["note"], where + ".range.note")
    require(not has_ranges or "range" in method, where,
            "give the model sensitivity bounds a bilingual method note")


def merged_method(profile, override, where):
    fields(override, where, (), METHOD_FIELDS)
    result = {**profile}
    for key, value in override.items():
        if key == "status":
            result[key] = value
        else:
            allowed = ("type", "note") if key == "range" else (*METRIC_REQUIRED, *METRIC_OPTIONAL)
            fields(value, f"{where}.{key}", (), allowed)
            result[key] = {**profile.get(key, {}), **value}
    return result


def validate_kinds(kinds):
    mapping(kinds, "kinds")
    for key, value in kinds.items():
        where = f"kinds.{key}"
        fields(value, where, ("name", "marker"), ("legend",))
        translation(value["name"], where + ".name")
        marker = value["marker"]
        require(isinstance(marker, str) and marker in MARKERS, where + ".marker",
                "use a chart marker shape: " + ", ".join(sorted(MARKERS)))
        if "legend" in value:
            translation(value["legend"], where + ".legend")


def collect_rows(rows, base, required, optional):
    require(isinstance(rows, list) and rows, base, "expected a non-empty list")
    indexed = {}
    for index, item in enumerate(rows):
        ordinal = f"{base}[{index}]"
        fields(item, ordinal, ("id", *required), optional)
        identifier(item["id"], ordinal + ".id")
        key = item["id"]
        require(key not in indexed, ordinal + ".id", f"duplicate ID {key!r}")
        indexed[key] = item
    return indexed


def validate_groups(rows, profiles):
    groups = collect_rows(rows, "groups", ("family", "name", "color"), ("aliases", "profile"))
    for key, group in groups.items():
        where = f"groups.{key}"
        require(group["family"] in ("geo", "job"), where + ".family", "use geo or job")
        translation(group["name"], where + ".name")
        color = group["color"]
        require(isinstance(color, str) and COLOR.fullmatch(color), where + ".color", "use a #RRGGBB hex color")
        aliases(group.get("aliases", []), where + ".aliases")
        if "profile" in group:
            reference(group["profile"], profiles, where + ".profile")
    return groups


def validate_points(rows, groups, kinds, profiles, sources, parameters, precision):
    required = ("group", "kind", "name", *AXES)
    optional = ("aliases", "shortName", "ranges", "profile", "method")
    points = collect_rows(rows, "points", required, optional)
    for key, point in points.items():
        where = f"points.{key}"
        reference(point["group"], groups, where + ".group")
        reference(point["kind"], kinds, where + ".kind")
        translation(point["name"], where + ".name")
        if "shortName" in point:
            translation(point["shortName"], where + ".shortName", partial=True)
        aliases(point.get("aliases", []), where + ".aliases")
        for axis in AXES:
            axis_value(point[axis], axis, precision[axis], f"{where}.{axis}")
        ranges = point.get("ranges", {})
        fields(ranges, where + ".ranges", (), AXES)
        for axis, bounds in ranges.items():
            prefix = f"{where}.ranges.{axis}"
            endpoints(bounds, prefix)
            for index, bound in enumerate(bounds):
                axis_value(bound, axis, precision[axis], f"{prefix}[{index}]")
            require(bounds[0] <= point[axis] <= bounds[1], prefix, "the center must lie inside the interval")
        profile = point.get("profile", groups[point["group"]].get("profile"))
        if profile is not None or "profile" in point:
            reference(profile, profiles, where + ".profile")
        method = merged_method(profiles.get(profile, {}), point.get("method", {}), where + ".method")
        validate_method(method, sources, parameters, where + ".method", has_ranges=bool(ranges))
    return points


def validate_views(views, points, precision):
    fields(views, "views", ("overview", "country"))
    result = {}
    for key, view in views.items():
        where = f"views.{key}"
        fields(view, where, AXES)
        for axis in AXES:
            prefix = f"{where}.{axis}"
            endpoints(view[axis], prefix)
            for index, bound in enumerate(view[axis]):
                axis_value(bound, axis, precision[axis], f"{prefix}[{index}]")
        result[key] = {axis: list(view[axis]) for axis in AXES}
    for axis in AXES:
        lower, upper = result["overview"][axis]
        for point in points.values():
            edges = point.get("ranges", {}).get(axis, [point[axis], point[axis]])
            lower = min(lower, edges[0])
            upper = max(upper, edges[1])
        result["overview"][axis] = [lower, upper]
        country = result["country"][axis]
        require(lower <= country[0] < country[1] <= upper, f"views.country.{axis}",
                "must fit inside the available overview bounds")
    return result


def bilingual_names(value, short=None):
    short = short or {}
    return {
        "name": value["zh"], "nameEn": value["en"],
        "shortName": short.get("zh", value["zh"]), "shortNameEn": short.get("en", value["en"]),
    }


def runtime_points(points, kinds):
    result = []
    for point in points.values():
        record = {
            **bilingual_names(point["name"], point.get("shortName")),
            **{key: point[key] for key in ("id", "group", "kind", *AXES)},
            "marker": kinds[point["kind"]]["marker"],
            "aliases": point.get("aliases", []),
        }
        for axis in AXES:
            lower, upper = point.get("ranges", {}).get(axis, [None, None])
            record[axis + "Low"], record[axis + "High"] = lower, upper
        result.append(record)
    return result


def load_atlas(path):
    try:
        data = json.loads(path.read_text(encoding="utf-8"), parse_float=Decimal,
                          parse_constant=reject_json_constant, object_pairs_hook=reject_duplicate_keys)
    except (OSError, UnicodeError, json.JSONDecodeError) as error:
        raise AtlasError(str(error)) from None
    required = (
        "schemaVersion", "units", "reference", "views", "presentation", "kinds",
        "sources", "parameters", "profiles", "groups", "points", "explanations", "notes",
    )
    fields(data, "atlas", required)
    require(type(data["schemaVersion"]) is int and data["schemaVersion"] == 1, "schemaVersion", "expected version 1")
    precision = validate_units(data["units"])
    kinds, sources, parameters, profiles = (data[key] for key in ("kinds", "sources", "parameters", "profiles"))
    validate_kinds(kinds)
    validate_sources(sources)
    validate_parameters(parameters, sources)
    mapping(profiles, "profiles")
    for key, profile in profiles.items():
        validate_method(profile, sources, parameters, f"profiles.{key}")
    groups = validate_groups(data["groups"], profiles)
    points = validate_points(data["points"], groups, kinds, profiles, sources, parameters, precision)
    views = validate_views(data["views"], points, precision)
    fields(data["presentation"], "presentation", ("searchOrder", "labelPriority"))
    for key, sequence in data["presentation"].items():
        references(sequence, points, f"presentation.{key}")
    baseline = data["reference"]
    fields(baseline, "reference", ("members",))
    members = baseline["members"]
    references(members, points, "reference.members")
    require(len(members) == 24, "reference.members", "the original baseline has 24 members")
    for member in members:
        require(points[member]["kind"] == "oecd", f"reference.members.{member}", "expected an OECD observation")
    medians = {axis: median([Decimal(points[member][axis]) for member in members]) for axis in AXES}
    fields(data["explanations"], "explanations", EXPLANATIONS)
    for key, expected in EXPLANATIONS.items():
        message = data["explanations"][key]
        translation(message, f"explanations.{key}")
        for lang, text in message.items():
            actual = set(re.findall(r"\{(\w+)\}", text))
            require(actual == expected, f"explanations.{key}.{lang}",
                    "expected template fields: " + (", ".join(sorted(expected)) or "none"))
    notes = data["notes"]
    require(isinstance(notes, list) and bool(notes), "notes", "provide at least one bilingual method note")
    for index, note in enumerate(notes):
        translation(note, f"notes[{index}]")
    result = {key: data[key] for key in ("schemaVersion", "units", "reference", "presentation", "kinds", "explanations")}
    result["views"] = views
    result["points"] = runtime_points(points, kinds)
    result["groups"] = [{
        "id": group["id"], "family": group["family"], "color": group["color"],
        "label": group["name"]["zh"], "labelEn": group["name"]["en"], "aliases": group.get("aliases", []),
    } for group in groups.values()]
    result["medians"] = medians
    result["notes"] = [note["zh"] for note in notes]
    result["notesEn"] = [note["en"] for note in notes]
    return result


def ascii_json(value):
    if isinstance(value, Decimal):
        return format(value, "f")
    if isinstance(value, list):
        return "[" + ",".join(map(ascii_json, value)) + "]"
    if isinstance(value, dict):
        return "{" + ",".join(ascii_json(key) + ":" + ascii_json(item) for key, item in value.items()) + "}"
    return json.dumps(value, ensure_ascii=True, allow_nan=False)


def atlas_script(data):
    payload = ascii_json(data).replace("<", "\\u003c")
    return f"window.PANORAMA_DATA = {payload};\n"
