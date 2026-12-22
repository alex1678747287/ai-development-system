"""Check direct imports in a stream of go list -json packages."""
import argparse
import json
import sys


def matches(package, prefix):
    return package == prefix or package.startswith(prefix + "/")


def check(data, source, denied):
    decoder = json.JSONDecoder()
    index = 0
    seen, violations = set(), set()
    while index < len(data):
        if data[index].isspace():
            index += 1
            continue
        pkg, index = decoder.raw_decode(data, index)
        if not isinstance(pkg, dict) or not isinstance(pkg.get("ImportPath"), str) or not pkg["ImportPath"]:
            raise ValueError("missing Go package path")
        name = pkg["ImportPath"]
        if pkg.get("Error") or pkg.get("DepsErrors") or pkg.get("Incomplete"):
            raise ValueError(f"incomplete Go package: {name}")
        imports = pkg.get("Imports", [])
        if not isinstance(imports, list) or any(not isinstance(p, str) or not p for p in imports):
            raise ValueError(f"invalid imports: {name}")
        if not matches(name, source):
            continue
        seen.add(name)
        for target in imports:
            if any(matches(target, prefix) for prefix in denied):
                violations.add((name, target))
    if not seen:
        raise ValueError("no matching source packages")
    return {"checked": len(seen), "forbidden_imports": sorted(violations)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", required=True)
    parser.add_argument("--deny", action="append", required=True)
    args = parser.parse_args()
    if any(not p or p.startswith("/") or p.endswith("/") or "..." in p or "*" in p
           or any(c.isspace() for c in p) for p in [args.source] + args.deny):
        parser.error("provide literal package prefixes without trailing slash or wildcard")
    try:
        result = check(sys.stdin.read(), args.source, args.deny)
    except ValueError as exc:
        parser.error(str(exc))
    print(json.dumps(result, indent=2))
    return int(bool(result["forbidden_imports"]))


if __name__ == "__main__":
    sys.exit(main())
