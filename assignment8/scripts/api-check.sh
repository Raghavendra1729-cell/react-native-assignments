#!/bin/zsh
# Sends the same requests as my Postman collection, using only the publishable key.
# Reads EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY from .env (not committed).
# Usage: ./scripts/api-check.sh reads | write | hide
cd "$(dirname "$0")/.." && source ./.env
URL=$EXPO_PUBLIC_SUPABASE_URL; KEY=$EXPO_PUBLIC_SUPABASE_KEY

show() { python3 -c 'import sys,json
t=sys.stdin.read(); body,_,code=t.rpartition("\nHTTP ")
try: print(json.dumps(json.loads(body), ensure_ascii=False))
except Exception: print(body)
print("HTTP " + code.strip())'; }

req() {
  print "\n\e[1m$1\e[0m"; print "$2 ${3#$URL}"; print "apikey: sb_publishable_********"
  if [[ -n $4 ]]; then
    curl -s -w '\nHTTP %{http_code}' -X $2 "$3" -H "apikey: $KEY" -H "Content-Type: application/json" -d "$4" | show
  else
    curl -s -w '\nHTTP %{http_code}' -X $2 "$3" -H "apikey: $KEY" | show
  fi
}

count() { curl -s -o /dev/null -D - "$URL/rest/v1/products?select=id" -H "apikey: $KEY" -H "Prefer: count=exact" -H "Range: 0-0" | grep -i content-range | tr -d '\r'; }

clear; print "\n\n\n"
print "Project: $URL"
case $1 in
  reads)
    req "1. GET all categories" GET "$URL/rest/v1/category?select=id,name&order=id.asc"
    req "2. GET all available products (first 4)" GET "$URL/rest/v1/products?select=id,name,price&order=id.asc&limit=4"
    req "3. GET products in category 1 (Stationery)" GET "$URL/rest/v1/products?select=id,name,category_id,price&category_id=eq.1&order=id.asc"
    req "4. GET products below Rs 100, cheapest first" GET "$URL/rest/v1/products?select=id,name,price&price=lt.100&order=price.asc" ;;
  write)
    req "5. PATCH product 2 price as guest (should be denied)" PATCH "$URL/rest/v1/products?id=eq.2" '{"price": 65}'
    req "6. GET product 2 again (price should be unchanged)" GET "$URL/rest/v1/products?select=id,name,price&id=eq.2" ;;
  hide)
    print "\n\e[1m1. Count of products the public API can see\e[0m"; count
    print "\n\e[1m2. Hide product 2 (as the database owner)\e[0m"; psql "$SUPABASE_DB_URL" -c "UPDATE public.products SET is_available = false WHERE id = 2;"
    print "\e[1m3. Count again with the publishable key\e[0m"; count; req "   GET product 2" GET "$URL/rest/v1/products?select=id,name&id=eq.2"
    print "\n\e[1m4. Show product 2 again (as the database owner)\e[0m"; psql "$SUPABASE_DB_URL" -c "UPDATE public.products SET is_available = true WHERE id = 2;"
    print "\e[1m5. Count again with the publishable key\e[0m"; count ;;
esac
print
