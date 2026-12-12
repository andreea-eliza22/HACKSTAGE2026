FROM python:3.12-slim

RUN useradd -m -u 1000 user
USER user
WORKDIR /home/user/app

COPY --chown=user requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

COPY --chown=user scripts scripts
RUN python scripts/download_models.py
COPY --chown=user app app

# Hugging Face Spaces ascultă pe 7860; Render dă portul prin $PORT.
CMD python -m uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-7860}
