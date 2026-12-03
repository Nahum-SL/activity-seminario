API=http://localhost:3000/api/v1/elections

curl "$API/1/results"        # 200: votes 3, 2, 0 and winnerIds [1]
curl -i "$API/2/results"     # 409 while it is open (until 23:59:59 today)
curl -i "$API/999/results"   # 404