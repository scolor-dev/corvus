# ========================
# Corvus - Command Runner
# ========================

CORVUS_DIR := apps/corvus/
ifeq ($(OS), Windows_NT)
	VENV_PYTHON := $(CORVUS_DIR).venv/Scripts/python
	VENV_PIP := $(CORVUS_DIR).venv/Scripts/pip
	VENV_ACTIVATE := $(CORVUS_DIR).venv/Scripts/activate
else
	VENV_PYTHON := $(CORVUS_DIR).venv/bin/python
	VENV_PIP := $(CORVUS_DIR).venv/bin/pip
	VENV_ACTIVATE := $(CORVUS_DIR).venv/bin/activate
endif

.PHONY: venv activate check-venv start stop restart install help
default: help

venv:
	@echo "🐍 Creating virtual environment..."
	python3 -m venv $(CORVUS_DIR)/.venv
	@echo "✅ Done. Run 'make install' next."

activate:
	@echo ""
	@echo "Run this command to activate venv:"
ifeq ($(OS), Windows_NT)
	@echo "  $(CORVUS_DIR)\\.venv\\Scripts\\activate"
else
	@echo "  source $(CORVUS_DIR)/.venv/bin/activate"
endif
	@echo ""

check-venv:
	@if [ ! -f "$(VENV_PYTHON)" ]; then \
		echo "❌ venv not found. Run 'make venv' first."; \
		exit 1; \
	fi

start: check-venv
	@echo "🚀 Corvus starting..."
	cd $(CORVUS_DIR) && $(abspath $(VENV_PYTHON)) src/main.py

stop:
	@echo "🛑 Corvus stopping..."
	pkill -f "src/main.py" || echo "Already stopped"

restart:
	@$(MAKE) stop
	@sleep 2
	@$(MAKE) start

install: check-venv
	@echo "📦 Installing dependencies..."
	$(VENV_PIP) install -r $(CORVUS_DIR)/requirements.txt

help:
	@echo ""
	@echo "Corvus Commands:"
	@echo "  make venv     - 仮想環境作成"
	@echo "  make activate - venvの入り方を表示"
	@echo "  make install  - 依存パッケージインストール"
	@echo "  make start    - 起動"
	@echo "  make stop     - 停止"
	@echo "  make restart  - 再起動"
	@echo ""