[working-directory: 'client']
build-client:
    npm run lint
    npm run build


[working-directory: 'server']
check-server:
    ruff check .
    ruff format .


[working-directory: 'client']
run-client:
    npm run dev


[working-directory: 'server']
run-server:
    uvicorn main:app --reload --port 8000


[working-directory: 'server']
use-venv:
    source .venv/bin/activate
