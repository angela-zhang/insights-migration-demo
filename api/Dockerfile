# syntax=docker/dockerfile:1
FROM python:3.12-slim AS build
WORKDIR /app
COPY requirements.txt .
# Chainguard Libraries credentials come in as a build secret, never a layer:
# docker build --secret id=netrc,src=$HOME/.netrc ./api
RUN --mount=type=secret,id=netrc,target=/root/.netrc \
    pip install --no-cache-dir --target /app/deps -r requirements.txt

FROM python:3.12-slim
WORKDIR /app
ENV PYTHONPATH=/app/deps
COPY --from=build /app/deps /app/deps
COPY app ./app

EXPOSE 8000
ENTRYPOINT ["python", "-m", "uvicorn"]
CMD ["app.main:app", "--host", "0.0.0.0", "--port", "8000"]
