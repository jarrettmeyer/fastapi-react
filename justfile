[working-directory: 'client']
build-client: lint-client
    npm run build


[working-directory: 'client']
lint-client:
    npm run lint


[working-directory: 'server']
run-server:
    uvicorn main:app --reload --port 8000


[working-directory: 'server']
use-venv:
    source .venv/bin/activate
