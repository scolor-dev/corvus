# ========================
# Corvus - Command Runner
# ========================

ifeq ($(OS), Windows_NT)
	VENV_PYTHON := .venv/Scripts/python
	VENV_PIP := .venv/Scripts/pip
	VENV_ACTIVATE := .venv/Scripts/activate
else
	VENV_PYTHON := .venv/bin/python
	VENV_PIP := .venv/bin/pip
	VENV_ACTIVATE := .venv/bin/activate
endif

default: help

venv:
	@echo "🐍 Creating virtual environment..."
	python3 -m venv $(VENV)
	@echo "✅ Done. Run 'make install' next."

activate:
	@echo ""
	@echo "Run this command to activate venv:"
ifeq ($(OS), Windows_NT)
	@echo "  .venv\\Scripts\\activate"
else
	@echo "  source .venv/bin/activate"
endif
	@echo ""

check-venv:
	@if [ ! -d "$(VENV)" ]; then \
		echo "❌ venv not found. Run 'make venv' first."; \
		exit 1; \
	fi

start: check-venv
	@echo "🚀 Corvus starting..."
	$(PYTHON) src/main.py

stop:
	@echo "🛑 Corvus stopping..."
	pkill -f src/main.py || echo "Already stopped"

restart:
	@$(MAKE) stop
	@sleep 2
	@$(MAKE) start

install: check-venv
	@echo "📦 Installing dependencies..."
	$(PIP) install -r requirements.txt

help:
	@echo ""
	@echo "Corvus Commands:"
	@echo "  make venv     - 仮想環境作成"
	@echo "  make activate - venvの入り方を表示"
	@echo "  make install  - 依存パッケージインストール"
	@echo "  make start    - Bot + API起動"
	@echo "  make stop     - 停止"
	@echo "  make restart  - 再起動"
	@echo ""