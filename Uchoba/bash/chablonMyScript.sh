#!/usr/bin/env bash
#
# script-template.sh — статический каркас.
# Твоя логика — в функции script(). main() всегда работает по одному сценарию.
#
set -euo pipefail

# Конфигурация
SCRIPT_NAME="$(basename "${BASH_SOURCE[0]}" .sh)"
LOG_DIR="${HOME}/myskriptlog"
LOG_FILE="${LOG_DIR}/log.txt"
SEPARATOR="-"

# Цвета (только в терминал)
if [[ -t 1 ]]; then
    RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
    BLUE='\033[0;34m'; NC='\033[0m'
else
    RED=''; GREEN=''; YELLOW=''; BLUE=''; NC=''
fi

# Логирование в log.txt
# Формат: дата [УРОВЕНЬ] текст, затем строка "-"
_log() {
    local level="$1"; shift
    mkdir -p "$LOG_DIR" 2>/dev/null || true
    {
        printf '%s [%s] %s\n' "$(date '+%F %T')" "$level" "$*"
        printf '%s\n' "$SEPARATOR"
    } >> "$LOG_FILE"
}

info() { _log "INFO"  "$*"; echo -e "${BLUE}[INFO]${NC} $*"; }
warn() { _log "WARN"  "$*"; echo -e "${YELLOW}[WARN]${NC} $*" >&2; }
err()  { _log "ERR"   "$*"; echo -e "${RED}[ERR]${NC} $*" >&2; }

# Твоя логика
script() {
    # место под скрипт
    return 0
}

# MAIN — всегда один и тот же сценарий
main() {
    # 1. Папка для логов
    if [[ ! -d "$LOG_DIR" ]]; then
        mkdir -p "$LOG_DIR" || {
            echo -e "${RED}[ERR]${NC} Не удалось создать $LOG_DIR" >&2
            exit 1
        }
    fi

    # 2. Вызов скрипта и обработка результата
    local rc=0
    set +e
    script
    rc=$?
    set -e

    # 3. Реакция на код возврата
    if [[ $rc -eq 0 ]]; then
        echo -e "${GREEN}Всё получилось${NC}"
        _log "INFO" "Скрипт завершён успешно"
    else
        echo -e "${RED}Ошибка (код $rc)${NC}" >&2
        _log "ERR" "Скрипт завершён с ошибкой, код $rc"
        exit "$rc"
    fi
}

# Точка входа
main "$@"