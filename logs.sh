#!/bin/bash

# View logs
echo "Backend logs:"
docker logs janata_wifi_backend -f --tail=50
