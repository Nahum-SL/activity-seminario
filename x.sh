LOOKUP=http://localhost:3000/api/v1/participation/lookup
post() { curl -s -w "\n%{http_code}\n" -X POST "$LOOKUP" -H "Content-Type: application/json" -d "$1"; }

post '{"dni":"90000001"}'   # 200 with participations
post '{"dni":"11111111"}'   # 404
post '{"dni":"123"}'        # 400